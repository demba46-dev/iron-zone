import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { execSync } from 'child_process';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const STAGE = path.join(ROOT, '.package-stage');
const OUT_DIR = path.join(DIST, 'downloads');

function rm(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function mkdir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyWebDist(destDir) {
  mkdir(destDir);
  for (const entry of fs.readdirSync(DIST)) {
    if (entry === 'downloads') continue;
    fs.cpSync(path.join(DIST, entry), path.join(destDir, entry), { recursive: true });
  }
}

function sha256AndSize(filePath) {
  const buf = fs.readFileSync(filePath);
  const hash = crypto.createHash('sha256').update(buf).digest('hex');
  return { size: buf.length, sha256: hash };
}

function zipFolder(folderPath, outZip) {
  rm(outZip);
  const parent = path.dirname(folderPath);
  const name = path.basename(folderPath);
  execSync(`zip -r -q "${outZip}" "${name}"`, { cwd: parent });
}

if (!fs.existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

rm(STAGE);
mkdir(STAGE);
mkdir(OUT_DIR);

// 1. Offline Web Package
const webStage = path.join(STAGE, 'iron-zone-offline-web');
copyWebDist(webStage);
fs.writeFileSync(
  path.join(webStage, 'Start-Game.bat'),
  `@echo off\r\necho Starting IRON ZONE local server...\r\nwhere python >nul 2>nul\r\nif %ERRORLEVEL%==0 (\r\n  start "" "http://localhost:8080/play.html"\r\n  python -m http.server 8080\r\n) else (\r\n  echo Please install Python 3 or open with VS Code Live Server.\r\n  pause\r\n)\r\n`
);
fs.writeFileSync(
  path.join(webStage, 'start-game.sh'),
  `#!/usr/bin/env bash\ncd "$(dirname "$0")"\necho "Starting IRON ZONE on http://localhost:8080/play.html"\n(sleep 1 && (xdg-open http://localhost:8080/play.html 2>/dev/null || open http://localhost:8080/play.html 2>/dev/null || true)) &\nif command -v python3 >/dev/null 2>&1; then\n  python3 -m http.server 8080\nelif command -v npx >/dev/null 2>&1; then\n  npx --yes serve -l 8080 .\nelse\n  echo "Install python3 or Node.js to run the local server."\nfi\n`,
  { mode: 0o755 }
);
fs.writeFileSync(
  path.join(webStage, 'README.md'),
  `# IRON ZONE — Offline Web Package (v1.2.0)\n\n## تشغيل اللعبة محلياً / How to Play Offline\n- **Windows:** اضغط مرتين على \`Start-Game.bat\`\n- **macOS / Linux:** شغّل \`chmod +x start-game.sh && ./start-game.sh\`\n- ثم افتح: \`http://localhost:8080/play.html\` (أو \`index.html\` للموقع الرسمي)\n\n## النشر أونلاين / Deploy Online\nارفع محتويات هذا المجلد إلى **Cloudflare Pages** أو **Vercel** أو **Netlify** أو **GitHub Pages**.\n`
);
const webZip = path.join(OUT_DIR, 'iron-zone-offline-web.zip');
zipFolder(webStage, webZip);

// 2. Desktop Electron Starter Package
const deskStage = path.join(STAGE, 'iron-zone-desktop');
copyWebDist(path.join(deskStage, 'www'));
fs.writeFileSync(
  path.join(deskStage, 'package.json'),
  JSON.stringify(
    {
      name: 'iron-zone-desktop',
      version: '1.2.0',
      description: 'IRON ZONE — 3D Tactical Battle Royale Desktop App',
      main: 'main.js',
      scripts: {
        start: 'electron .',
        'build:win': 'electron-builder --win',
        'build:linux': 'electron-builder --linux',
        'build:mac': 'electron-builder --mac',
      },
      devDependencies: {
        electron: '^35.0.0',
        'electron-builder': '^25.1.8',
      },
      build: {
        appId: 'com.ironzone.battleroyale',
        productName: 'IRON ZONE',
        files: ['main.js', 'www/**/*'],
        win: { target: 'nsis', icon: 'www/assets/icon-512.png' },
        linux: { target: 'AppImage', icon: 'www/assets/icon-512.png' },
        mac: { target: 'dmg', icon: 'www/assets/icon-512.png' },
      },
    },
    null,
    2
  )
);
fs.writeFileSync(
  path.join(deskStage, 'main.js'),
  `const { app, BrowserWindow } = require('electron');\nconst path = require('path');\n\nfunction createWindow() {\n  const win = new BrowserWindow({\n    width: 1280,\n    height: 760,\n    fullscreenable: true,\n    autoHideMenuBar: true,\n    backgroundColor: '#0c0e0c',\n    icon: path.join(__dirname, 'www/assets/icon-512.png'),\n    webPreferences: {\n      contextIsolation: true,\n      nodeIntegration: false,\n    },\n  });\n  win.loadFile(path.join(__dirname, 'www/play.html'));\n}\n\napp.whenReady().then(() => {\n  createWindow();\n  app.on('activate', () => {\n    if (BrowserWindow.getAllWindows().length === 0) createWindow();\n  });\n});\n\napp.on('window-all-closed', () => {\n  if (process.platform !== 'darwin') app.quit();\n});\n`
);
fs.writeFileSync(
  path.join(deskStage, 'README.md'),
  `# IRON ZONE — Desktop App (Electron)\n\n## تشغيل وتصدير نسخة Windows / Linux / macOS\n\`\`\`bash\nnpm install\nnpm start           # تشغيل مباشر\nnpm run build:win   # تصدير ملف تثبيت Windows (.exe)\nnpm run build:linux # تصدير AppImage للينكس\nnpm run build:mac   # تصدير DMG لماك\n\`\`\`\n`
);
const deskZip = path.join(OUT_DIR, 'iron-zone-desktop-package.zip');
zipFolder(deskStage, deskZip);

// 3. Mobile Capacitor Starter Package
const mobStage = path.join(STAGE, 'iron-zone-mobile');
copyWebDist(path.join(mobStage, 'www'));
fs.writeFileSync(
  path.join(mobStage, 'package.json'),
  JSON.stringify(
    {
      name: 'iron-zone-mobile',
      version: '1.2.0',
      description: 'IRON ZONE — Android / iOS Capacitor Wrapper',
      scripts: {
        'cap:add:android': 'npx cap add android',
        'cap:add:ios': 'npx cap add ios',
        'cap:sync': 'npx cap sync',
        'cap:open:android': 'npx cap open android',
        'cap:open:ios': 'npx cap open ios',
      },
      dependencies: {
        '@capacitor/core': '^7.0.0',
        '@capacitor/android': '^7.0.0',
        '@capacitor/ios': '^7.0.0',
      },
      devDependencies: {
        '@capacitor/cli': '^7.0.0',
      },
    },
    null,
    2
  )
);
fs.writeFileSync(
  path.join(mobStage, 'capacitor.config.json'),
  JSON.stringify(
    {
      appId: 'com.ironzone.battleroyale',
      appName: 'IRON ZONE',
      webDir: 'www',
      server: {
        androidScheme: 'https',
        startPath: 'play.html',
      },
      backgroundColor: '#0c0e0c',
    },
    null,
    2
  )
);
fs.writeFileSync(
  path.join(mobStage, 'README.md'),
  `# IRON ZONE — Android / iOS Starter (Capacitor)\n\n## بناء تطبيق Android (.apk / .aab)\n\`\`\`bash\nnpm install\nnpx cap add android\nnpx cap sync\nnpx cap open android\n\`\`\`\nثم من Android Studio اختر **Build → Build Bundle(s) / APK(s) → Build APK(s)**.\n\n## بناء تطبيق iOS (macOS فقط)\n\`\`\`bash\nnpm install\nnpx cap add ios\nnpx cap sync\nnpx cap open ios\n\`\`\`\n`
);
const mobZip = path.join(OUT_DIR, 'iron-zone-mobile-starter.zip');
zipFolder(mobStage, mobZip);

// Write real release metadata with exact sizes & SHA-256 hashes
const info = {
  version: '1.2.0',
  generatedAt: new Date().toISOString(),
  offlineWeb: sha256AndSize(webZip),
  desktop: sha256AndSize(deskZip),
  mobile: sha256AndSize(mobZip),
};
fs.writeFileSync(path.join(OUT_DIR, 'release-info.json'), JSON.stringify(info, null, 2));

// Mirror into public/downloads so dev server also serves identical packages
const pubDl = path.join(ROOT, 'public', 'downloads');
mkdir(pubDl);
for (const f of fs.readdirSync(OUT_DIR)) {
  fs.copyFileSync(path.join(OUT_DIR, f), path.join(pubDl, f));
}

rm(STAGE);
console.log('Release packages built successfully:', info);
