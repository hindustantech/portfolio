const $ = (id) => document.getElementById(id), out = $('o'), inp = $('in'), box = $('t');
const esc = (s) => String(s).replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
const print = (h = '') => { out.insertAdjacentHTML('beforeend', h + '\n'); box.scrollTop = box.scrollHeight; };

let token = null, exp = 0, hist = [], hi = 0, profile = null;
let cwd = '~', hostname = 'portfolio', username = 'guest';

const left = () => Math.max(0, Math.floor(exp - Date.now() / 1000));
const prompt = () => {
  const lock = (token && left() > 0) ? '🔓' : '🔒';
  $('ps').textContent = `${lock} ${username}@${hostname}:${cwd}$ `;
};
setInterval(prompt, 1000);

async function api(method, path, body, headers = {}) {
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await fetch(path, { method, headers: { 'Content-Type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined });
  const data = await r.json().catch(() => ({}));
  if (r.status === 401) { token = null; username = 'guest'; prompt(); }
  return { ok: r.ok, status: r.status, data };
}

async function download(path, filename) {
  if (!token) return print('<span class="e">Authentication required. Use: ssh "Name" phone</span>');
  const r = await fetch(path, { headers: { Authorization: 'Bearer ' + token } });
  if (r.status === 401) { token = null; username = 'guest'; prompt(); return print('<span class="e">Session expired. Login again.</span>'); }
  if (!r.ok) return print(`<span class="e">[${r.status}] Download failed</span>`);
  const blob = await r.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  print(`<span class="o">Downloading ${filename} ...</span>`);
}

const fail = (r) => print(`<span class="e">[${r.status}] ${esc(r.data.error || 'Request failed')}</span>`);

async function getProfile() {
  if (!profile) {
    const r = await api('GET', '/api/profile');
    if (!r.ok) { fail(r); return null; }
    profile = r.data;
  }
  return profile;
}

const C = {
  help: ['show available commands', () => {
    print('<span class="a">Available Commands</span>');
    Object.entries(C).forEach(([k, v], i) => print(` <span class="d">${String(i + 1).padStart(2)}.</span> <span class="o">${k.padEnd(14)}</span> <span class="d">${v[2] || ''}</span> ${v[0]}`));
    print('\n<span class="d">Tab = autocomplete · ↑/↓ = history · Ctrl+L = clear</span>');
  }],

  // --- Auth ---
  ssh: ['login/register via SSH (name + phone)', async (a) => {
    if (a.length < 2) return print('<span class="w">Usage:</span> ssh "Your Name" +91xxxxxxxxxx');
    const r = await api('POST', '/api/auth/login', { name: a[0], phone: a[1] });
    if (!r.ok) return fail(r);
    token = r.data.access_token;
    exp = Date.now() / 1000 + r.data.expires_in;
    username = a[0].toLowerCase().replace(/\s+/g, '-');
    prompt();
    print(`<span class="o">${r.data.isNew ? '201 Registered' : '200 OK'}</span> — Session established. Expires in <span class="w">15:00</span>.`);
    print(`<span class="a">Phone:</span> ${esc(r.data.phone)}  <span class="a">Email:</span> ${esc(r.data.email || 'not set')}`);
  }, '<name> <phone>'],

  whoami: ['show current user', () => {
    if (token && left() > 0) {
      print(`<span class="a">${username}</span>@${hostname}  <span class="d">(authenticated)</span>`);
    } else {
      print(`<span class="a">${username}</span>@${hostname}  <span class="w">(guest)</span>`);
    }
  }],

  session: ['show session status', () => {
    if (token && left() > 0) {
      print(`<span class="o">Authenticated</span> — expires in ${Math.floor(left() / 60)}m ${left() % 60}s`);
    } else {
      print('<span class="w">No active session.</span> Use: ssh "Name" phone');
    }
  }],

  exit: ['logout and exit', () => {
    token = null; username = 'guest'; prompt(); print('<span class="o">Connection closed.</span>');
  }],

  // --- Portfolio (public) ---
  ls: ['list portfolio sections', async () => {
    const p = await getProfile(); if (!p) return;
    print('<span class="a">Portfolio Sections</span>');
    print('  <span class="o">about</span>      — whoami (detailed)');
    print('  <span class="o">skills</span>      — tech stack');
    print('  <span class="o">projects</span>    — things I built');
    print('  <span class="o">experience</span>  — work history');
    print('  <span class="o">education</span>   — education');
    print('  <span class="o">workshops</span>   — talks & seminars');
    print('  <span class="o">resume</span>      — download PDF');
  }],

  about: ['detailed profile', async () => {
    const p = await getProfile(); if (!p) return;
    print(`<span class="a">${esc(p.name)}</span> — ${esc(p.role)} <span class="d">(${esc(p.location)})</span>`);
    print(esc(p.about));
    print(`<span class="d">Interests: ${esc(p.interests.join(', '))}</span>`);
  }],

  skills: ['tech stack', async () => {
    const p = await getProfile(); if (!p) return;
    print(p.skills.map((s) => `<span class="a">${esc(s.category).padEnd(10)}</span> ${esc(s.items.join(' · '))}`).join('\n'));
  }],

  projects: ['projects list', async () => {
    const p = await getProfile(); if (!p) return;
    print(p.projects.map((x) => `<span class="a">${esc(x.name)}</span> <span class="d">[${esc(x.stack)}]</span>\n  ${esc(x.desc)}`).join('\n'));
  }],

  experience: ['work experience', async () => {
    const p = await getProfile(); if (!p) return;
    print(p.experience.map((x) => `<span class="a">${esc(x.title)}</span> @ ${esc(x.company)} <span class="d">${esc(x.period)}</span>\n${x.points.map((t) => '  - ' + esc(t)).join('\n')}`).join('\n\n'));
  }],

  education: ['education history', async () => {
    const p = await getProfile(); if (!p) return;
    print(p.education.map((x) => `<span class="a">${esc(x.degree)}</span>, ${esc(x.school)} <span class="d">${esc(x.period)}</span>`).join('\n'));
  }],

  workshops: ['workshops & talks', async () => {
    const p = await getProfile(); if (!p) return;
    print(p.workshops.map((x) => `<span class="a">${esc(x.title)}</span> <span class="d">${esc(x.period)}</span>\n  ${esc(x.place)}\n  ${esc(x.desc)}`).join('\n'));
  }],

  resume: ['download resume (PDF, auth required)', () => download('/api/resume', 'Resume.pdf')],

  // --- Auth required ---
  contact: ['show contact info (auth required)', async () => {
    const r = await api('GET', '/api/contact'); if (!r.ok) return fail(r);
    print(`<span class="a">Phone:</span> ${esc(r.data.phone)}`);
    print(`<span class="a">Email:</span> ${esc(r.data.email)}`);
  }],

  msg: ['send message (auth required)', async (a) => {
    if (!a[0]) return print('<span class="w">Usage:</span> msg "Your message here"');
    const r = await api('POST', '/api/message', { text: a.join(' ') });
    r.ok ? print(`<span class="o">201 Sent</span> — message id ${r.data.id}`) : fail(r);
  }, '"message"'],

  // --- System ---
  clear: ['clear screen', () => { out.innerHTML = ''; }],
  pwd: ['print working directory', () => print(cwd)],
  hostname: ['show hostname', () => print(hostname)],
  date: ['show current date/time', () => print(new Date().toString())],
  uptime: ['show server uptime', () => print(`Session: ${token && left() > 0 ? left() + 's remaining' : 'not logged in'}`)],
  history: ['show command history', () => hist.forEach((h, i) => print(` <span class="d">${String(i + 1).padStart(3)}</span>  ${esc(h)}`))],
};

const parse = (s) => (s.match(/"[^"]*"|\S+/g) || []).map((x) => x.replace(/^"|"$/g, ''));

async function run(line) {
  print(`<span class="ps">${$('ps').textContent}</span> ${esc(line)}`);
  const [cmd, ...args] = parse(line);
  if (!cmd) return;
  hist.push(line); hi = hist.length;
  const c = C[cmd.toLowerCase()];
  if (!c) return print(`<span class="e">command not found:</span> ${esc(cmd)} — type <span class="o">help</span>`);
  try { await c[1](args); } catch (e) { print('<span class="e">Network error</span>'); }
  print();
}

inp.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') { const v = inp.value; inp.value = ''; run(v); }
  else if (e.key === 'ArrowUp') { if (hi > 0) inp.value = hist[--hi]; e.preventDefault(); }
  else if (e.key === 'ArrowDown') { inp.value = hist[++hi] || ''; }
  else if (e.key === 'Tab') { e.preventDefault(); const m = Object.keys(C).filter((k) => k.startsWith(inp.value)); if (m.length === 1) inp.value = m[0]; }
  else if (e.key === 'l' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); out.innerHTML = ''; }
});

document.addEventListener('click', () => { if (!getSelection().toString()) inp.focus(); });

prompt();
print('<span class="a">Backend Developer Portfolio</span> <span class="d">v1.0 — Node · MongoDB · JWT</span>');
print('<span class="d">Type <span class="o">help</span> for commands · <span class="o">ssh "Name" +91xxxxxxxxxx</span> to login</span>\n');
C.help[1]();
print();