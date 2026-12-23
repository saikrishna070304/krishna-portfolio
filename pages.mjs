import {readFile,writeFile,unlink} from 'node:fs/promises';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';

// Prepare the secondary GitHub Pages release without mutating the independent build.
const output=resolve('dist-pages');
const path=resolve(output,'index.html');
const html=await readFile(path,'utf8');
const origin=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
const base='https://saikrishna070304.github.io/krishna-portfolio/';
assert(origin && origin.startsWith('https://'));
const ready=html.replaceAll(origin,base);
assert(ready.includes('content="'+base+'evidence/krishna-card.jpg"'));
assert(ready.includes('href="'+base+'"'));
assert(!ready.includes('chatgpt.site') && !ready.includes('/digital-resume/portfolio/'));
assert(!/(?:src|href)="\/(?!\/)/.test(ready),'Use paths relative to the repository');
const data=JSON.parse(ready.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
assert(data.url===base);
await writeFile(path,ready);
await writeFile(resolve(output,'.nojekyll'),'');
// GitHub Pages does not process custom response headers.
await unlink(resolve(output,'_headers'));
console.log('GitHub Pages release prepared in dist-pages/ for '+base);
