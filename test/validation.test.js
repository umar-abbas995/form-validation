const test = require('node:test');
const assert = require('node:assert/strict');
const { validateSubmission } = require('../src/validation');

test('accepts a valid submission', () => {
  const result = validateSubmission(
    {
      fullName: 'Ada Lovelace',
      email: 'ada@example.com',
      phone: '+1 555 0100',
      role: 'Developer',
      date: '2026-09-01',
      bio: 'I am a thoughtful engineer with a strong background in product design.'
    },
    { mimetype: 'image/png', size: 1000 }
  );

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('rejects missing required fields', () => {
  const result = validateSubmission(
    {
      fullName: 'A',
      email: 'bad-email',
      phone: '123',
      role: '',
      date: '',
      bio: 'short'
    },
    { mimetype: 'text/plain', size: 3000 }
  );

  assert.equal(result.valid, false);
  assert.match(result.errors.fullName, /full name/i);
  assert.match(result.errors.email, /valid email/i);
  assert.match(result.errors.phone, /valid phone/i);
  assert.match(result.errors.role, /choose a role/i);
  assert.match(result.errors.date, /select a date/i);
  assert.match(result.errors.bio, /at least 20/i);
  assert.match(result.errors.avatar, /image/i);
});
