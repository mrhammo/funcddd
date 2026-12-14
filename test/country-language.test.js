import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countryCode, languageCode } from '../dist/index.js';
test('country codes canonicalize and validate against the ISO dataset', () => {
  assert.equal(countryCode('us').value, 'US');
  assert.equal(countryCode('GB').value, 'GB');
  assert.equal(countryCode('it').value, 'IT');
  assert.equal(countryCode('xk').value, 'XK');
  for (const value of ['USA', 'XX', 'U1', '', 'ß', 'uſ']) {
    assert.equal(countryCode(value).isError(), true);
  }
});

test('language tags canonicalize Intl-supported BCP 47 forms', () => {
  assert.equal(languageCode('en').value, 'en');
  assert.equal(languageCode('zh-hant-tw').value, 'zh-Hant-TW');
  assert.equal(languageCode('EN-us').value, 'en-US');
  assert.equal(languageCode('zz').value, 'zz'); // Intl accepts syntactically valid but unregistered subtags.
  // `Intl.getCanonicalLocales` does not support private-use-only tags.
  for (const value of ['not_a_tag', 'en--US', 'x-private', '']) {
    assert.equal(languageCode(value).isError(), true);
  }
});
