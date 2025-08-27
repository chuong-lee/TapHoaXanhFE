const fs = require("fs");
const path = require("path");

console.log("🧹 Clearing cache...");

// Clear Next.js cache
const nextCachePath = path.join(__dirname, ".next");
if (fs.existsSync(nextCachePath)) {
  fs.rmSync(nextCachePath, { recursive: true, force: true });
  console.log("✅ Cleared .next cache");
}

// Clear node_modules cache
const nodeModulesPath = path.join(__dirname, "node_modules", ".cache");
if (fs.existsSync(nodeModulesPath)) {
  fs.rmSync(nodeModulesPath, { recursive: true, force: true });
  console.log("✅ Cleared node_modules cache");
}

// Clear TypeScript cache
const tsCachePath = path.join(__dirname, "tsconfig.tsbuildinfo");
if (fs.existsSync(tsCachePath)) {
  fs.unlinkSync(tsCachePath);
  console.log("✅ Cleared TypeScript cache");
}

console.log("🎉 Cache cleared successfully!");
console.log("💡 Please restart your development server.");
