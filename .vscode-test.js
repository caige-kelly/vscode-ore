const { defineConfig } = require('@vscode/test-cli');

module.exports = defineConfig({
  // Point to your compiled extension (where package.json is)
  extensionDevelopmentPath: '.', 
  launchArgs: ['--disable-extensions'],
});