import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isoWeekKey, weekStartIso, getToolsForWeek, getClosedWeeks } from '../src/utils/newTools.js'

test('isoWeekKey buckets by ISO-8601 week, in UTC', () => {
  assert.equal(isoWeekKey('2026-01-01T00:00:00Z'), '2026-W01') // year's first Thursday
  assert.equal(isoWeekKey('2026-11-30T12:00:00Z'), '2026-W49')
  assert.equal(isoWeekKey('2026-12-31T12:00:00Z'), '2026-W53')
  assert.equal(isoWeekKey('not a date'), null)
  assert.equal(isoWeekKey(undefined), null)
})

test('weekStartIso is the Monday that starts the week, and round-trips isoWeekKey', () => {
  assert.equal(weekStartIso('2026-W49'), '2026-11-30T00:00:00.000Z')
  assert.equal(isoWeekKey(weekStartIso('2026-W49')), '2026-W49')
  assert.equal(weekStartIso('garbage'), null)
  assert.equal(weekStartIso(''), null)
})

const TOOLS = [
  { slug: 'a', discoveredAt: '2026-09-07T08:00:00Z' }, // 2026-W37
  { slug: 'b', discoveredAt: '2026-09-09T08:00:00Z' }, // 2026-W37, same week as a
  { slug: 'c', discoveredAt: '2026-09-14T08:00:00Z' }, // 2026-W38
  { slug: 'd' }, // bundled tool, no discoveredAt
]

test('getToolsForWeek filters to one ISO week, newest first', () => {
  const week37 = getToolsForWeek('2026-W37', TOOLS)
  assert.deepEqual(week37.map((t) => t.slug), ['b', 'a'])
  assert.deepEqual(getToolsForWeek('2026-W38', TOOLS).map((t) => t.slug), ['c'])
})

test('getToolsForWeek returns an empty list for an unmatched or malformed week', () => {
  assert.deepEqual(getToolsForWeek('2099-W01', TOOLS), [])
  assert.deepEqual(getToolsForWeek('garbage', TOOLS), [])
  assert.deepEqual(getToolsForWeek(undefined, TOOLS), [])
})

test('getClosedWeeks lists past weeks with tools, newest first, excluding the current week', () => {
  const weeks = getClosedWeeks(8, TOOLS)
  assert.deepEqual(weeks, ['2026-W38', '2026-W37'])
})

test('getClosedWeeks respects the limit and never includes a still-open week', () => {
  assert.deepEqual(getClosedWeeks(1, TOOLS), ['2026-W38'])

  const currentWeek = new Date().toISOString()
  const withCurrent = [...TOOLS, { slug: 'e', discoveredAt: currentWeek }]
  assert.ok(!getClosedWeeks(8, withCurrent).includes(isoWeekKey(currentWeek)))
})
