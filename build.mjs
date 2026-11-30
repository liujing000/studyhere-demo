import fs from 'node:fs';
import path from 'node:path';
const base='/studyhere-demo';
const assets=JSON.parse(fs.readFileSync('source/assets.json','utf8'));
const pages=JSON.parse(fs.readFileSync('source/pages.json','utf8'));
const data=JSON.parse(fs.readFileSync('source/data.json','utf8'));
fs.mkdirSync('docs',{recursive:true});
function write(file,bytes){const target=path.join('docs',file);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,bytes);}
for(const [url,asset] of Object.entries(assets)){
 let bytes=Buffer.from(asset.data,'base64');
 if(/javascript/.test(asset.type)){
  let js=bytes.toString();
  js=js.replace(/(?:window\.)?location\.assign\(/g,'window.studyhereNavigate(').replace(/(?:window\.)?location\.replace\(/g,'window.studyhereReplace(').replace(/(?:window\.)?location\.pathname/g,'window.studyherePath()');
  js=js.replaceAll('"/_next/"',JSON.stringify(base+'/_next/'));
  bytes=Buffer.from(js);
 }
 if(asset.type.startsWith('text/html'))bytes=Buffer.from(bytes.toString().replaceAll('href="/','href="'+base+'/').replaceAll('src="/','src="'+base+'/'));
 const filename=decodeURIComponent(url.slice(1));
 write(asset.type.startsWith('text/html')?filename+'/index.html':filename,bytes);
}
write('templates.json',JSON.stringify(pages));
write('data.js','window.STUDYHERE_DATA='+JSON.stringify(data)+';');
for(const file of ['boot.js','runtime.js'])write(file,fs.readFileSync(file));
const shell='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>StudyHere - AI 学习闭环平台</title></head><body><script src="'+base+'/boot.js"></script></body></html>';
const vaults=['vlt-001','vlt-002','vlt-003',...['product','python','pmp','english','finance'].map(s=>'vlt-demo-'+s),...data.vaults.map(d=>d.id)];
const plans=['pln-001',...vaults.filter(v=>!v.startsWith('real-')).map(v=>'pln-'+v),...Object.keys(data.plans)];
const routes=new Set(['','home']);
for(const id of [...vaults,...plans])for(const kind of ['plan','agent-settings'])routes.add(kind+'/'+id);
for(const id of plans){
 for(const kind of ['flashcard','quiz'])routes.add(kind+'/'+id);
 const count=data.plans[id]?.totalDays||14;
 for(let day=1;day<=count;day++)routes.add('study/'+id+'/day/'+day);
}
for(const route of routes)write(route?route+'/index.html':'index.html',shell);
write('login/index.html','<!doctype html><meta http-equiv="refresh" content="0;url='+base+'/home/">');
write('404.html','<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>页面不存在</title><p>此页面未加入演示。</p><a href="'+base+'/">返回 StudyHere 首页</a></html>');
write('.nojekyll','');
console.log('Built static GitHub Pages demo:',routes.size,'routes. No backend or API credentials.');
