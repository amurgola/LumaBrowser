const fs = require('fs');
const path = require('path');
const JetBrainsIdeFinder = require('../ide/JetBrainsIdeFinder');
const JavaHomeFinder = require('../ide/JavaHomeFinder');
const GradleWrapper = require('../ide/GradleWrapper');
const AndroidVersionCode = require('./AndroidVersionCode');

class AndroidAppBuilder {
  static KEYSTORE_ENV = 'LUMA_ANDROID_KEYSTORE';
  static NO_JAVA = 'no JDK found (set JAVA_HOME to a JDK 17 or newer, or install a JetBrains IDE whose runtime can be used)';
  static NOT_SIGNED = `--require-signed: ${AndroidAppBuilder.KEYSTORE_ENV} names no keystore, so the APK would be unsigned`;
  static APPS = [{ module: 'app', nameSuffix: '' }, { module: 'wear', nameSuffix: '-wear' }];

  constructor(root, { env = process.env, platform = process.platform, log, error, gradle = GradleWrapper.run } = {}) {
    this._root = root;
    this._env = env;
    this._platform = platform;
    this._log = log || ((m) => process.stdout.write(`[android] ${m}\n`));
    this._error = error || ((m) => console.error(`[android] ${m}`));
    this._gradle = gradle;
    this._projectDir = path.join(root, 'mobile', 'android');
    this._distDir = path.join(root, 'dist');
  }

  execute(args) {
    const flags = new Set(args);
    if (!this._readVersion()) return 1;
    this._signed = Boolean(this._env[AndroidAppBuilder.KEYSTORE_ENV]);
    if (!this._signed && flags.has('--require-signed')) { this._error(AndroidAppBuilder.NOT_SIGNED); return 1; }
    const java = this._findJava();
    if (!java) { this._error(AndroidAppBuilder.NO_JAVA); return 1; }
    this._log(`java: ${java.home} (${java.source})`);
    if (!this._gradleBuild(java)) return 1;
    return this._collect();
  }

  _readVersion() {
    this._version = JSON.parse(fs.readFileSync(path.join(this._root, 'package.json'), 'utf8')).version;
    try {
      this._versionCode = AndroidVersionCode.of(this._version);
      return true;
    } catch (err) {
      this._error(err.message);
      return false;
    }
  }

  _findJava() {
    const ides = JetBrainsIdeFinder.installed({ platform: this._platform, env: this._env });
    return JavaHomeFinder.find(ides, { platform: this._platform, env: this._env });
  }

  _gradleBuild(java) {
    const env = { ...this._env, JAVA_HOME: java.home };
    const args = ['testDebugUnitTest', 'assembleRelease', `-PlumaVersionName=${this._version}`,
      `-PlumaVersionCode=${this._versionCode}`, '--no-daemon', '--console=plain', '-q'];
    this._log(`gradlew ${args.join(' ')} (${this._signed ? 'signed' : 'unsigned'})`);
    const result = this._gradle(this._projectDir, args, { env, platform: this._platform });
    if (result.error) this._error(`failed to start gradlew: ${result.error.message}`);
    if (result.status === 0) return true;
    this._error(`gradle build failed (exit ${result.status})`);
    return false;
  }

  _collect() {
    const suffix = this._signed ? '' : '-unsigned';
    const builds = AndroidAppBuilder.APPS.map(({ module, nameSuffix }) => ({
      built: path.join(this._projectDir, module, 'build', 'outputs', 'apk', 'release', `${module}-release${suffix}.apk`),
      apk: path.join(this._distDir, `LumaBrowser-${this._version}${nameSuffix}${suffix}.apk`),
    }));
    const missing = builds.find(({ built }) => !fs.existsSync(built));
    if (missing) { this._error(`no APK produced at ${path.relative(this._root, missing.built)}`); return 1; }
    fs.mkdirSync(this._distDir, { recursive: true });
    for (const { built, apk } of builds) {
      fs.copyFileSync(built, apk);
      this._log(`built ${path.relative(this._root, apk)} (v${this._version}, versionCode ${this._versionCode}, ${this._signed ? 'signed' : 'unsigned'})`);
    }
    return 0;
  }
}

module.exports = AndroidAppBuilder;
