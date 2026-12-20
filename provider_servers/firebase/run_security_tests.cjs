const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const {spawnSync} = require('node:child_process');

const allowedEnvironment = new Set([
  'PATH', 'PATHEXT', 'SYSTEMROOT', 'WINDIR', 'SYSTEMDRIVE', 'COMSPEC',
  'TEMP', 'TMP', 'HOME', 'USERPROFILE', 'LOCALAPPDATA', 'APPDATA',
  'PROGRAMDATA', 'PROGRAMFILES', 'PROGRAMFILES(X86)', 'PROGRAMW6432',
  'COMMONPROGRAMFILES', 'COMMONPROGRAMFILES(X86)', 'COMMONPROGRAMW6432',
  'JAVA_HOME', 'NUMBER_OF_PROCESSORS', 'LANG', 'LC_ALL',
]);

function emulatorEnvironment(source, configDirectory) {
  const result = {};
  for (const [name, value] of Object.entries(source)) {
    if (allowedEnvironment.has(name.toUpperCase()) && typeof value === 'string') {
      result[name] = value;
    }
  }
  return {
    ...result,
    CI: 'true',
    NO_COLOR: '1',
    NO_UPDATE_NOTIFIER: '1',
    FIREBASE_CLI_DISABLE_USAGE_REPORTING: 'true',
    XDG_CONFIG_HOME: configDirectory,
  };
}

function run(args = process.argv.slice(2)) {
  if (args.length !== 2 || args[0] !== '--cli-path') {
    throw new Error('Usage: node run_security_tests.cjs --cli-path <firebase-tools/lib/bin/firebase.js>');
  }
  if (Number(process.versions.node.split('.')[0]) !== 22) {
    throw new Error('Use Node.js 22, matching the Firebase provider runtime.');
  }
  const cli = path.resolve(args[1]);
  const pkg = JSON.parse(fs.readFileSync(path.resolve(path.dirname(cli), '../../package.json'), 'utf8'));
  if (pkg.name !== 'firebase-tools' || pkg.version !== '15.34.1' || !fs.existsSync(cli)) {
    throw new Error('This test launcher requires firebase-tools 15.34.1.');
  }
  const configDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'six-sigma-firebase-qc-'));
  try {
    // The CLI can log its entire child environment. Never pass shell credentials
    // or DEBUG through, even when the target is only a local emulator.
    const child = spawnSync(process.execPath, [cli,
      'emulators:exec', '--config', 'firebase.emulator.json',
      '--project', 'demo-six-sigma-team-qc', '--only', 'auth,firestore',
      'node functions/test/team_security_emulator.cjs',
    ], {
      cwd: __dirname,
      env: emulatorEnvironment(process.env, configDirectory),
      stdio: 'inherit',
      windowsHide: true,
    });
    if (child.error) throw child.error;
    return child.status ?? 1;
  } finally {
    // This directory is created by mkdtemp above, never supplied by the caller.
    const resolved = path.resolve(configDirectory);
    if (path.dirname(resolved) !== path.resolve(os.tmpdir()) ||
        !path.basename(resolved).startsWith('six-sigma-firebase-qc-')) {
      throw new Error('Refusing cleanup outside the generated test configuration directory.');
    }
    fs.rmSync(resolved, {recursive: true, force: true});
  }
}

module.exports = {emulatorEnvironment, run};
if (require.main === module) {
  try {
    process.exitCode = run();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
