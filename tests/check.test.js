import test from 'node:test';
import assert from 'node:assert/strict';
import { checkExplanation, createLimiter, parseInput, validCode } from '../src/lib/check.js';

const client = (response) => ({ beta: { messages: { create: async () => response } } });

test('přístupový kód', () => {
  assert.equal(validCode('tajny-kod', 'tajny-kod'), true);
  assert.equal(validCode('jiny', 'tajny-kod'), false);
  assert.equal(validCode('', ''), false);
  assert.equal(validCode(undefined, 'tajny-kod'), false);
});

test('vstup má meze', () => {
  assert.deepEqual(parseInput({ topic: ' A ', summary: ' b ' }), { topic: 'A', explanation: 'b' });
  assert.equal(parseInput({ topic: 'A', summary: 'x'.repeat(1501) }), null);
  assert.equal(parseInput({ topic: 'A', summary: ' ' }), null);
  assert.equal(parseInput(null), null);
});

test('limiter pustí jen daný počet v okně', () => {
  const allow = createLimiter(2, 1000);
  assert.deepEqual([allow(0), allow(1), allow(2), allow(1001)], [true, true, false, true]);
});

test('odpověď modelu se čte jen po řádném konci', async () => {
  const result = { correct: ['a'], mistakes: [], missing: [] };
  const content = [{ type: 'thinking', thinking: '' }, { type: 'text', text: JSON.stringify(result) }];
  assert.deepEqual(await checkExplanation(client({ stop_reason: 'end_turn', content }), {}), result);
  for (const stop_reason of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
    assert.equal(await checkExplanation(client({ stop_reason, content }), {}), null);
  }
  assert.equal(await checkExplanation(client({ stop_reason: 'end_turn', content: [] }), {}), null);
});
