-- 0012 — Real per-tool "members have this in their stack" counts.
--
-- Toolnaut's own public roadmap (src/utils/roadmapData.js, rendered on
-- /changelog) has promised this since before this migration existed: "a live
-- count of who's actually using each tool ... real usage, not an editorial
-- ranking." Nothing behind that promise existed until now.
--
-- tool_refs (0002_user_state.sql) already holds exactly the rows this needs —
-- one per (user_id, tool_slug, kind), with kind = 'stack' matching the
-- roadmap's "in their own stack" wording — but every policy on it is
-- RLS-locked to auth.uid() = user_id, so no cross-user aggregate is readable
-- from the browser. Same fix as 0001/0009: a security-definer function that
-- returns the aggregate without opening up the rows themselves.
--
-- Unlike explorer_count()/subscriber_count(), this is a SET of counts (one
-- per tool_slug), not a single scalar — same security shape, a table-returning
-- function instead of a scalar one.
create or replace function public.tool_stack_counts()
  returns table(tool_slug text, member_count bigint)
  language sql
  security definer
  set search_path = public
  stable
as $$
  select tool_slug, count(*) as member_count
    from public.tool_refs
   where kind = 'stack'
   group by tool_slug;
$$;

grant execute on function public.tool_stack_counts() to anon, authenticated;

do $$
begin
  if to_regprocedure('public.tool_stack_counts()') is null then
    raise exception '0012 failed: tool_stack_counts missing';
  end if;
end $$;
