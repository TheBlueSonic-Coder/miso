// Verify immutable releases and the current pair of offline builds.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read=name=>readFileSync(new URL('../'+name,import.meta.url));
const sha=file=>createHash('sha256').update(read(file)).digest('hex');
const lines=read('releases/SHA256SUMS').toString().trim().split(/\r?\n/);
for(const line of lines){
 const [hash,name]=line.split('  ');
 assert.match(hash,/^[0-9a-f]{64}$/);
 assert.equal(sha(name),hash,name);
}
const page=read('outputs/index.html').toString();
assert.equal(sha('outputs/index.html'),sha('outputs/Porto Miao.html'));
assert.doesNotMatch(page,/GAME_BUNDLE|NUNITO_DATA|FREDOKA_DATA|<script[^>]+src=/);
assert.match(page,/data:font\/woff2;base64/);
if(process.argv.includes('--nine-lives'))assert.equal(sha('outputs/index.html'),sha('releases/v4.0-nine-lives/Porto Miao.html'));
console.log(lines.length+' release files and both standalone builds verified.');
