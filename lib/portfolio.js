import chalk from 'chalk';
import boxen from 'boxen';
import inquirer from 'inquirer';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';
import os from 'os';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TOKEN_FILE = join(__dirname, '..', '..', '.portfolio-token');

let authToken = null;
let currentUser = null;
let apiBaseUrl = 'https://portfolio-8e0i.onrender.com/api';
let useApiMode = false;
let commandHistory = [];

function loadToken() {
  try {
    if (fs.existsSync(TOKEN_FILE)) {
      authToken = fs.readFileSync(TOKEN_FILE, 'utf-8').trim();
    }
  } catch {}
}

function saveToken(token) {
  authToken = token;
  try {
    fs.writeFileSync(TOKEN_FILE, token);
  } catch {}
}

function clearToken() {
  authToken = null;
  currentUser = null;
  try {
    if (fs.existsSync(TOKEN_FILE)) fs.unlinkSync(TOKEN_FILE);
  } catch {}
}

async function apiRequest(endpoint, options = {}) {
  const url = `${apiBaseUrl}${endpoint}`;
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  if (authToken) headers['Authorization'] = `Bearer ${authToken}`;
  
  const res = await fetch(url, { ...options, headers });
  let data = {};
  try { data = await res.json(); } catch {}
  return { ok: res.ok, status: res.status, data };
}

function printBanner(profile) {
  const banner = boxen(
    `${chalk.bold.cyan(profile.name)}\n${chalk.gray(profile.role)} • ${chalk.gray(profile.location)}`,
    { padding: 1, margin: 1, borderStyle: 'round', borderColor: 'cyan' }
  );
  console.log(banner);
}

function printHelp() {
  console.log(chalk.bold('\nAvailable Commands:'));
  const commands = [
    { cmd: 'help', desc: 'Show this help' },
    { cmd: 'ssh <name> <phone>', desc: 'Login/register via SSH (name + phone)' },
    { cmd: 'whoami', desc: 'Show current user' },
    { cmd: 'session', desc: 'Show session status' },
    { cmd: 'ls', desc: 'List portfolio sections' },
    { cmd: 'about', desc: 'Detailed profile' },
    { cmd: 'skills', desc: 'Tech stack' },
    { cmd: 'projects', desc: 'Projects list' },
    { cmd: 'experience', desc: 'Work experience' },
    { cmd: 'education', desc: 'Education history' },
    { cmd: 'workshops', desc: 'Workshops & talks' },
    { cmd: 'resume', desc: 'Download resume (PDF, auth required)' },
    { cmd: 'contact', desc: 'Show contact info (auth required)' },
    { cmd: 'msg <message>', desc: 'Send message (auth required)' },
    { cmd: 'clear', desc: 'Clear screen' },
    { cmd: 'pwd', desc: 'Print working directory' },
    { cmd: 'hostname', desc: 'Show hostname' },
    { cmd: 'date', desc: 'Show current date/time' },
    { cmd: 'uptime', desc: 'Show server uptime' },
    { cmd: 'history', desc: 'Show command history' },
    { cmd: 'exit', desc: 'Logout and exit' }
  ];
  commands.forEach(({ cmd, desc }) => {
    console.log(`  ${chalk.cyan(cmd.padEnd(22))} ${chalk.gray(desc)}`);
  });
  console.log();
}

