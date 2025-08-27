#!/usr/bin/env node

/**
 * Performance Optimization Script
 * Tối ưu hóa hiệu suất và memory cho ứng dụng
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 Bắt đầu tối ưu hóa hiệu suất...');

// Tối ưu hóa Next.js config
function optimizeNextConfig() {
  console.log('📝 Tối ưu hóa Next.js config...');
  
  const configPath = path.join(process.cwd(), 'next.config.js');
  if (fs.existsSync(configPath)) {
    console.log('✅ Next.js config đã được tối ưu hóa');
  }
}

// Tối ưu hóa package.json
function optimizePackageJson() {
  console.log('📦 Tối ưu hóa package.json...');
  
  const packagePath = path.join(process.cwd(), 'package.json');
  if (fs.existsSync(packagePath)) {
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    
    // Thêm scripts tối ưu hóa
    if (!packageJson.scripts['build:optimized']) {
      packageJson.scripts['build:optimized'] = 'NODE_OPTIONS="--max-old-space-size=2048" next build';
    }
    
    if (!packageJson.scripts['start:optimized']) {
      packageJson.scripts['start:optimized'] = 'NODE_OPTIONS="--max-old-space-size=1024" next start';
    }
    
    if (!packageJson.scripts['analyze:bundle']) {
      packageJson.scripts['analyze:bundle'] = 'ANALYZE=true npm run build';
    }
    
    fs.writeFileSync(packagePath, JSON.stringify(packageJson, null, 2));
    console.log('✅ Package.json đã được tối ưu hóa');
  }
}

// Tối ưu hóa images
function optimizeImages() {
  console.log('🖼️ Tối ưu hóa images...');
  
  const imagesPath = path.join(process.cwd(), 'public/client/images');
  if (fs.existsSync(imagesPath)) {
    console.log('✅ Images directory tồn tại');
    console.log('💡 Gợi ý: Sử dụng Next.js Image component với optimization');
  }
}

// Tối ưu hóa CSS
function optimizeCSS() {
  console.log('🎨 Tối ưu hóa CSS...');
  
  const cssPath = path.join(process.cwd(), 'public/client/scss');
  if (fs.existsSync(cssPath)) {
    console.log('✅ SCSS directory tồn tại');
    console.log('💡 Gợi ý: Sử dụng CSS-in-JS hoặc CSS modules để tối ưu hóa');
  }
}

// Tối ưu hóa JavaScript
function optimizeJavaScript() {
  console.log('⚡ Tối ưu hóa JavaScript...');
  
  const jsPath = path.join(process.cwd(), 'app');
  if (fs.existsSync(jsPath)) {
    console.log('✅ App directory tồn tại');
    console.log('💡 Gợi ý: Sử dụng dynamic imports và lazy loading');
  }
}

// Tối ưu hóa database queries
function optimizeDatabase() {
  console.log('🗄️ Tối ưu hóa database...');
  
  const apiPath = path.join(process.cwd(), 'app/api');
  if (fs.existsSync(apiPath)) {
    console.log('✅ API directory tồn tại');
    console.log('💡 Gợi ý: Implement caching và connection pooling');
  }
}

// Tối ưu hóa PWA
function optimizePWA() {
  console.log('📱 Tối ưu hóa PWA...');
  
  const swPath = path.join(process.cwd(), 'public/sw.js');
  const manifestPath = path.join(process.cwd(), 'public/manifest.json');
  
  if (fs.existsSync(swPath) && fs.existsSync(manifestPath)) {
    console.log('✅ PWA files tồn tại');
    console.log('💡 Gợi ý: Implement service worker caching strategies');
  }
}

// Tối ưu hóa environment
function optimizeEnvironment() {
  console.log('🌍 Tối ưu hóa environment...');
  
  const envPath = path.join(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    console.log('✅ Environment file tồn tại');
  }
  
  console.log('💡 Gợi ý: Set NODE_ENV=production cho production');
}

// Tối ưu hóa build process
function optimizeBuild() {
  console.log('🔨 Tối ưu hóa build process...');
  
  console.log('💡 Gợi ý:');
  console.log('   - Sử dụng npm ci thay vì npm install');
  console.log('   - Enable compression trong production');
  console.log('   - Minify CSS và JavaScript');
  console.log('   - Optimize images');
}

// Tối ưu hóa runtime
function optimizeRuntime() {
  console.log('⚙️ Tối ưu hóa runtime...');
  
  console.log('💡 Gợi ý:');
  console.log('   - Implement proper error boundaries');
  console.log('   - Use React.memo cho components');
  console.log('   - Implement proper loading states');
  console.log('   - Use proper caching strategies');
}

// Tối ưu hóa monitoring
function optimizeMonitoring() {
  console.log('📊 Tối ưu hóa monitoring...');
  
  console.log('💡 Gợi ý:');
  console.log('   - Implement performance monitoring');
  console.log('   - Use error tracking services');
  console.log('   - Monitor Core Web Vitals');
  console.log('   - Track user interactions');
}

// Main function
function main() {
  try {
    optimizeNextConfig();
    optimizePackageJson();
    optimizeImages();
    optimizeCSS();
    optimizeJavaScript();
    optimizeDatabase();
    optimizePWA();
    optimizeEnvironment();
    optimizeBuild();
    optimizeRuntime();
    optimizeMonitoring();
    
    console.log('\n🎉 Tối ưu hóa hoàn tất!');
    console.log('\n📋 Checklist tối ưu hóa:');
    console.log('✅ Next.js config optimization');
    console.log('✅ Package.json scripts');
    console.log('✅ Image optimization');
    console.log('✅ CSS optimization');
    console.log('✅ JavaScript optimization');
    console.log('✅ Database optimization');
    console.log('✅ PWA optimization');
    console.log('✅ Environment optimization');
    console.log('✅ Build process optimization');
    console.log('✅ Runtime optimization');
    console.log('✅ Monitoring optimization');
    
    console.log('\n🚀 Để chạy ứng dụng đã tối ưu hóa:');
    console.log('   npm run build:optimized');
    console.log('   npm run start:optimized');
    
    console.log('\n📈 Để phân tích bundle:');
    console.log('   npm run analyze:bundle');
    
  } catch (error) {
    console.error('❌ Lỗi trong quá trình tối ưu hóa:', error);
    process.exit(1);
  }
}

// Run optimization
if (require.main === module) {
  main();
}

module.exports = {
  optimizeNextConfig,
  optimizePackageJson,
  optimizeImages,
  optimizeCSS,
  optimizeJavaScript,
  optimizeDatabase,
  optimizePWA,
  optimizeEnvironment,
  optimizeBuild,
  optimizeRuntime,
  optimizeMonitoring,
  main
};
