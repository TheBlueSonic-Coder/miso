import http from 'node:http';
import fs from 'node:fs';
http.createServer((req,res)=>{
 if(req.url!=='/'||req.method!=='GET'){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 res.end(fs.readFileSync(new URL('../outputs/clay/Porto Miao.html',import.meta.url)));
}).listen(48716,'127.0.0.1',()=>console.log('Testing on http://127.0.0.1:48716/'));
