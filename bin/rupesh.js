#!/usr/bin/env node
import { runPortfolio } from '../lib/portfolio.js';

const DEFAULT_API_BASE = 'https://portfolio-8e0i.onrender.com/api';

async function fetchProfileFromApi(profileUrl) {
  try {
    const res = await fetch(profileUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    throw new Error(`Failed to fetch profile from API: ${e.message}`);
  }
}

function getProfileUrl(apiBase) {
  const base = apiBase.replace(/\/+$/, '');
  if (base.endsWith('/profile')) return base;
  return `${base}/profile`;
}

async function main() {
  const args = process.argv.slice(2);
  const apiBaseArg = args.find(a => a.startsWith('--api=') || a.startsWith('-a='));
  const apiBase = apiBaseArg ? apiBaseArg.split('=')[1] : DEFAULT_API_BASE;
  const profileUrl = getProfileUrl(apiBase);

  try {
    const profile = await fetchProfileFromApi(profileUrl);
    await runPortfolio(profile, { apiBase, useApi: true });
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

main();