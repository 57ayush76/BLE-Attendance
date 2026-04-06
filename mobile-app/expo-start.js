#!/usr/bin/env node
/**
 * Quick Expo Start Script
 * Download Expo Go app on your phone, scan the QR code to test the app
 */
const { spawn } = require('child_process');

console.log('\n🚀 Starting Attend App with Metro Bundler\n');
console.log('📱 To test on your phone:');
console.log('   1. Download "Expo Go" app from App Store or Play Store');
console.log('   2. Scan the QR code shown below');
console.log('   3. App will load instantly\n');

const metro = spawn('npx', ['react-native', 'start', '--reset-cache'], {
  stdio: 'inherit',
  shell: true
});

metro.on('error', (err) => {
  console.error('Failed to start Metro:', err);
  process.exit(1);
});

process.on('SIGINT', () => {
  console.log('\n\nStopping app...');
  metro.kill();
  process.exit(0);
});
