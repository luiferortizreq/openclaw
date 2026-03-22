#!/usr/bin/env node

const path = require('path');
const fs = require('fs');

// Add src to node path
process.env.NODE_PATH = path.join(__dirname, '..', 'src');
require('module').Module._initPaths();

const { version } = require('../package.json');

const commands = {
  start: require('../src/commands/start'),
  version: () => {
    console.log(`openclaw v${version}`);
    process.exit(0);
  },
  help: () => {
    console.log(`
openclaw - Claude AI capabilities through WhatsApp

Usage:
  openclaw [command]

Commands:
  start       Start the WhatsApp agent
  version     Show version
  help        Show this help message

Examples:
  openclaw start       # Start the agent and scan QR code
`);
    process.exit(0);
  }
};

const command = process.argv[2] || 'help';

if (commands[command]) {
  if (typeof commands[command] === 'function') {
    commands[command]();
  }
} else {
  console.error(`Unknown command: ${command}`);
  commands.help();
}
