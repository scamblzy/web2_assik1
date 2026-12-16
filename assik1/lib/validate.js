'use strict';

const MAX_SESSIONS = 500;

const LABELS = {
  totalSessions: 'Total sessions',
  attendedSessions: 'Attended sessions',
  excusedAbsences: 'Excused absences',
};

function parseInteger(raw) {
  if (raw === undefined || raw === null) return { error: 'required' };
  const text = String(raw).trim();
  if (text === '') return { error: 'required' };
  if (!/^\d+$/.test(text)) return { error: 'integer' };
  return { n: Number(text) };
}

function validate(input = {}) {
  const errors = {};
  const parsed = {};

  for (const field of Object.keys(LABELS)) {
    const res = parseInteger(input[field]);
    if (res.error === 'required') {
      errors[field] = `${LABELS[field]} is required`;
    } else if (res.error === 'integer') {
      errors[field] = `${LABELS[field]} must be a whole number`;
    } else {
      parsed[field] = res.n;
    }
  }

  const total = parsed.totalSessions;
  const totalOk = total !== undefined && total >= 1 && total <= MAX_SESSIONS;

  if (total !== undefined && !totalOk) {
    errors.totalSessions = `Total sessions must be between 1 and ${MAX_SESSIONS}`;
  }

  if (parsed.attendedSessions !== undefined) {
    const max = totalOk ? total : MAX_SESSIONS;
    if (parsed.attendedSessions > max) {
      errors.attendedSessions = `Attended sessions must be between 0 and ${max}`;
    }
  }

  if (parsed.excusedAbsences !== undefined) {
    const max = totalOk ? total - 1 : MAX_SESSIONS - 1;
    if (parsed.excusedAbsences > max) {
      errors.excusedAbsences = `Excused absences must be between 0 and ${max}`;
    }
  }

  if (
    !errors.totalSessions &&
    !errors.attendedSessions &&
    !errors.excusedAbsences &&
    parsed.attendedSessions + parsed.excusedAbsences > total
  ) {
    errors.excusedAbsences = `Attended plus excused sessions cannot exceed total sessions (${total})`;
  }

  const ok = Object.keys(errors).length === 0;
  return { ok, values: ok ? parsed : {}, errors };
}

module.exports = { validate, MAX_SESSIONS };