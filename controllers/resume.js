import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const downloadResume = (req, res) => {
  const filePath = path.join(__dirname, '..', 'resume', 'resume.pdf');

  if (!fs.existsSync(filePath)) {
    console.error('Resume not found at:', filePath);
    return res.status(404).json({ error: 'resume.pdf not found in /resume' });
  }

  res.download(filePath, 'resume.pdf', (err) => {
    if (err) console.error('Download error:', err);
  });
};