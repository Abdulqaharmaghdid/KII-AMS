/* manual backup: node tools/backup.cjs   (the server also backs up automatically once a day) */
"use strict";
const path = require("path");
const { runBackup } = require("../server/backup.cjs");
const DATA = process.env.KII_DATA_DIR || path.join(__dirname, "..", "data");
const target = runBackup(DATA, console.log);
if (!process.env.KII_DATA_DIR) console.log(`  Done — snapshot in ${target}`);
