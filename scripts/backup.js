#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const destDir = path.join(os.homedir(), 'Documents', 'moodle_backups', 'GSEA_aero_lexis');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}h${pad(now.getMinutes())}`;
let zipFilename = `GSEA_Aero_Lexis_backup_${timestamp}.zip`;
let zipFilePath = path.join(destDir, zipFilename);

if (fs.existsSync(zipFilePath)) {
  zipFilename = `GSEA_Aero_Lexis_backup_${timestamp}m${pad(now.getSeconds())}s.zip`;
  zipFilePath = path.join(destDir, zipFilename);
}

console.log(`\n📦 Creating full backup for GSEA Aero Lexis...`);
console.log(`📂 Source:      ${rootDir}`);
console.log(`📍 Destination: ${destDir}`);
console.log(`🏷️  Archive:     ${zipFilename}\n`);

try {
  const zipCmd = `zip -r -q "${zipFilePath}" . -x "*.DS_Store" "*node_modules*" "*.git*" "*dist*" "*.zip" "*.iso" "*.dmg"`;
  execSync(zipCmd, { cwd: rootDir, stdio: 'inherit' });
  const stats = fs.statSync(zipFilePath);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`✅ Backup successfully created: ${zipFilePath} (${sizeMB} MB)\n`);
} catch (err) {
  console.error('✗ Backup failed:', err.message);
  process.exit(1);
}
