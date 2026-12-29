const path = require('path');
const { spawnSync } = require('child_process');

class GradleWrapper {
  static run(projectDir, args, { env = process.env, platform = process.platform, spawn = spawnSync } = {}) {
    const options = { cwd: projectDir, env, stdio: 'inherit' };
    if (platform === 'win32') return spawn(path.join(projectDir, 'gradlew.bat'), args, { ...options, shell: true });
    return spawn('sh', [path.join(projectDir, 'gradlew'), ...args], options);
  }
}

module.exports = GradleWrapper;
