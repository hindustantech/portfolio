#!/usr/bin/env node
import { runPortfolio } from '../lib/portfolio.js';
import { loadProfile } from '../lib/data-loader.js';

async function main() {
  try {
    const profile = await loadProfile();
    await runPortfolio(profile);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();