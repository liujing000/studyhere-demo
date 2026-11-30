import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve('docs'),base='/studyhere-demo';
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost');
 if(!url.pathname.startsWith(base+'/')){res.writeHead(404);res.end();return;}
 let file=path.resolve(root,'.'+decodeURIComponent(url.pathname.slice(base.length)));
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory()){
  if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});res.end();return;}
  file=path.join(file,'index.html');
 }
 if(!fs.existsSync(file)){console.error('Missing asset:',url.pathname);res.writeHead(404);res.end('Not found');return;}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(file));
}).listen(8794,'127.0.0.1',()=>console.log('Pages preview: http://127.0.0.1:8794/studyhere-demo/'));
