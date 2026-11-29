import { test } from 'node:test'
import assert from 'node:assert/strict'
import { encodeStackSlugs, decodeStackSlugs, stackToMarkdown } from '../src/utils/shareStack.js'

test('encodeStackSlugs dedupes, drops falsy entries, and url-encodes', () => {
  assert.equal(encodeStackSlugs(['chatgpt', 'claude', 'chatgpt', null, '']), 'chatgpt,claude')
})

test('decodeStackSlugs round-trips encodeStackSlugs and tolerates junk input', () => {
  assert.deepEqual(decodeStackSlugs(encodeStackSlugs(['chatgpt', 'claude'])), ['chatgpt', 'claude'])
  assert.deepEqual(decodeStackSlugs(''), [])
  assert.deepEqual(decodeStackSlugs(null), [])
})

test('stackToMarkdown heads with career label, bullets name + blurb, footers the share link', () => {
  const tools = [
    { name: 'ChatGPT', blurb: 'General-purpose AI assistant' },
    { name: 'Claude', blurb: 'AI assistant for writing and coding' },
  ]
  const persona = { career: 'Mid-level Developer', category: { name: 'Code' } }
  const md = stackToMarkdown(tools, persona, 'https://toolnaut.xyz/s/chatgpt,claude')
  assert.equal(md, [
    "## Mid-level Developer's AI stack",
    '',
    '- **ChatGPT** — General-purpose AI assistant',
    '- **Claude** — AI assistant for writing and coding',
    '',
    'See it live: https://toolnaut.xyz/s/chatgpt,claude',
  ].join('\n'))
})

test('stackToMarkdown falls back to the domain name, then a generic label, when career is unknown', () => {
  const withDomain = stackToMarkdown([], { category: { name: 'Design' } })
  assert.match(withDomain, /^## Design's AI stack/)

  const generic = stackToMarkdown([], {})
  assert.match(generic, /^## My AI stack/)
})

test('stackToMarkdown skips tools with no name and omits the footer with no share url', () => {
  const md = stackToMarkdown([{ blurb: 'no name' }, { name: 'Claude' }], {})
  assert.equal(md, "## My AI stack\n\n- **Claude**")
})
