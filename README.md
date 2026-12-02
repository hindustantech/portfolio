# portfolio-rupesh

Interactive terminal portfolio — run `npx portfolio-rupesh` to explore.

## Quick Start

```bash
npx portfolio-rupesh
```

Or install globally:

```bash
npm i -g portfolio-rupesh
portfolio-rupesh
```

## Commands

| Command | Description |
|---------|-------------|
| `about` | Show detailed profile |
| `skills` | Show tech stack |
| `experience` | Show work experience |
| `projects` | Show projects |
| `education` | Show education |
| `workshops` | Show workshops & talks |
| `contact` | Show contact information (auth required) |
| `interests` | Show interests |
| `help` | Show available commands |
| `exit` / `quit` | Exit portfolio |

## Auth Commands (JWT, connects to API)

| Command | Description |
|---------|-------------|
| `ssh <name> <phone>` | Login/register (JWT auth) |
| `whoami` | Show current user |
| `session` | Show session status |
| `contact` | Show contact info (auth required) |
| `resume` | Auto-download & open resume PDF (auth required) |
| `msg "message"` | Send message (auth required) |
| `uptime` | Show server uptime |

All data is fetched from the deployed API at `https://portfolio-8e0i.onrender.com/api`. No local/offline mode.

## Override API URL (optional)

```bash
npx portfolio-rupesh --api=https://your-api.example.com/api
```

## Development

```bash
# Install dependencies
npm install

# Run backend server locally
npm start

# Run with auto-reload
npm run dev

# Run CLI locally
npm run cli
```

## Project Structure

```
portfolio-rupesh/
├── bin/
│   └── rupesh.js          # CLI entry point (API-only)
├── lib/
│   ├── portfolio.js       # Portfolio rendering & interaction logic
│   └── data-loader.js     # Throws error (local data removed)
├── scripts/
│   └── prepare-data.js    # Pre-publish validation (API mode)
├── package.json
└── README.md
```

## Publishing to npm

```bash
# 1. Update version
npm version patch  # or minor / major

# 2. Pre-publish validation (runs automatically via prepack)
npm run prepack

# 3. Publish (requires automation token or 2FA OTP)
npm publish --access public
```

## Requirements

- Node.js 18+

## License

MIT © Rupesh Kushwaha