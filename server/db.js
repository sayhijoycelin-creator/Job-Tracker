const path = require('path');
const fs = require('fs');
const initSqlJs = require('sql.js');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const DB_PATH = path.join(dataDir, 'tracker.db');

let _db = null;

function save() {
  const data = _db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

async function open() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    _db = new SQL.Database(fs.readFileSync(DB_PATH));
  } else {
    _db = new SQL.Database();
  }

  _db.run(`
    CREATE TABLE IF NOT EXISTS job_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      platform TEXT NOT NULL,
      keywords TEXT NOT NULL,
      location TEXT NOT NULL,
      new_job_opening_amount INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS macro_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      fetched_at TEXT NOT NULL,
      job_openings TEXT,
      quit_rate TEXT,
      hires TEXT,
      layoffs TEXT,
      period TEXT
    );
  `);
  save();
  return _db;
}

// sql.js rows come back as [{columns, values}] — convert to array of plain objects
function rowsToObjects(results) {
  if (!results || results.length === 0) return [];
  const { columns, values } = results[0];
  return values.map(row => {
    const obj = {};
    columns.forEach((col, i) => { obj[col] = row[i]; });
    return obj;
  });
}

// Thin synchronous-style wrapper that auto-saves after writes
function getDb() {
  if (!_db) throw new Error('DB not initialised — call open() first');
  return {
    all(sql, params = []) {
      const res = _db.exec(sql.replace(/\?/g, () => '?'), []);
      // sql.js exec doesn't support ? with arrays directly — use prepare
      const stmt = _db.prepare(sql);
      stmt.bind(params);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      return rows;
    },
    get(sql, params = []) {
      const stmt = _db.prepare(sql);
      stmt.bind(params);
      const row = stmt.step() ? stmt.getAsObject() : undefined;
      stmt.free();
      return row;
    },
    run(sql, params = []) {
      _db.run(sql, params);
      save();
      return { lastInsertRowid: _db.exec('SELECT last_insert_rowid() as id')[0].values[0][0] };
    },
    exec(sql) {
      _db.run(sql);
      save();
    },
  };
}

module.exports = { open, getDb };
