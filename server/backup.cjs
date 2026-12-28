/* ===== KII backup: safe live copies of the database and uploaded files =====
   The SQLite file is copied with VACUUM INTO so a consistent snapshot is taken
   even while the server is writing. Call runBackup() on a schedule or manually
   via tools/backup.cjs. Keeps the last KEEP days of snapshots. */
"use strict";
const fs = require("fs"), path = require("path");
const { DatabaseSync } = require("node:sqlite");

const KEEP = 14; // days of snapshots to retain

function runBackup(dataDir, log) {
  const day = new Date().toISOString().slice(0, 10);
  const dir = path.join(dataDir, "backups");
  const dbTarget = path.join(dir, `kii-${day}.db`);
  const filesTarget = path.join(dir, `files-${day}`);
  fs.mkdirSync(dir, { recursive: true });

  /* database: VACUUM INTO is atomic against the live file */
  const dbFile = path.join(dataDir, "kii.db");
  if (fs.existsSync(dbFile)) {
    const tmp = dbTarget + ".tmp";
    const db = new DatabaseSync(dbFile);
    try { db.exec(`VACUUM INTO '${tmp.replace(/'/g, "''")}'`); } finally { db.close(); }
    fs.renameSync(tmp, dbTarget);
  }

  /* uploaded files: plain recursive copy */
  const filesDir = path.join(dataDir, "files");
  if (fs.existsSync(filesDir)) {
    fs.cpSync(filesDir, filesTarget, { recursive: true });
  }

  /* prune anything older than KEEP days */
  const cutoff = Date.now() - KEEP * 86400000;
  for (const name of fs.readdirSync(dir)) {
    const m = name.match(/(\d{4}-\d{2}-\d{2})/);
    if (m && new Date(m[1]).getTime() < cutoff) fs.rmSync(path.join(dir, name), { recursive: true, force: true });
  }

  /* optional off-site copy: set KII_BACKUP_DIR to another disk/share so snapshots
     survive losing the machine that hosts the database */
  const offsite = process.env.KII_BACKUP_DIR;
  if (offsite) {
    try {
      fs.mkdirSync(offsite, { recursive: true });
      if (fs.existsSync(dbTarget)) fs.copyFileSync(dbTarget, path.join(offsite, path.basename(dbTarget)));
      if (fs.existsSync(filesTarget)) fs.cpSync(filesTarget, path.join(offsite, path.basename(filesTarget)), { recursive: true });
      for (const name of fs.readdirSync(offsite)) {
        const m = name.match(/(\d{4}-\d{2}-\d{2})/);
        if (m && new Date(m[1]).getTime() < cutoff) fs.rmSync(path.join(offsite, name), { recursive: true, force: true });
      }
    } catch (e) { if (log) log("  Off-site backup copy failed: " + e.message); }
  }

  if (log) log(`  Backup written: ${path.relative(dataDir, dbTarget)}${fs.existsSync(filesTarget) ? " + files" : ""}${offsite ? " (+ off-site copy)" : ""}`);
  return dbTarget;
}

/* once-per-day auto backup: call from server boot + interval */
let lastDay = "";
function autoBackup(dataDir, log) {
  const day = new Date().toISOString().slice(0, 10);
  if (day === lastDay) return;
  try { runBackup(dataDir, log); lastDay = day; }
  catch (e) { if (log) log("  Backup failed: " + e.message); }
}

module.exports = { runBackup, autoBackup, KEEP };
