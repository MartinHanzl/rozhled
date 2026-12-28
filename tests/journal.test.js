import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../public/topics.js';
import {
  addEntry, AREA_NAMES, areaCounts, challengeHash, createBackup, dueEntries, mergeJournal, mergeQueue, normalizeEntry,
  normalizeQueue, parseBackup, parseChallenge, pickTopic, resolveTopic, reviewed,
} from '../public/core.js';

const at = new Date(2026, 11, 1, 15).getTime();
const day = (n, hour = 0) => new Date(2026, 11, 1 + n, hour).getTime();
const find = (name) => TOPICS.find((t) => t.text === name);
const entry = (name, when = at) => normalizeEntry({ topic: find(name), at: when, minutes: 10, summary: 'x' });

test('každá oblast má název', () => {
  assert.deepEqual([...new Set(TOPICS.map((t) => t.area))].sort(), Object.keys(AREA_NAMES).sort());
});

test('starý záznam bez opakování se doplní a vrátí se třetí den', () => {
  const e = entry('Stagflace');
  assert.deepEqual(e.review, { step: 0, due: day(3) });
  assert.equal(dueEntries([e], day(2, 23)).length, 0);
  assert.equal(dueEntries([e], day(3)).length, 1);
});

test('intervaly opakování 3, 14, 60 dní, pak konec; zapomenuté začíná znovu', () => {
  let e = reviewed(entry('Stagflace'), true, day(3, 9));
  assert.equal(e.review.due, day(17));
  e = reviewed(e, true, day(17, 9));
  assert.equal(e.review.due, day(77));
  assert.equal(reviewed(e, false, day(77)).review.due, day(80));
  assert.equal(reviewed(e, true, day(77)).review.due, null);
});

test('stejné téma se připomíná jen jednou a v mapě počítá jednou', () => {
  const journal = addEntry([entry('Stagflace')], entry('Stagflace', day(5)));
  assert.equal(dueEntries(journal, day(100)).length, 1);
  assert.equal(areaCounts(journal)['z ekonomie'], 1);
});

test('losování z nejslabších oblastí', () => {
  const counts = Object.fromEntries(Object.keys(AREA_NAMES).map((a) => [a, 2]));
  counts['z hudby'] = 0;
  for (let i = 0; i < 20; i++) assert.equal(pickTopic(TOPICS, { counts }).topic.area, 'z hudby');
});

test('vlastní téma i rozpoznání existujícího', () => {
  assert.equal(resolveTopic('  stagflace ', TOPICS), find('Stagflace'));
  assert.equal(resolveTopic('Kintsugi', TOPICS).kind, 'vlastni');
  assert.equal(resolveTopic('   ', TOPICS), null);
});

test('výzva přežije cestu odkazem', () => {
  const summary = 'Růst cen & stagnace = 100 % špatně #1';
  const parsed = parseChallenge(challengeHash(find('Stagflace'), 15, summary), TOPICS);
  assert.equal(parsed.id, 'cs:Stagflace');
  assert.deepEqual(parsed.challenge, { minutes: 15, summary });
  assert.equal(parseChallenge('#neco', TOPICS), null);
  assert.equal(parseChallenge('#vyzva=999&t=Nic', TOPICS).challenge.minutes, 10);
});

test('záloha se načte, sloučí a odmítne cizí soubor', () => {
  const old = entry('Stagflace');
  const newer = reviewed(old, true, day(3));
  const backup = parseBackup(createBackup({ journal: [newer, entry('Haiku', day(1))], queue: [find('Umami')], seen: ['cs:Haiku', 5] }, at));
  const merged = mergeJournal([old], backup.journal);
  assert.equal(merged.length, 2);
  assert.equal(merged.find((e) => e.id === old.id).review.step, 1);
  assert.deepEqual(backup.seen, ['cs:Haiku']);
  assert.equal(mergeQueue([find('Umami')], backup.queue).length, 1);
  assert.equal(parseBackup('{}'), null);
  assert.equal(parseBackup('nesmysl'), null);
  assert.equal(parseBackup('{"app":"rozhled","journal":[{"at":1},null,{"topic":{"text":"A"},"at":5}]}').journal.length, 1);
  assert.deepEqual(normalizeQueue('x'), []);
});
