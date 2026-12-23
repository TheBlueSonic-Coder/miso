// Run the offline browser walks one at a time. Separate the reports by
// build hash so a later rerun cannot quietly mix captures from two games.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';

process.chdir(fileURLToPath(new URL('..',import.meta.url)));
const digest=()=>createHash('sha256').update(readFileSync('outputs/clay/Porto Miao.html')).digest('hex');
const game=digest(),root='work/qa-clay-c12/'+game.slice(0,10);
const checks=[];
function run(group,name,args='',file='cafe.mjs',capture=group==='port'){
 checks.push({group,name,file,args:['--native',...args.split(' ').filter(Boolean)],capture})
}
// Travel via actual controls. Imported day-and-friend fixtures use the
// normal save picker and a fresh offline browser profile for each walk.
run('court','courtyard','','courtyard.mjs',true);
run('court','courtyard-touch','--touch --stop-motion','courtyard.mjs',true);
run('court','courtyard-rotate','--touch --story --rotate','courtyard.mjs',false);
for(const [name,args] of [
 ['high','--measure --views --high'],['eco','--measure --views --eco'],
 ['summer','--journey'],['reunion','--rescue --sniff --grove --large --high'],
 ['toys','--bat --touch --insets'],['pier','--fishing --high --large'],['ferry','--touch --insets --rotate --stop-motion'],
 ['compact','--touch --landscape --insets --rotate --eco'],['interrupted','--interrupt --touch --insets --rotate'],
 ['backups','--switch'],['keepsake','--shell --touch --insets'],['give','--gift-shell --large'],
 ['friend','--friend --large --high'],['treat','--gift --touch --stop-motion'],
 ['keeper','--keeper --large'],['night','--tower --dusk --eco'],['lantern','--master --large --high --sounds'],
 ['lamp-touch','--master --touch --insets --rotate --stop-motion'],['olive','--olive --large'],
 ['cave','--cave --views --sniff --high --large --sounds'],['rescue','--rescue --sniff --large --high'],
 ['mouse','--rescue --sniff --touch --rotate --insets'],['market','--market --large'],
 ['wool','--market --touch --stop-motion'],['luna','--luna --touch --insets'],['pip','--pip --large'],
 ['fig','--fig --large'],['shortcut','--fig --touch --stop-motion --insets'],
 ['sunny','--sunny --touch --insets'],['home','--visitor --large'],['window','--storage --touch --insets'],
 ['album','--album --large'],['journal','--album --touch --insets'],['garden','--cottage --views --large --high'],
 ['arch','--bridge --large --high'],['trellis','--cottage --touch --landscape --insets --eco'],
 ['cliffs','--bridge --touch --insets --rotate'],['play','--gestures --large --high'],
 ['poses','--gestures --touch --insets --stop-motion']
])run('island','isle-'+name,'--island '+args,'cafe.mjs',true);
run('port','first','--port --large');
run('port','together','--port --friends --large');
run('port','story','--port --large --story');
run('port','day','--port --daily --large');
run('port','views','--port --views --large');
run('port','phone','--port --touch --stop-motion');
run('port','rotate','--port --touch --friends --rotate --stop-motion --auto');
run('port','landscape','--port --touch --landscape --eco');
run('port','safe-390','--port --touch --landscape --insets --rotate --auto');
run('port','safe-430','--port --touch --insets --rotate --auto --friends --stop-motion');
run('port','phone-story','--port --story --touch --auto');
run('port','interrupt','--port --interrupt --auto');
run('port','compact','--port --interrupt --touch --rotate --auto --stop-motion');
run('port','return','--port --frames');
run('port','audio','--port --sounds --auto');
run('port','high','--port --measure');
run('port','eco','--port --measure --eco');
run('core','offline','--wide','offline.mjs');
run('core','upgrade','','upgrade.mjs');
run('core','door','--port --porch --friends --stop-motion','cafe.mjs',true);
run('core','door-touch','--port --porch --touch --rotate --insets --auto --friends','cafe.mjs',true);
for(const [name,args] of [
 ['cafe',''],['cafe-stop','--stop-motion'],['homecoming','--clay --homecoming'],
 ['routines','--routines'],['curious','--curious'],['piazza','--piazza'],['piazza-stop','--piazza --stop-motion'],
 ['clay','--clay'],['budget','--clay --budget'],['focus','--clay --focus'],['lighting','--clay --lighting'],
 ['atelier','--workshop'],['atelier-touch','--workshop --touch']
])run('core',name,args);
for(const [name,args] of [
 ['shells','--controls'],['sand','--play'],['walk','--walk'],['friends','--afternoon --friends'],
 ['finds','--finds'],['surf','--surf'],['tour','--tour --dusk']
]){
 run('beach',name,'--clay --cove '+args);
 run('beach',name+'-touch','--clay --cove '+args+' --touch --stop-motion')
}
for(const time of ['morning','afternoon','dusk'])run('beach','visits-'+time,'--clay --cove --visits --'+time);
run('beach','towels','--clay --cove --towels');
for(const [name,args] of [
 ['seated-evening','--postcards --large --dusk'],['seated-day','--postcards --large --afternoon'],
 ['seated-phone','--postcards --touch --dusk'],['tour-first','--tour --morning'],
 ['tour-day','--tour --afternoon'],['tour-night','--tour --night'],
 ['tour-high','--tour --measure'],['tour-eco','--tour --measure --eco']
])run('coast',name,'--clay --cove '+args,'cafe.mjs',args.includes('--measure'));
for(const [name,args] of [
 ['groom','--groom'],['groom-stop','--groom --stop-motion'],['poses','--poses'],['poses-touch','--poses --touch'],
 ['outdoors','--scenery'],['outdoors-eco','--scenery --eco'],['outdoors-touch','--scenery --touch'],
 ['dusk','--sunset --large'],['dusk-touch','--sunset --touch --eco --quick --stop-motion'],
 ['study','--study'],['harbour','--harbour'],['sculpt','--sculpt']
])run('scenery',name,'--clay '+args);
for(const suffix of ['c10','c9','c81','c8','c78','c7','c6','c51','c5']){
 const old='outputs/clay-'+suffix+'/Porto Miao.html';
 if(existsSync(old))checks.push({group:'archive',name:'from-'+suffix,file:'upgrade.mjs',args:['--native',old]})
}
run('graphics','square-800','','graphics.mjs',true);
run('graphics','square-1280','--wide','graphics.mjs',true);
run('graphics','auto-800','--trace','offline.mjs');
run('graphics','auto-1280','--wide --trace','offline.mjs');
run('graphics','auto-1920','--desktop --trace','offline.mjs');
checks.push({group:'graphics',name:'software',file:'offline.mjs',args:[]});
assert.equal(new Set(checks.map(c=>c.name)).size,checks.length);
const selected=process.argv.slice(2);
if(!selected.length)selected.push('court','island','port','core');
const plan=checks.filter(c=>selected.includes(c.group)||selected.includes(c.name)||selected.includes('all'));
assert.ok(plan.length,'Choose court, island, port, core, beach, coast, scenery, archive, graphics, all or a check name');
mkdirSync(root,{recursive:true});
const results=join(root,'checks.json');
const report=existsSync(results)?JSON.parse(readFileSync(results)):{game,checks:{}};
assert.equal(report.game,game);
console.log(plan.length,'sequential checks under',root);
for(const {group,name,file,args,capture} of plan){
 assert.equal(digest(),game,'The game was rebuilt during the run');
 const env={...process.env};
 delete env.PORTO_GAME;delete env.PORTO_SHOTS;
 if(capture)env.PORTO_SHOTS=join(root,name);
 const begin=Date.now(),command=['tests/'+file,...args];
 const r=spawnSync(process.execPath,command,{encoding:'utf8',env,windowsHide:true,timeout:360000});
 const log=(r.stdout||'')+(r.stderr||'')+(r.error?.message||'');
 const passed=r.status===0&&digest()===game;
 writeFileSync(join(root,name+'.log'),log);
 report.checks[name]={group,command,passed,seconds:Math.round((Date.now()-begin)/1000)};
 writeFileSync(results,JSON.stringify(report,null,2)+'\n');
 console.log(passed?'PASS':'FAIL',name,report.checks[name].seconds+'s');
 if(!passed){console.error(log.slice(-950));process.exitCode=1}
}
