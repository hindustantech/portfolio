import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = path.join(__dirname, '..', 'data', 'profile.json');

console.log('Preparing data for packaging...');

if (fs.existsSync(DATA_FILE)) {
  const stats = fs.statSync(DATA_FILE);
  console.log(`✓ Profile data ready: ${DATA_FILE} (${stats.size} bytes)`);
} else {
  console.error('✗ Profile data not found!');
  process.exit(1);
}

console.log('Prepack complete.');