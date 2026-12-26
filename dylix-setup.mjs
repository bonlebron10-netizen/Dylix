/* Prepares the iPhone side of Dylix: landscape, no status bar, DLX launch screen and icon.
   Run it from the Dylix folder:   node dylix-setup.mjs
   It copies every file to the folder dylix-backup before it changes it. Running it twice is safe. */
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const done = [];
const skipped = [];
const backup = (file) => {
  const to = join('dylix-backup', file);
  if (existsSync(to)) return; // keep the first, original copy
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(file, to);
};
const change = (file, edit, what) => {
  if (!existsSync(file)) return skipped.push(`${what}: ${file} was not found`);
  const before = readFileSync(file, 'utf8');
  const after = edit(before);
  if (after === null) return skipped.push(`${what}: ${file} looks different than expected, so it was left alone`);
  if (after === before) return done.push(`${what} (already set)`);
  backup(file);
  writeFileSync(file, after);
  done.push(what);
};

if (!existsSync('package.json') || !existsSync('capacitor.config.ts')) {
  console.error('Run this from your Dylix folder, for example C:\\Users\\elyse\\Dylix');
  process.exit(1);
}

const setKey = (xml, key, value) => {
  const found = new RegExp(`(<key>${key}</key>\\s*)(<true/>|<false/>|<array>[\\s\\S]*?</array>|<string>[^<]*</string>)`);
  if (found.test(xml)) return xml.replace(found, (_, start) => start + value);
  const end = xml.lastIndexOf('</dict>');
  return end < 0 ? xml : `${xml.slice(0, end)}\t<key>${key}</key>\n\t${value}\n${xml.slice(end)}`;
};
const landscape = '<array>\n\t\t<string>UIInterfaceOrientationLandscapeRight</string>\n\t\t<string>UIInterfaceOrientationLandscapeLeft</string>\n\t</array>';
change('ios/App/App/Info.plist', (xml) => {
  if (!xml.includes('</dict>')) return null;
  xml = setKey(xml, 'UISupportedInterfaceOrientations', landscape);
  xml = setKey(xml, 'UISupportedInterfaceOrientations~ipad', landscape);
  xml = setKey(xml, 'UIStatusBarHidden', '<true/>');
  return setKey(xml, 'UIRequiresFullScreen', '<true/>');
}, 'Landscape and hidden status bar');

change('ios/App/App/Base.lproj/LaunchScreen.storyboard', (xml) => {
  const black = '<color key="backgroundColor" red="0.0" green="0.0" blue="0.0" alpha="1" colorSpace="custom" customColorSpace="sRGB"/>';
  const found = /<color key="backgroundColor"[^>]*\/>/g;
  return found.test(xml) ? xml.replace(found, black) : null;
}, 'Black launch screen');

change('capacitor.config.ts', (code) => {
  code = code.replace(/,?([ \t]*\r?\n)[ \t]*bundledWebRuntime\s*:\s*(true|false)\s*,?/, ',$1').replace(/,(\s*\r?\n)\s*\r?\n(\s*\})/, '$1$2');
  if (/backgroundColor/.test(code)) return code;
  return /webDir\s*:\s*['"][^'"]+['"]/.test(code) ? code.replace(/(webDir\s*:\s*['"][^'"]+['"])/, "$1,\n  backgroundColor: '#000000'") .replace(/(backgroundColor: '#000000'),\s*,/, '$1,') : null;
}, 'Capacitor settings');

const art = 'dylix-ios-art';
const put = (from, folder, match, what) => {
  if (!existsSync(folder) || !existsSync(join(art, from))) return skipped.push(`${what}: ${folder} was not found`);
  const files = readdirSync(folder).filter((f) => match.test(f));
  for (const f of files) { backup(join(folder, f)); copyFileSync(join(art, from), join(folder, f)); }
  if (files.length) done.push(`${what} (${files.length} files)`); else skipped.push(`${what}: no pictures in ${folder}`);
};
put('splash.png', 'ios/App/App/Assets.xcassets/Splash.imageset', /\.png$/i, 'Launch screen picture');
put('icon.png', 'ios/App/App/Assets.xcassets/AppIcon.appiconset', /^AppIcon-512@2x\.png$/i, 'App icon');

console.log('\nDone:');
for (const d of done) console.log('  +', d);
if (skipped.length) { console.log('\nNot changed:'); for (const s of skipped) console.log('  -', s); }
console.log('\nNext:  npm.cmd run build    and then    npx.cmd cap sync ios');
