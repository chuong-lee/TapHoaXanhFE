#!/usr/bin/env node

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧹 Clearing Next.js cache and rebuilding...\n');

try {
  // Remove .next directory
  const nextDir = path.join(process.cwd(), '.next');
  if (fs.existsSync(nextDir)) {
    console.log('📁 Removing .next directory...');
    fs.rmSync(nextDir, { recursive: true, force: true });
    console.log('✅ .next directory removed');
  }

  // Remove node_modules/.cache if it exists
  const cacheDir = path.join(process.cwd(), 'node_modules', '.cache');
  if (fs.existsSync(cacheDir)) {
    console.log('📁 Removing node_modules/.cache...');
    fs.rmSync(cacheDir, { recursive: true, force: true });
    console.log('✅ Cache directory removed');
  }

  // Clear npm cache
  console.log('🗑️  Clearing npm cache...');
  execSync('npm cache clean --force', { stdio: 'inherit' });
  console.log('✅ NPM cache cleared');

  // Reinstall dependencies
  console.log('📦 Reinstalling dependencies...');
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies reinstalled');

  // Build the project
  console.log('🔨 Building project...');
  execSync('npm run build', { stdio: 'inherit' });
  console.log('✅ Build completed successfully');

  console.log('\n🎉 Cache cleared and project rebuilt successfully!');
  console.log('💡 You can now run "npm run dev" to start the development server.');

} catch (error) {
  console.error('❌ Error during cache clearing:', error.message);
  process.exit(1);
}
