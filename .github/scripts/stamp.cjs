const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const file = process.argv[2];
const repo = process.env.GITHUB_REPOSITORY || 'vzeddie/card-rewards-game';
const version = process.env.VERSION || 'dev';
const sha = process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
if (!/^[\w.-]+\/[\w.-]+$/.test(repo) || !/^[a-f0-9]{40}$/.test(sha) ||
    !/^(dev|v\d+\.\d+(\.\d+)?)$/.test(version)) {
  throw Error('Invalid build metadata');
}

const base = 'https://github.com/' + repo;
function link(path, label) {
  return `<a href="${base}${path}" target="_blank" rel="noopener">${label}</a>`;
}
const release = version === 'dev' ? version : link('/releases/tag/' + version, version);
const html = fs.readFileSync(file, 'utf8');
const marker = '<span id="build-version">dev</span>';
if (!html.includes(marker)) throw Error('Expected an unstamped game');
fs.writeFileSync(file, html
  .replaceAll('vzeddie/card-rewards-game', repo)
  .replace(marker, release + ' · ' + link('/commit/' + sha, sha.slice(0, 7)))
  .replaceAll('Pre-alpha 0.8', version));
