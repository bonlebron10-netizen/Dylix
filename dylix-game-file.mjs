/* Use this when your game file is ready to share.
     node dylix-game-file.mjs "C:\path\to\your-file" 0.1
     node dylix-game-file.mjs "C:\path\to\your-file" 0.1 https://your-site.com/your-file
   It writes public/dylix/game-file.json, so Dylix can check that players received the complete file. */
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, statSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';

const [file, version = '0.1', url = ''] = process.argv.slice(2);
if (!file || !existsSync(file)) {
  console.error('Tell me which file. Example:  node dylix-game-file.mjs "C:\\Games\\dylix.game" 0.1');
  process.exit(1);
}
if (url && !url.startsWith('https://')) {
  console.error('The download address must start with https://');
  process.exit(1);
}
const hash = createHash('sha256');
for await (const part of createReadStream(file)) hash.update(part);
const info = { available: true, name: basename(file), version, size: statSync(file).size, sha256: hash.digest('hex'), url };
writeFileSync('public/dylix/game-file.json', `${JSON.stringify(info, null, 2)}\n`);
console.log('Saved public/dylix/game-file.json');
console.log(info);