async function runPortfolio(profile, options = {}) {
  apiBaseUrl = options.apiBase || apiBaseUrl;
  useApiMode = options.useApi || false;
  
  loadToken();
  printBanner(profile);
  console.log(chalk.gray(profile.about));
  console.log(chalk.gray(`\nInterests: ${profile.interests.join(', ')}\n`));
  if (useApiMode) {
    console.log(chalk.gray(`API Mode: ${apiBaseUrl}\n`));
  }
  printHelp();

  if (authToken) {
    await refreshUser();
    if (currentUser) {
      console.log(chalk.green(`\n✓ Logged in as ${currentUser.name} (${currentUser.phone})\n`));
    }
  }

  while (true) {
    const promptMsg = authToken 
      ? chalk.green(`rupesh@portfolio:~$ `)
      : chalk.yellow(`rupesh@portfolio:~$ `);
    
    const { command } = await inquirer.prompt([
      {
        type: 'input',
        name: 'command',
        message: promptMsg,
        validate: (input) => input.trim() ? true : 'Enter a command'
      }
    ]);

    const fullCmd = command.trim();
    if (!fullCmd) continue;
    
    commandHistory.push(fullCmd);
    if (commandHistory.length > 100) commandHistory.shift();

    const parts = fullCmd.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    try {
      switch (cmd) {
        case 'help':
          printHelp();
          break;
        case 'ssh':
          await handleSSH(args);
          break;
        case 'whoami':
          handleWhoami();
          break;
        case 'session':
          handleSession();
          break;
        case 'ls':
          handleLS(profile);
          break;
        case 'about':
          showAbout(profile);
          break;
        case 'skills':
          showSkills(profile);
          break;
        case 'projects':
          showProjects(profile);
          break;
        case 'experience':
          showExperience(profile);
          break;
        case 'education':
          showEducation(profile);
          break;
        case 'workshops':
          showWorkshops(profile);
          break;
        case 'resume':
          await handleResume();
          break;
        case 'contact':
          await handleContact();
          break;
        case 'msg':
          await handleMessage(args.join(' '));
          break;
        case 'clear':
          handleClear();
          break;
        case 'pwd':
          handlePWD();
          break;
        case 'hostname':
          handleHostname();
          break;
        case 'date':
          handleDate();
          break;
        case 'uptime':
          await handleUptime();
          break;
        case 'history':
          handleHistory();
          break;
        case 'exit':
        case 'quit':
        case 'logout':
          await handleLogout();
          break;
        default:
          console.log(chalk.red(`Unknown command: ${cmd}. Type 'help' for available commands.`));
      }
    } catch (error) {
      console.log(chalk.red(`Error: ${error.message}`));
    }
  }
}

async function refreshUser() {
  if (!authToken) return;
  const { ok, data } = await apiRequest('/auth/me');
  if (ok) currentUser = data;
  else clearToken();
}

async function handleSSH(args) {
  if (args.length < 2) {
    console.log(chalk.red('Usage: ssh <name> <phone>'));
    console.log(chalk.gray('Example: ssh "Rupesh Kushwaha" "+919876543210"'));
    return;
  }
  
  const name = args[0].replace(/^"|"$/g, '');
  const phone = args[1].replace(/^"|"$/g, '');
  
  if (!phone.match(/^\+?\d{10,15}$/)) {
    console.log(chalk.red('Invalid phone format. Use: +91xxxxxxxxxx'));
    return;
  }

  console.log(chalk.gray('Authenticating...'));
  
  const { ok, status, data } = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ name, phone })
  });

  if (ok && data.access_token) {
    saveToken(data.access_token);
    currentUser = data.user || { name, phone };
    
    console.log(chalk.green(`\n✓ Welcome back, ${currentUser.name}!`));
    console.log(chalk.gray(`  Logged in as ${currentUser.phone}\n`));
  } else {
    console.log(chalk.red(`\n✗ Auth failed: ${data.error || 'Invalid credentials'}`));
    if (status === 400) console.log(chalk.gray('  Provide name and phone (+91xxxxxxxxxx)'));
  }
}

function handleWhoami() {
  if (!currentUser) {
    console.log(chalk.yellow('Not logged in. Use: ssh <name> <phone>'));
    return;
  }
  console.log(chalk.bold.cyan('\n👤 Current User'));
  console.log(`  Name:  ${currentUser.name}`);
  console.log(`  Phone: ${currentUser.phone}`);
  console.log(`  ID:    ${currentUser._id || 'N/A'}`);
  console.log();
}

function handleSession() {
  if (!authToken) {
    console.log(chalk.yellow('No active session. Use: ssh <name> <phone>'));
    return;
  }
  console.log(chalk.bold.cyan('\n🔐 Session Status'));
  console.log(`  Authenticated: ${chalk.green('Yes')}`);
  console.log(`  Token: ${authToken.substring(0, 20)}...`);
  console.log(`  User: ${currentUser?.name || 'Unknown'}`);
  console.log(`  Token file: ${TOKEN_FILE}`);
  console.log();
}

