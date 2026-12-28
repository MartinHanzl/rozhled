import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../public/topics.js';
import { createSession, describe, finish, formatTime, pause, pickTopic, pluralTopics, resume, timeLeft } from '../public/core.js';

test('témata jsou úplná a bez duplicit', () => {
  const names = TOPICS.map((t) => t.text.toLowerCase());
  assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), []);
  for (const t of TOPICS) {
    assert.ok(t.text && t.text === t.text.trim(), JSON.stringify(t));
    assert.ok(!describe(t).includes('undefined'), JSON.stringify(t));
  }
  for (const lang of ['cs', 'en']) assert.ok(TOPICS.filter((t) => t.lang === lang).length > 100);
});

test('výběr respektuje jazyk a neopakuje, dokud témata nedojdou', () => {
  const seen = [];
  const total = TOPICS.filter((t) => t.lang === 'en').length;
  for (let i = 0; i < total; i++) {
    const { topic, exhausted } = pickTopic(TOPICS, { lang: 'en', seen });
    assert.equal(topic.lang, 'en');
    assert.equal(exhausted, false);
    assert.ok(!seen.includes(topic.id));
    seen.push(topic.id);
  }
  const again = pickTopic(TOPICS, { lang: 'en', seen, currentId: seen.at(-1) });
  assert.equal(again.exhausted, true);
  assert.notEqual(again.topic.id, seen.at(-1));
});

test('odpočet, pauza a konec', () => {
  let s = createSession(TOPICS[0], 5, 0);
  assert.equal(timeLeft(s, 60_000), 240_000);
  s = pause(s, 60_000);
  assert.equal(timeLeft(s, 999_000), 240_000);
  s = resume(s, 1_000_000);
  assert.equal(timeLeft(s, 1_060_000), 180_000);
  assert.equal(timeLeft(s, 9_999_999), 0);
  assert.equal(timeLeft(finish(s, 1_060_000), 9_999_999), 180_000);
});

test('formátování', () => {
  assert.equal(formatTime(1_800_000), '30:00');
  assert.equal(formatTime(500), '00:01');
  assert.equal(formatTime(0), '00:00');
  assert.deepEqual([1, 3, 5].map(pluralTopics), ['1 téma', '3 témata', '5 témat']);
});
