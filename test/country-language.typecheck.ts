import {
  countryCode,
  languageCode,
  type CountryCode,
  type LanguageCode,
} from '../src/index.js';

const country = countryCode('us');

if (country.ok) {
  const code: CountryCode = country.value;
  void code;
}

const language = languageCode('zh-hant-tw');

if (language.ok) {
  const tag: LanguageCode = language.value;
  void tag;
}

// @ts-expect-error raw strings are not branded country codes
const invalidCountry: CountryCode = 'US';
// @ts-expect-error raw strings are not branded language tags
const invalidLanguage: LanguageCode = 'en';
void [invalidCountry, invalidLanguage];
