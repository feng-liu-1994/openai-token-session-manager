import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const source = await readFile(new URL('../openai-token-session-manager.user.js', import.meta.url), 'utf8');
function fixture(fetch) {
  const elements = new Map();
  function element() {
    return { style: {}, value: '', textContent: 'fetch', disabled: false,
      classList: { add() {}, remove() {} }, listeners: {},
      appendChild() {}, addEventListener(name, handler) { this.listeners[name] = handler; },
      querySelector(id) { if (!elements.has(id)) elements.set(id, element()); return elements.get(id); },
    };
  }
  const document = { head: element(), body: element(), createElement: element, addEventListener() {} };
  const timers = new Map();
  vm.runInNewContext(source, { document, window: {}, localStorage: { getItem() { return null; } },
    fetch, AbortController, TextDecoder, Uint8Array, atob, Blob, URL,
    setTimeout(fn) { const id = timers.size + 1; timers.set(id, fn); return id; },
    clearTimeout(id) { timers.delete(id); }, console: { error() {} }, GM_setClipboard() {},
  });
  return { get: id => elements.get('#otm-' + id), timers };
}
function seed(f) { f.get('input-cpa').value = '{"fixture":"old"}'; f.get('cpa-section').style.display = ''; }
test('refresh immediately invalidates old output even before network completion', async () => {
  let resolve;
  let calls = 0;
  const f = fixture(() => { calls++; return new Promise(r => { resolve = r; }); });
  seed(f);
  const pending = f.get('fetch').onclick();
  assert.equal(f.get('input-cpa').value, '');
  assert.equal(f.get('cpa-section').style.display, 'none');
  await f.get('fetch').onclick();
  assert.equal(calls, 1);
  resolve(new Response(JSON.stringify({ accessToken: 'fixture-only' })));
  await pending;
  assert.equal(f.get('fetch').disabled, false);
  assert.equal(f.timers.size, 0);
});
test('network failure restores controls and leaves no stale CPA', async () => {
  const f = fixture(async () => { throw new Error('fixture failure'); });
  seed(f);
  await f.get('fetch').onclick();
  assert.equal(f.get('input-cpa').value, '');
  assert.equal(f.get('fetch').disabled, false);
  assert.equal(f.timers.size, 0);
});
test('manually editing Session invalidates derived output', () => {
  const f = fixture(); seed(f);
  f.get('input-session').listeners.input();
  assert.equal(f.get('input-cpa').value, '');
});
test('JWT JSON is decoded as UTF-8 using synthetic payloads', () => {
  const f = fixture();
  const payload = Buffer.from(JSON.stringify({ 'https://api.openai.com/profile': { email: '测试@example.invalid' } })).toString('base64url');
  f.get('input-session').value = JSON.stringify({ accessToken: `fixture.${payload}.unsigned` });
  f.get('btn-cpa').onclick();
  assert.equal(JSON.parse(f.get('input-cpa').value).email, '测试@example.invalid');
});
test('null API response is handled without leaving the fetch button disabled', async () => {
  const f = fixture(async () => new Response('null'));
  await f.get('fetch').onclick();
  assert.equal(f.get('fetch').disabled, false);
  assert.equal(f.get('input-cpa').value, '');
});