function handleLS(profile) {
  console.log(chalk.bold.cyan('\n📁 Portfolio Sections'));
  const sections = [
    { name: 'about', desc: 'Detailed profile', auth: false },
    { name: 'skills', desc: 'Tech stack', auth: false },
    { name: 'projects', desc: 'Projects list', auth: false },
    { name: 'experience', desc: 'Work experience', auth: false },
    { name: 'education', desc: 'Education history', auth: false },
    { name: 'workshops', desc: 'Workshops & talks', auth: false },
    { name: 'resume', desc: 'Download resume (PDF)', auth: true },
    { name: 'contact', desc: 'Contact information', auth: true }
  ];
  sections.forEach(s => {
    const lock = s.auth ? (authToken ? chalk.green(' 🔓') : chalk.red(' 🔒')) : '';
    console.log(`  ${chalk.cyan(s.name.padEnd(14))} ${chalk.gray(s.desc)}${lock}`);
  });
  console.log();
}

async function handleResume() {
  if (!authToken) {
    console.log(chalk.red('Authentication required. Login first: ssh <name> <phone>'));
    return;
  }
  console.log(chalk.gray('Fetching resume...'));
  try {
    const url = `${apiBaseUrl}/resume`;
    const headers = { 'Authorization': `Bearer ${authToken}` };
    const res = await fetch(url, { headers });
    
    if (res.ok) {
      const contentType = res.headers.get('content-type');
      if (contentType?.includes('application/pdf')) {
        const arrayBuffer = await res.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        // Save to current working directory
        const filename = 'Rupesh_Kushwaha_Resume.pdf';
        const filepath = join(process.cwd(), filename);
        fs.writeFileSync(filepath, buffer);
        
        console.log(chalk.green(`\n✓ Resume saved to: ${filepath}`));
        console.log(chalk.gray(`  Size: ${(buffer.length / 1024).toFixed(1)} KB`));
        
        // Try to open automatically (cross-platform)
        try {
          const { spawn } = await import('node:child_process');
          const isWin = process.platform === 'win32';
          const isMac = process.platform === 'darwin';
          const cmd = isWin ? 'cmd' : (isMac ? 'open' : 'xdg-open');
          const args = isWin ? ['/c', 'start', '', filepath] : [filepath];
          spawn(cmd, args, { detached: true, stdio: 'ignore' }).unref();
          console.log(chalk.gray('  Opening in default PDF viewer...'));
        } catch {}
      } else {
        const data = await res.json();
        console.log(chalk.green(`\n✓ Resume available at: ${data.resumeUrl || url}`));
      }
    } else {
      const data = await res.json().catch(() => ({}));
      console.log(chalk.red(`\n✗ Failed: ${data.error || 'Resume not available'} (HTTP ${res.status})`));
    }
  } catch (e) {
    console.log(chalk.red(`\n✗ Error: ${e.message}`));
  }
}

async function handleContact() {
  if (!authToken) {
    console.log(chalk.red('Authentication required. Login first: ssh <name> <phone>'));
    return;
  }
  const { ok, data } = await apiRequest('/contact');
  if (ok) {
    console.log(chalk.bold.cyan('\n📞 Contact Information'));
    console.log(`  ${chalk.yellow('Email:')}    ${data.email}`);
    console.log(`  ${chalk.yellow('Phone:')}    ${data.phone}`);
    console.log(`  ${chalk.yellow('GitHub:')}   ${data.github}`);
    console.log();
  } else {
    console.log(chalk.red('Failed to fetch contact info'));
  }
}

async function handleMessage(message) {
  if (!authToken) {
    console.log(chalk.red('Authentication required. Login first: ssh <name> <phone>'));
    return;
  }
  if (!message) {
    console.log(chalk.red('Usage: msg "your message here"'));
    return;
  }
  const { ok, data } = await apiRequest('/message', {
    method: 'POST',
    body: JSON.stringify({ content: message })
  });
  if (ok) {
    console.log(chalk.green('\n✓ Message sent successfully'));
  } else {
    console.log(chalk.red(`\n✗ Failed: ${data.error || 'Could not send message'}`));
  }
}

function handleClear() {
  console.clear();
  printBanner({ name: 'Rupesh Kushwaha', role: 'MERN Stack / Backend Developer', location: 'India' });
}

