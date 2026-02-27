const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'retention.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Users table
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      username TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Content analyses table
  db.run(`
    CREATE TABLE IF NOT EXISTS analyses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      original_content TEXT NOT NULL,
      content_type TEXT,
      intent TEXT,
      audience TEXT,
      tone TEXT,
      hook_score INTEGER,
      clarity_score INTEGER,
      retention_score INTEGER,
      viral_score INTEGER,
      authenticity_score INTEGER,
      hook_explanation TEXT,
      weak_points TEXT,
      ai_patterns TEXT,
      viral_explanation TEXT,
      format_suggestion TEXT,
      optimized_version TEXT,
      posting_strategy TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Rewrites table
  db.run(`
    CREATE TABLE IF NOT EXISTS rewrites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      analysis_id INTEGER NOT NULL,
      rewrite_type TEXT,
      original_text TEXT,
      rewritten_text TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (analysis_id) REFERENCES analyses(id)
    )
  `);
});

module.exports = db;