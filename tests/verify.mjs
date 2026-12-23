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
const page=read('outputs/clay/index.html').toString();
assert.equal(sha('outputs/clay/index.html'),sha('outputs/clay/Porto Miao.html'));
assert.doesNotMatch(page,/CLAY_SKIN|GAME_BUNDLE|NUNITO_DATA|FREDOKA_DATA|<script[^>]+src=/);
assert.match(page,/data:font\/woff2;base64/);
assert.match(page,/Clay Edition · C12 · The Secret Courtyard/);
assert.match(page,/porto-miao-clay-workshop-1/);
assert.match(page,/openWorkshop/);
assert.match(page,/porto-miao-clay-focus-1/);
assert.match(page,/porto-miao-clay-animation-1/);
assert.match(page,/stopMotion/);
for(const label of ['Farina','Cortile dei Gatti','Il Forno','La Soffitta','Fig Stitch','Sun Stitch']){
 assert.ok(page.includes(label),label)
}
assert.ok(Buffer.byteLength(page)<1500000,'Keep the complete clay build under 1.5 MB.');
assert.doesNotMatch(page,/<(?:link|img|audio|iframe|video)\b[^>]*(?:href|src)=["']https?:/i);
assert.match(page,/porto-miao-clay-c5/);
console.log(lines.length+' release files and both standalone builds verified.');
