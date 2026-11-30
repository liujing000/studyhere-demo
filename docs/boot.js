(async()=>{
 const base=new URL(document.currentScript.src).pathname.replace(/\/boot\.js$/,'');
 const path=location.pathname.slice(base.length).replace(/\/+$/,'')||'/';
 const pages=await(await fetch(base+'/templates.json')).json();
 const parts=path.slice(1).split('/');let name=path==='/'?'index.html':path==='/home'?'home.html':null,html;
 if(parts.length===2&&['agent-settings','plan','flashcard','quiz'].includes(parts[0])&&/^[A-Za-z0-9_-]+$/.test(parts[1])){
  const old=['flashcard','quiz'].includes(parts[0])?'pln-001':'vlt-001';
  name=parts[0]+'__'+old+'.html';html=pages[name]?.replaceAll(old,parts[1]);
 }else if(parts.length===4&&parts[0]==='study'&&parts[2]==='day'&&/^\d+$/.test(parts[3])&&/^[A-Za-z0-9_-]+$/.test(parts[1])){
  html=pages['study__pln-001__day__1.html']?.replaceAll('pln-001',parts[1]).replaceAll('/day/1','/day/'+parts[3]).replaceAll('dayIndex\\":\\"1\\"','dayIndex\\":\\"'+parts[3]+'\\"').replaceAll('[\\"dayIndex\\",\\"1\\",\\"d\\"]','[\\"dayIndex\\",\\"'+parts[3]+'\\",\\"d\\"]');
 }
 html=html??pages[name];
 if(!html){document.body.textContent='此页面未加入演示。';return;}
 const query=Object.fromEntries(new URLSearchParams(location.search));
 if(Object.keys(query).length)html=html.replace('searchParams\\":{}','searchParams\\":'+JSON.stringify(query).replaceAll('"','\\"').replaceAll('<','\\u003c'));
 html=html.replaceAll('src="/','src="'+base+'/').replaceAll('href="/','href="'+base+'/');
 const policy="connect-src 'self' blob:; frame-src 'self' blob:; form-action 'self'; object-src 'none'";
 html=html.replace('<head>','<head><meta http-equiv="Content-Security-Policy" content="'+policy+'"><script src="'+base+'/data.js"></script><script src="'+base+'/runtime.js"></script><script src="'+base+'/share-client.js"></script><script src="'+base+'/replica.js"></script>');
 document.open();document.write(html);document.close();
})().catch(()=>{document.body.textContent='页面加载失败，请刷新重试。';});
