'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const FILE = path.join(DATA_DIR, 'history.json');

let queue = Promise.resolve();

function enqueue(task) {
  const run = queue.then(task, task);
  queue = run.catch(() => {});
  return run;
}

async function readAll() {
  let raw;
  try {
    raw = await fs.readFile(FILE, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
  try {
    const data = JSON.parse(raw);
    if (!Array.isArray(data)) throw new Error('history.json is not an array');
    return data;
  } catch (err) {
    const wrapped = new Error('History file is corrupted: ' + err.message);
    wrapped.code = 'HISTORY_CORRUPTED';
    throw wrapped;
  }
}

async function writeAll(items) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(items, null, 2), 'utf8');
}

function addEntry(input, result) {
  return enqueue(async () => {
    const items = await readAll();
    const entry = {
      id: crypto.randomUUID(),
      input,
      result,
      createdAt: new Date().toISOString(),
    };
    items.push(entry);
    await writeAll(items);
    return entry;
  });
}

async function getHistory(limit = 20) {
  const items = await readAll();
  return items.slice().reverse().slice(0, limit);
}

function clearHistory() {
  return enqueue(() => writeAll([]));
}

module.exports = { addEntry, getHistory, clearHistory, readAll, FILE };