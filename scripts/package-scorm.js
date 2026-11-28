#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const zipOutput = path.join(distDir, 'GSEA_Aero_Lexis_SCORM.zip');
const stagingDir = path.join(distDir, '_scorm_stage');

console.log('📦 Starting ENAC GSEA Aero Lexis SCORM Packaging...\n');

if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

try {
  execSync('node scripts/validate-syntax.js', { cwd: rootDir, stdio: 'inherit' });
} catch (err) {
  console.error('✗ Validation failed. Aborting packaging.');
  process.exit(1);
}

console.log('🎨 Compiling Tailwind CSS (minified)...');
try {
  execSync('npx @tailwindcss/cli -i ./src/input.css -o ./output.css --minify', {
    cwd: rootDir,
    stdio: 'inherit'
  });
  console.log('✓ output.css compiled successfully.\n');
} catch (err) {
  console.error('✗ Failed to compile Tailwind CSS:', err.message);
  process.exit(1);
}

const generateChecksums = require('./generate-checksums');
generateChecksums();

console.log('📋 Staging files for SCORM packaging...');
if (fs.existsSync(stagingDir)) {
  fs.rmSync(stagingDir, { recursive: true, force: true });
}
fs.mkdirSync(stagingDir, { recursive: true });

const includeList = [
  'imsmanifest.xml',
  'COPYRIGHT.md',
  'CHECKSUMS.sha256',
  'index.html',
  'output.css',
  'data',
  'images'
].filter(item => fs.existsSync(path.join(rootDir, item)));

for (const item of includeList) {
  const src = path.join(rootDir, item);
  const dest = path.join(stagingDir, item);
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.cpSync(src, dest, { recursive: true });
  } else {
    fs.copyFileSync(src, dest);
  }
}

console.log('🗜️  Bundling SCORM package into dist/GSEA_Aero_Lexis_SCORM.zip...');
if (fs.existsSync(zipOutput)) {
  fs.unlinkSync(zipOutput);
}

try {
  const cmd = `zip -r -q "${zipOutput}" . -x "*.DS_Store" "*node_modules*" "*.git*"`;
  execSync(cmd, { cwd: stagingDir, stdio: 'inherit' });

  const rootZip = path.join(rootDir, 'GSEA_Aero_Lexis_SCORM.zip');
  if (fs.existsSync(rootZip)) {
    fs.unlinkSync(rootZip);
  }
  fs.copyFileSync(zipOutput, rootZip);

  if (fs.existsSync(stagingDir)) {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }

  const stats = fs.statSync(zipOutput);
  const sizeMB = (stats.size / (1024 * 1024)).toFixed(2);
  console.log(`\n✅ Package created successfully!`);
  console.log(`📍 Output 1: dist/GSEA_Aero_Lexis_SCORM.zip (${sizeMB} MB)`);
  console.log(`📍 Output 2: ./GSEA_Aero_Lexis_SCORM.zip (${sizeMB} MB)`);
  console.log(`🚀 Ready for upload to ENAC Moodle / eCampus.\n`);
} catch (err) {
  console.error('✗ Failed to create zip package:', err.message);
  process.exit(1);
}
