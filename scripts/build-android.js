#!/usr/bin/env node

const path = require('path');
const AndroidAppBuilder = require('../tools/mobile/AndroidAppBuilder');

process.exit(new AndroidAppBuilder(path.resolve(__dirname, '..')).execute(process.argv.slice(2)));
