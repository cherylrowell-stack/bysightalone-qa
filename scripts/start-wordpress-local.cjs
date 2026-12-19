const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { spawn } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const session = path.join(root, 'playwright', '.auth', 'wordpress-local-session');
const npm = process.env.npm_execpath;
if (!npm) throw new Error('Run npm run wp:local (requires Node and npm).');
fs.mkdirSync(path.dirname(session), { recursive: true, mode: 0o700 });
fs.mkdirSync(session, { mode: 0o700 }); // Refuse to overwrite another session.

const makePassword = () => randomBytes(24).toString('hex');
const accounts = { admin: { username: 'admin', password: makePassword() },
                   editor: { username: 'qa_editor', password: makePassword() },
                   subscriber: { username: 'qa_subscriber', password: makePassword() } };
const seed = fs.readFileSync(path.join(root, 'wordpress-local', 'seed.php'), 'utf8')
  .replace('__QA_ADMIN_PASSWORD__', accounts.admin.password)
  .replace('__QA_EDITOR_PASSWORD__', accounts.editor.password)
  .replace('__QA_SUBSCRIBER_PASSWORD__', accounts.subscriber.password);
const blueprint = {
  preferredVersions: { php: '8.3', wp: '6.9' },
  features: { networking: false },
  steps: [
    { step: 'defineWpConfigConsts', consts: {
      WP_ENVIRONMENT_TYPE: 'local', WP_HTTP_BLOCK_EXTERNAL: true,
      DISABLE_WP_CRON: true, AUTOMATIC_UPDATER_DISABLED: true,
      WP_AUTO_UPDATE_CORE: false, DISALLOW_FILE_EDIT: true,
    } },
    { step: 'runPHP', code: seed },
  ],
};
const blueprintPath = path.join(session, 'blueprint.json');
fs.writeFileSync(blueprintPath, JSON.stringify(blueprint), { mode: 0o600 });
fs.writeFileSync(path.join(session, 'accounts.json'), JSON.stringify(accounts, null, 2), { mode: 0o600 });
const preload = path.join(root, 'scripts', 'wordpress-loopback.cjs');
const opts = [process.env.NODE_OPTIONS, '--require=' + JSON.stringify(preload)].filter(Boolean).join(' ');
console.log('Starting disposable WordPress at http://127.0.0.1:8080');
console.log('Synthetic account file (keep private): playwright/.auth/wordpress-local-session/accounts.json');
const child = spawn(process.execPath, [npm, 'exec', '--yes', '--package=@wp-playground/cli@3.1.71', '--',
  'wp-playground-cli', 'server', '--port=8080', '--site-url=http://127.0.0.1:8080',
  '--wp=6.9', '--php=8.3', '--workers=2', '--login=false', '--blueprint=' + blueprintPath],
  { cwd: root, stdio: 'inherit', env: { ...process.env, NODE_OPTIONS: opts } });
let cleaned = false;
function cleanup() {
  if (cleaned) return;
  cleaned = true;
  fs.rmSync(session, { recursive: true, force: true });
}
child.on('error', err => { console.error(err.message); cleanup(); process.exitCode = 1; });
child.on('exit', code => { cleanup(); process.exitCode = code === 0 ? 0 : 1; });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
