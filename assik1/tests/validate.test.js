'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { validate } = require('../lib/validate');

test('valid input is converted to numbers', () => {
  const r = validate({ totalSessions: '20', attendedSessions: '15', excusedAbsences: '1' });
  assert.equal(r.ok, true);
  assert.deepEqual(r.values, { totalSessions: 20, attendedSessions: 15, excusedAbsences: 1 });
});

test('empty fields are errors, not zero', () => {
  const r = validate({ totalSessions: '', attendedSessions: '', excusedAbsences: '' });
  assert.equal(r.ok, false);
  assert.equal(Object.keys(r.errors).length, 3);
});

test('all errors are returned at once', () => {
  const r = validate({ totalSessions: '0', attendedSessions: 'abc', excusedAbsences: '-1' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.totalSessions);
  assert.ok(r.errors.attendedSessions);
  assert.ok(r.errors.excusedAbsences);
});

test('attended cannot exceed total', () => {
  const r = validate({ totalSessions: '10', attendedSessions: '11', excusedAbsences: '0' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.attendedSessions);
});

test('attended plus excused cannot exceed total', () => {
  const r = validate({ totalSessions: '10', attendedSessions: '8', excusedAbsences: '3' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.excusedAbsences);
});

test('excused must leave at least one counted session', () => {
  const r = validate({ totalSessions: '10', attendedSessions: '0', excusedAbsences: '10' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.excusedAbsences);
});