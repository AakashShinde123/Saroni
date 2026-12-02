#!/usr/bin/env node
/**
 * Install Saroni product packaging images from the public Google Drive folder
 * into frontend/public/products/ where the seeded database expects them.
 *
 * Run LOCALLY (the sandbox blocks drive.usercontent.google.com; a normal
 * machine does not):
 *
 *   node scripts/install-product-images.mjs
 *
 * Files are matched to DB slugs from backend/src/seeders/ebnl-products.seed.js.
 * Only clear name matches are installed — ambiguous files (e.g. "Bandruff
 * Shampoo" vs the DB's "bandruff-cream") are saved into
 * frontend/public/products/unmatched/ so a human can decide.
 */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FOLDER_ID = '18q2qB8phntNLmWPh1pcHFGd-9VIEidZV';
const OUT_DIR = path.join(__dirname, '..', 'frontend', 'public', 'products');
const UNMATCHED = path.join(OUT_DIR, 'unmatched');
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(UNMATCHED, { recursive: true });

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

/** Drive file name → DB product slug (only unambiguous matches). */
const MAP = {
  'Muscle Flex Gel': 'muscle-flex-gel',
  'MAGICREAM': 'magicream',
  'Cute n comely': 'cute-n-comely',
  'CALMCREAM resQ': 'calm-cream-resq',
  'CALMCREAM': 'calm-cream',
  'ElectriQ Female': 'electriq-gel-for-women-with-gold',
  'ElectriQ Men': 'electriq-gel-for-men-with-gold',
  'Supportt Bones': 'supportt-bones-powder',
  'Supportt Joints': 'supportt-joint-powder',
};

function listFolder(folderId) {
  // embeddedfolderview works without JS rendering
  const html = execFileSync('curl', ['-sL', '--max-time', '40',
    `https://drive.google.com/embeddedfolderview?id=${folderId}#list`], { encoding: 'utf8' });
  const entries = [...html.matchAll(/id="entry-([-\w]{20,})".*?flip-entry-title">([^<]+)<\/div>/gs)];
  return entries.map(([, id, name]) => ({ id, name: name.trim() }));
}

function download(fileId, dest) {
  execFileSync('curl', ['-sL', '--max-time', '120',
    `https://drive.usercontent.google.com/download?id=${fileId}&export=download`, '-o', dest]);
}

(async () => {
  const entries = listFolder(FOLDER_ID);
  console.log(`Found ${entries.length} files in the Drive folder.`);
  let installed = 0;
  for (const { id, name } of entries) {
    const slug = MAP[name];
    const dest = slug ? path.join(OUT_DIR, `${slug}.jpg`) : path.join(UNMATCHED, `${slugify(name)}.jpg`);
    try {
      download(id, dest);
      const head = fs.readFileSync(dest).subarray(0, 4);
      if (head.length < 1000 || head[0] === 0x3c /* '<' of html */) {
        console.warn(`! not an image (blocked or too small): ${name}`);
        fs.unlinkSync(dest);
        continue;
      }
      console.log(`✓ ${name} → ${path.relative(process.cwd(), dest)}`);
      if (slug) installed += 1;
    } catch (e) {
      console.warn(`! download failed for ${name}: ${e.message.split('\n')[0]}`);
    }
  }
  console.log(`\nDone. ${installed} product images installed into frontend/public/products/.`);
  console.log('Unmatched files (if any) are in frontend/public/products/unmatched/ —');
  console.log('rename them to <product-slug>.jpg to attach them to products.');
})();
