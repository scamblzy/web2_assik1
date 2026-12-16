'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { calculate } = require('../lib/calculator');

test('typical: 17 of 20, no excused -> 85%, eligible, can miss 3 more', () => {
  const r = calculate({ totalSessions: 20, attendedSessions: 17, excusedAbsences: 0 });
  assert.deepEqual(r, {
    attendancePercent: 85,
    status: 'eligible',
    countedSessions: 20,
    unexcusedAbsences: 3,
    maxAllowedAbsences: 6,
    canMissMore: 3,
  });
});

test('typical with excused: 15 of 24, 2 excused -> 68.2%, not eligible', () => {
  const r = calculate({ totalSessions: 24, attendedSessions: 15, excusedAbsences: 2 });
  assert.deepEqual(r, {
    attendancePercent: 68.2,
    status: 'not eligible',
    countedSessions: 22,
    unexcusedAbsences: 7,
    maxAllowedAbsences: 6,
    canMissMore: 0,
  });
});

test('excused absences are not counted against the student: 14 of 20, 2 excused -> 77.8%', () => {
  const r = calculate({ totalSessions: 20, attendedSessions: 14, excusedAbsences: 2 });
  assert.equal(r.attendancePercent, 77.8);
  assert.equal(r.status, 'eligible');
  assert.equal(r.canMissMore, 1);
});

test('boundary: exactly 75% is eligible', () => {
  const r = calculate({ totalSessions: 20, attendedSessions: 15, excusedAbsences: 0 });
  assert.equal(r.attendancePercent, 75);
  assert.equal(r.status, 'eligible');
  assert.equal(r.canMissMore, 1);
});

test('boundary: 74% is at risk', () => {
  const r = calculate({ totalSessions: 100, attendedSessions: 74, excusedAbsences: 0 });
  assert.equal(r.status, 'at risk');
  assert.equal(r.canMissMore, 4);
});

test('boundary: exactly 70% is at risk and cannot miss any more', () => {
  const r = calculate({ totalSessions: 20, attendedSessions: 14, excusedAbsences: 0 });
  assert.equal(r.attendancePercent, 70);
  assert.equal(r.status, 'at risk');
  assert.equal(r.canMissMore, 0);
});

test('boundary: 69% is not eligible', () => {
  const r = calculate({ totalSessions: 100, attendedSessions: 69, excusedAbsences: 0 });
  assert.equal(r.status, 'not eligible');
  assert.equal(r.canMissMore, 0);
});

test('category: full attendance -> 100%, eligible, can miss 3 of 10', () => {
  const r = calculate({ totalSessions: 10, attendedSessions: 10, excusedAbsences: 0 });
  assert.equal(r.attendancePercent, 100);
  assert.equal(r.status, 'eligible');
  assert.equal(r.canMissMore, 3);
});

test('category: zero attendance -> 0%, not eligible', () => {
  const r = calculate({ totalSessions: 10, attendedSessions: 0, excusedAbsences: 0 });
  assert.equal(r.attendancePercent, 0);
  assert.equal(r.status, 'not eligible');
});