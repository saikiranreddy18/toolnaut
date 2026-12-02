// public.tool_stack_counts(), run against a real Postgres (PGlite) built from
// supabase/migrations alone.
//
// This is the live roadmap's own #1 promise: "a live count of who's actually
// using each tool". It has to count one row per account per tool, no matter
// how many tools that account has, and it must never expose which account
// added which tool — only the per-slug aggregate crosses the RLS boundary.
import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const migrationsDir = join(root, 'supabase/migrations')

const SUPABASE_PRELUDE = `
  create schema if not exists auth;
  create table if not exists auth.users (
    id         uuid primary key,
    email      text,
    created_at timestamptz not null default now()
  );
  create or replace function auth.uid() returns uuid
    language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  do $$ begin
    if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon; end if;
    if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated; end if;
    if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role; end if;
  end $$;
`

let db
const one = async (sql, p = []) => (await db.query(sql, p)).rows[0]
const many = async (sql, p = []) => (await db.query(sql, p)).rows
const u = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

async function addToStack(userId, slug) {
  await db.query(
    `insert into public.tool_refs (user_id, tool_slug, kind) values ($1, $2, 'stack')
     on conflict (user_id, tool_slug, kind) do nothing`,
    [userId, slug],
  )
}

before(async () => {
  const { PGlite } = await import('@electric-sql/pglite')
  db = await PGlite.create()
  await db.exec(SUPABASE_PRELUDE)
  for (const file of readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()) {
    try {
      await db.exec(readFileSync(join(migrationsDir, file), 'utf8'))
    } catch (e) {
      assert.fail(`migration ${file} failed on a clean database: ${e.message}`)
    }
  }
  for (let i = 1; i <= 6; i++) {
    await db.query('insert into auth.users (id, email) values ($1, $2)', [u(i), `user${i}@example.com`])
  }
})

after(async () => { if (db) await db.close() })

test('an empty database has no rows at all', async () => {
  assert.deepEqual(await many('select * from public.tool_stack_counts()'), [])
})

test('counts members, not rows — one account with two tools counts once per tool', async () => {
  await addToStack(u(1), 'chatgpt')
  await addToStack(u(2), 'chatgpt')
  await addToStack(u(3), 'claude')
  // user 1 also saves (not stacks) notion-ai — must not count toward either kind
  await db.query(
    `insert into public.tool_refs (user_id, tool_slug, kind) values ($1, 'notion-ai', 'saved')`,
    [u(1)],
  )
  // re-adding the same tool is idempotent (composite primary key) — must not double-count
  await addToStack(u(1), 'chatgpt')

  const rows = await many('select tool_slug, member_count::int from public.tool_stack_counts() order by tool_slug')
  assert.deepEqual(rows, [
    { tool_slug: 'chatgpt', member_count: 2 },
    { tool_slug: 'claude', member_count: 1 },
  ])
})

test('removing a tool from a stack removes it from the count', async () => {
  await addToStack(u(4), 'cursor')
  await db.query(`delete from public.tool_refs where user_id = $1 and tool_slug = 'cursor' and kind = 'stack'`, [u(4)])
  const row = await one(`select member_count from public.tool_stack_counts() where tool_slug = 'cursor'`)
  assert.equal(row, undefined)
})

test('readable signed out, but only the aggregate — not who', async () => {
  for (const role of ['anon', 'authenticated']) {
    const { ok } = await one(`select has_function_privilege($1, 'public.tool_stack_counts()', 'execute') as ok`, [role])
    assert.equal(ok, true, `${role} must be able to read the counts`)
  }
  const { rls } = await one(`select relrowsecurity as rls from pg_class where oid = 'public.tool_refs'::regclass`)
  assert.equal(rls, true, 'the underlying rows stay behind row level security')
})
