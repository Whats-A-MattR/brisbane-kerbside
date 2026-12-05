import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { featuredCollection, featuredSummary, scheduleDay } from '../src/featured-collection.mjs';

const load = (id) => JSON.parse(readFileSync(new URL(`../sites/${id}/public/data/schedule.json`, import.meta.url)));
const rows = [
  { id: '2026-11-30', startsOn: '2026-11-30', putOutFrom: '2026-11-28', areas: [{ name: 'Aspley' }] },
  { id: '2026-12-07', startsOn: '2026-12-07', putOutFrom: '2026-12-05', areas: [{ name: 'Ferny Grove' }] },
  { id: '2027-01-11', startsOn: '2027-01-11', putOutFrom: '2027-01-09', areas: [{ name: 'Banyo' }] },
];
const logan = [
  { id: '2026-11-23', startsOn: '2026-11-23', endsOn: '2026-12-04', putOutFrom: '2026-11-21', areas: [{ name: 'Boronia Heights' }] },
  { id: '2026-12-07', startsOn: '2026-12-07', endsOn: '2026-12-18', putOutFrom: '2026-12-05', areas: [{ name: 'Greenbank' }, { name: 'New Beith' }] },
];
const priorInstant = new Date('2026-12-04T13:59:59.999Z');
const rolloverInstant = new Date('2026-12-04T14:00:00.000Z');

test('both councils roll over at Brisbane midnight on put-out day, not Monday', () => {
  const before = scheduleDay(priorInstant);
  const after = scheduleDay(rolloverInstant);
  assert.equal(before, '2026-12-04');
  assert.equal(after, '2026-12-05');
  for (const [schedule, previous] of [[rows, '2026-11-30'], [logan, '2026-11-23']]) {
    assert.equal(featuredCollection(schedule, before).id, previous);
    assert.equal(featuredCollection(schedule, after).id, '2026-12-07');
    assert.equal(featuredSummary(schedule, after).startsOn, '2026-12-07');
  }
});

test('a content feed can retain the old row without changing the selected round', () => {
  for (const id of ['brisbane', 'logan']) {
    const { collections } = load(id);
    const active = collections.filter((row) => row.putOutFrom <= '2026-12-05' && row.startsOn === '2026-12-07');
    // A future data refresh may remove these exact historical records.
    if (active.length) assert.equal(featuredCollection(collections, '2026-12-05').id, '2026-12-07');
  }
});

test('only published eligible rounds feature, including a January holiday gap', () => {
  assert.equal(featuredCollection(rows.toReversed(), '2026-12-11').id, '2026-12-07');
  assert.equal(featuredCollection(rows, '2026-12-12').id, '2027-01-11');
  assert.equal(featuredCollection(rows, '2027-01-08').id, '2027-01-11');
  assert.equal(featuredCollection(logan, '2026-12-18').id, '2026-12-07');
  assert.equal(featuredCollection(logan, '2026-12-19'), undefined);
  assert.equal(featuredSummary([], '2026-12-05'), null);
  assert.deepEqual(featuredSummary(logan, '2026-12-05'), {
    startsOn: '2026-12-07', endsOn: '2026-12-18', areas: ['Greenbank', 'New Beith'],
  });
});

test('an overlapping new put-out window takes precedence', () => {
  const overlap = [{ ...logan[0], endsOn: '2026-12-06' }, logan[1]];
  assert.equal(featuredCollection(overlap, '2026-12-05').id, '2026-12-07');
});
