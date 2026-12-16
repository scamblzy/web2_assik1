'use strict';

const ELIGIBLE_PERCENT = 75;
const MIN_PERCENT = 70;

function calculate({ totalSessions, attendedSessions, excusedAbsences }) {
  const countedSessions = totalSessions - excusedAbsences;
  const unexcusedAbsences = totalSessions - attendedSessions - excusedAbsences;
  const rawPercent = (attendedSessions / countedSessions) * 100;

  let status;
  if (attendedSessions * 100 >= ELIGIBLE_PERCENT * countedSessions) {
    status = 'eligible';
  } else if (attendedSessions * 100 >= MIN_PERCENT * countedSessions) {
    status = 'at risk';
  } else {
    status = 'not eligible';
  }

  const maxAllowedAbsences = Math.floor((countedSessions * (100 - MIN_PERCENT)) / 100);
  const canMissMore = Math.max(0, maxAllowedAbsences - unexcusedAbsences);

  return {
    attendancePercent: Math.round(rawPercent * 10) / 10,
    status,
    countedSessions,
    unexcusedAbsences,
    maxAllowedAbsences,
    canMissMore,
  };
}

module.exports = { calculate, ELIGIBLE_PERCENT, MIN_PERCENT };