function handlePWD() {
  console.log(process.cwd());
}

function handleHostname() {
  console.log(os.hostname());
}

function handleDate() {
  console.log(new Date().toString());
}

async function handleUptime() {
  const { ok, data } = await apiRequest('/health');
  if (ok && data.uptime) {
    const sec = Math.floor(data.uptime);
    const d = Math.floor(sec / 86400);
    const h = Math.floor((sec % 86400) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    console.log(chalk.bold.cyan('\n⏱️  Server Uptime'));
    console.log(`  ${d}d ${h}h ${m}m ${s}s`);
    console.log();
  } else {
    console.log(chalk.red('Could not fetch uptime'));
  }
}

function handleHistory() {
  console.log(chalk.bold.cyan('\n📜 Command History'));
  commandHistory.forEach((cmd, i) => {
    console.log(`  ${chalk.gray(String(i + 1).padStart(3))}  ${cmd}`);
  });
  console.log();
}

async function handleLogout() {
  if (authToken) {
    await apiRequest('/auth/logout', { method: 'POST' }).catch(() => {});
    clearToken();
    console.log(chalk.cyan('\n✓ Logged out successfully'));
  }
  console.log(chalk.cyan('\nThanks for visiting! Goodbye.\n'));
  process.exit(0);
}

// --- Existing display functions ---
function showAbout(profile) {
  console.log(chalk.bold.cyan('\n📋 About Me\n'));
  console.log(`${chalk.bold('Name:')} ${profile.name}`);
  console.log(`${chalk.bold('Role:')} ${profile.role}`);
  console.log(`${chalk.bold('Location:')} ${profile.location}`);
  console.log(`\n${profile.about}`);
  console.log(chalk.gray(`\nInterests: ${profile.interests.join(', ')}\n`));
}

function showSkills(profile) {
  console.log(chalk.bold.cyan('\n🛠️  Tech Stack\n'));
  profile.skills.forEach(skill => {
    console.log(`  ${chalk.yellow(skill.category.padEnd(12))} ${skill.items.join(', ')}`);
  });
  console.log();
}

function showExperience(profile) {
  console.log(chalk.bold.cyan('\n💼 Work Experience\n'));
  profile.experience.forEach((exp, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${exp.title}`)}`);
    console.log(`     ${chalk.cyan(exp.company)}  ${chalk.gray(exp.period)}`);
    exp.points.forEach(point => {
      console.log(`     ${chalk.gray('•')} ${point}`);
    });
  });
  console.log();
}

function showProjects(profile) {
  console.log(chalk.bold.cyan('\n🚀 Projects\n'));
  profile.projects.forEach((proj, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${proj.name}`)}`);
    console.log(`     ${chalk.gray(`[${proj.stack}]`)}`);
    console.log(`     ${proj.desc}`);
  });
  console.log();
}

function showEducation(profile) {
  console.log(chalk.bold.cyan('\n🎓 Education\n'));
  profile.education.forEach((edu, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${edu.degree}`)}`);
    console.log(`     ${edu.school}  ${chalk.gray(edu.period)}`);
  });
  console.log();
}

function showWorkshops(profile) {
  console.log(chalk.bold.cyan('\n🎤 Workshops & Talks\n'));
  profile.workshops.forEach((ws, i) => {
    console.log(`\n  ${chalk.bold.white(`${i + 1}. ${ws.title}`)}`);
    console.log(`     ${ws.place}  ${chalk.gray(ws.period)}`);
    console.log(`     ${ws.desc}`);
  });
  console.log();
}

function showContact(profile) {
  console.log(chalk.bold.cyan('\n📞 Contact\n'));
  console.log(`  ${chalk.yellow('Email:')}    ${profile.contact.email}`);
  console.log(`  ${chalk.yellow('Phone:')}    ${profile.contact.phone}`);
  console.log(`  ${chalk.yellow('GitHub:')}   ${profile.contact.github}`);
  console.log();
}

function showInterests(profile) {
  console.log(chalk.bold.cyan('\n❤️  Interests\n'));
  profile.interests.forEach(interest => {
    console.log(`  ${chalk.gray('•')} ${interest}`);
  });
  console.log();
}

export { runPortfolio };