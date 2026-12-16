'use strict';

const { escapeHtml } = require('./http-utils');

const STUDENT = {
  name: 'Rustam Yakubov',
  id: '250890',
  variant: 20,
  domain: 'Student Clubs and Attendance',
};

const STATUS_VIEW = {
  eligible: { cls: 'status-eligible', label: '✔ Eligible' },
  'at risk': { cls: 'status-risk', label: '⚠ At risk (below 75%)' },
  'not eligible': { cls: 'status-bad', label: '✖ Not eligible (below 70%)' },
};

function footer() {
  return `<footer>${escapeHtml(STUDENT.name)} · Student ID: ${escapeHtml(STUDENT.id)}</footer>`;
}

function layout(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header class="site-header"><a href="/">Attendance Calculator</a><a href="/about">About</a></header>
<main>
${body}
</main>
${footer()}
</body>
</html>`;
}

function formatDate(iso) {
  return escapeHtml(String(iso).replace('T', ' ').slice(0, 19) + ' UTC');
}

function renderForm(template, values = {}, errors = {}) {
  const fields = ['totalSessions', 'attendedSessions', 'excusedAbsences'];
  const map = { footer: footer() };

  for (const f of fields) {
    map[f] = escapeHtml(values[f] ?? '');
    map['error_' + f] = errors[f]
      ? `<p class="field-error" id="err-${f}">${escapeHtml(errors[f])}</p>`
      : '';
    map['cls_' + f] = errors[f] ? ' invalid' : '';
  }

  const list = Object.values(errors);
  map.errorSummary = list.length
    ? `<div class="error-summary" role="alert"><strong>Please fix the errors below:</strong><ul>${list
        .map((m) => `<li>${escapeHtml(m)}</li>`)
        .join('')}</ul></div>`
    : '';

  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => (key in map ? map[key] : ''));
}

function historyTable(history) {
  if (!history.length) return '<p>No calculations yet.</p>';
  const rows = history
    .map((e) => {
      const view = STATUS_VIEW[e.result.status] || { cls: '', label: escapeHtml(e.result.status) };
      return `<tr>
<td>${formatDate(e.createdAt)}</td>
<td>${escapeHtml(e.input.totalSessions)}</td>
<td>${escapeHtml(e.input.attendedSessions)}</td>
<td>${escapeHtml(e.input.excusedAbsences)}</td>
<td>${escapeHtml(e.result.attendancePercent)}%</td>
<td><span class="badge ${view.cls}">${view.label}</span></td>
</tr>`;
    })
    .join('\n');
  return `<div class="table-wrap"><table>
<thead><tr><th>Date</th><th>Total</th><th>Attended</th><th>Excused</th><th>Attendance</th><th>Status</th></tr></thead>
<tbody>
${rows}
</tbody>
</table></div>`;
}

function resultPage(input, result, history) {
  const view = STATUS_VIEW[result.status];
  const hint =
    result.canMissMore > 0
      ? `You can miss <strong>${result.canMissMore}</strong> more session(s) and stay at 70% or above.`
      : 'You cannot miss any more sessions without dropping below 70%.';

  const body = `<h1>Attendance result</h1>
<div class="status ${view.cls}" role="status">${view.label}</div>
<p class="hint">${hint}</p>
<h2>Input</h2>
<div class="table-wrap"><table>
<tr><th>Total sessions</th><td>${escapeHtml(input.totalSessions)}</td></tr>
<tr><th>Attended sessions</th><td>${escapeHtml(input.attendedSessions)}</td></tr>
<tr><th>Excused absences</th><td>${escapeHtml(input.excusedAbsences)}</td></tr>
</table></div>
<h2>Result</h2>
<div class="table-wrap"><table>
<tr><th>Attendance</th><td>${escapeHtml(result.attendancePercent)}%</td></tr>
<tr><th>Status</th><td>${view.label}</td></tr>
<tr><th>Counted sessions</th><td>${escapeHtml(result.countedSessions)}</td></tr>
<tr><th>Unexcused absences</th><td>${escapeHtml(result.unexcusedAbsences)}</td></tr>
<tr><th>Max allowed absences</th><td>${escapeHtml(result.maxAllowedAbsences)}</td></tr>
<tr><th>Can miss more</th><td>${escapeHtml(result.canMissMore)}</td></tr>
</table></div>
<p><a class="button" href="/">Calculate again</a></p>
<h2>Last 10 calculations</h2>
${historyTable(history)}`;
  return layout('Attendance result', body);
}

function errorPage(status, message) {
  const body = `<h1>${escapeHtml(status)}</h1>
<p>${escapeHtml(message)}</p>
<p><a class="button" href="/">Back to the form</a></p>`;
  return layout(`Error ${status}`, body);
}

function aboutPage() {
  const body = `<h1>About</h1>
<div class="table-wrap"><table>
<tr><th>Name</th><td>${escapeHtml(STUDENT.name)}</td></tr>
<tr><th>Student ID</th><td>${escapeHtml(STUDENT.id)}</td></tr>
<tr><th>Variant</th><td>${escapeHtml(STUDENT.variant)}</td></tr>
<tr><th>Domain</th><td>${escapeHtml(STUDENT.domain)}</td></tr>
</table></div>
<p><a class="button" href="/">Back to the form</a></p>`;
  return layout('About', body);
}

module.exports = { renderForm, resultPage, errorPage, aboutPage, STUDENT };