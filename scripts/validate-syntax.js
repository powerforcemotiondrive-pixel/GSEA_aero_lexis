#!/usr/bin/env node
/**
 * Automated Syntax, Dataset & Manifest Validator for ENAC GSEA Aero Lexis
 */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'index.html');
const dataPath = path.join(rootDir, 'data', 'curriculum-data.js');
const manifestPath = path.join(rootDir, 'imsmanifest.xml');

console.log('🔍 Running Pre-Package Syntax, Dataset & Manifest Validation for Aero Lexis...');

let errorCount = 0;

if (!fs.existsSync(indexPath)) {
  console.error('✗ Error: index.html not found at', indexPath);
  process.exit(1);
}

const html = fs.readFileSync(indexPath, 'utf8');
const scriptMatches = [...html.matchAll(/<script(?:\s+[^>]*)?>([\s\S]*?)<\/script>/gi)];

if (scriptMatches.length === 0) {
  console.error('✗ Error: No <script> tags found in index.html!');
  process.exit(1);
}

scriptMatches.forEach((m, idx) => {
  const js = m[1].trim();
  if (!js) return;
  try {
    new vm.Script(js, { filename: `index.html [script tag ${idx + 1}]` });
    console.log(`  ✓ Script tag ${idx + 1}: Syntax & AST OK (${js.length} chars)`);
  } catch (err) {
    console.error(`\n❌ SYNTAX ERROR in script tag ${idx + 1}: ${err.message}`);
    errorCount++;
  }
});

if (!fs.existsSync(dataPath)) {
  console.error('✗ Error: data/curriculum-data.js not found!');
  errorCount++;
} else {
  try {
    const dataJs = fs.readFileSync(dataPath, 'utf8');
    const sandbox = { window: {} };
    vm.runInNewContext(dataJs, sandbox, { filename: 'data/curriculum-data.js' });
    const d = sandbox.window.AERO_LEXIS_DATA;
    if (!d || !Array.isArray(d.domains) || !Array.isArray(d.lexicon)) {
      throw new Error('Missing domains or lexicon array in AERO_LEXIS_DATA');
    }
    console.log(`  ✓ Dataset OK: ${d.domains.length} domains, ${d.lexicon.length} terms, ${d.quizzes.length} quizzes, ${d.gapFills.length} gap-fills, ${d.visualDiagrams.length} diagrams`);
  } catch (err) {
    console.error(`\n❌ DATASET ERROR in data/curriculum-data.js: ${err.message}`);
    errorCount++;
  }
}

if (!fs.existsSync(manifestPath)) {
  console.error('✗ Error: imsmanifest.xml not found!');
  errorCount++;
} else {
  const manifest = fs.readFileSync(manifestPath, 'utf8');
  const fileMatches = manifest.match(/<file href="([^"]+)"/g) || [];
  let missing = 0;
  for (const m of fileMatches) {
    const rel = m.replace('<file href="', '').replace('"', '');
    if (!fs.existsSync(path.join(rootDir, rel))) {
      console.error(`  ✗ Missing manifest asset: ${rel}`);
      missing++;
      errorCount++;
    }
  }
  if (missing === 0) {
    console.log(`  ✓ Manifest OK: all ${fileMatches.length} files in imsmanifest.xml exist on disk`);
  }
}

if (errorCount > 0) {
  console.error(`\n🚨 Validation Failed: ${errorCount} error(s) detected. Aborting build.`);
  process.exit(1);
}

console.log('✅ AST, Dataset & Manifest Validation Passed: 0 errors detected. Safe to package.\n');
