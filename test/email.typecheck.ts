import { emailAddress, type EmailAddress } from '../src/index.js';
const result = emailAddress('a@example.com');

if (result.ok) {
  const branded: EmailAddress = result.value;
  void branded;
} else {
  const failureError: Error = result.error;
  void failureError;
  // @ts-expect-error failed results do not expose a value
  const unavailableValue: EmailAddress = result.value;
  void unavailableValue;
}

// @ts-expect-error plain strings are not branded email addresses
const invalid: EmailAddress = 'plain';
void invalid;
