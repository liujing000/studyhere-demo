(() => {
 const base=new URL(document.currentScript.src).pathname.replace(/\/runtime\.js$/,'');
 const data=window.STUDYHERE_DATA;
 window.studyherePath=()=>location.pathname.slice(base.length).replace(/\/+$/,'')||'/';
 function target(path){
  const url=new URL(path,location.href);
  if(url.origin!==location.origin)throw Error('演示版仅支持站内浏览。');
  if(!url.pathname.startsWith(base+'/'))url.pathname=base+url.pathname;
  if(!/\.[a-z0-9]+$/i.test(url.pathname)&&!url.pathname.endsWith('/'))url.pathname+='/';
  return url.href;
 }
 window.studyhereNavigate=path=>location.assign(target(path));
 window.studyhereReplace=path=>location.replace(target(path));
 const nativeFetch=window.fetch.bind(window);
 const json=(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{'Content-Type':'application/json'}});
 const error=(message,status=403)=>json({error:message},status);
 const planFor=id=>Object.values(data.plans).find(p=>p.id===id||p.vaultId===id);
 window.fetch=async(input,init)=>{
  const url=new URL(typeof input==='string'?input:input.url,location.href);
  if(url.origin!==location.origin)return error('演示版不连接外部服务。');
  let path=url.pathname;
  if(path.startsWith(base+'/'))path=path.slice(base.length);
  if(!path.startsWith('/api/')){
   if(!url.pathname.startsWith(base+'/'))url.pathname=base+url.pathname;
   return nativeFetch(url.href,init);
  }
  const method=(init?.method||(typeof input==='object'?input.method:'GET')||'GET').toUpperCase();
  if(!path.startsWith('/api/local/'))return error('演示版不提供此接口。');
  if(!['GET','POST','PATCH'].includes(method))return error('不支持此操作。');
  if(method!=='GET'){
   if(path!=='/api/local/answer'&&!path.startsWith('/api/local/mastery/'))return error('只读演示不支持上传、AI 调用或配置修改。');
   let payload;try{payload=JSON.parse(init?.body||'{}');}catch{return error('请求格式无效。',400);}
   if(path==='/api/local/answer'){
    const question=Object.values(data.questions).flatMap(p=>Object.values(p).flatMap(v=>v.questions)).find(q=>q.id===payload.questionId);
    if(!question)return error('题目不存在。',404);
    return json({isCorrect:payload.userAnswer===question.correct,correctAnswer:question.correct,explanation:question.explanation+'\n\n原文依据：'+question.sourceQuote});
   }
   if(!Number.isInteger(payload.mastery)||payload.mastery<0||payload.mastery>5)return error('掌握度无效。',400);
   return json({flashcard:{id:path.split('/').pop(),mastery:payload.mastery}});
  }
  if(path==='/api/local/vault')return json({vaults:data.vaults});
  const id=decodeURIComponent(path.split('/').pop()),plan=planFor(id),doc=data.vaults.find(d=>d.id===id);
  if(path.startsWith('/api/local/vault/'))return doc?json({vault:doc}):error('资料未加入演示。',404);
  if(path.startsWith('/api/local/plan/'))return plan?json({plan}):error('计划未加入演示。',404);
  if(path.startsWith('/api/local/status/'))return plan?json({vaultId:plan.vaultId,planId:plan.id,status:'done',errorMsg:null,phase:'complete',progress:100}):error('资料不存在。',404);
  const personality=url.searchParams.get('personality')||'student';
  if(!['student','cert','explorer','strict'].includes(personality))return error('未知学习风格。',400);
  if(path.startsWith('/api/local/flashcards/'))return plan?json(data.cards[plan.id][personality]):error('计划不存在。',404);
  if(path.startsWith('/api/local/questions/')){
   if(!plan)return error('计划不存在。',404);
   let questions=data.questions[plan.id][personality].questions;
   if(['today','studied'].includes(url.searchParams.get('scope'))){const days=(url.searchParams.get('days')||'').split(',').map(Number);questions=questions.filter(q=>days.includes(q.dayIndex));}
   return json({questions});
  }
  if(path.startsWith('/api/local/text/'))return data.documents[id]?json(data.documents[id]):error('资料不存在。',404);
  if(path.startsWith('/api/local/files/'))return nativeFetch(target(path),init);
  return error('只读演示不提供此功能。');
 };
 document.addEventListener('click',event=>{
  const link=event.target.closest?.('a[href]');
  if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||link.target==='_blank')return;
  const href=link.getAttribute('href');
  if(href?.startsWith('/')&&!href.startsWith('//')&&!href.startsWith(base+'/')){event.preventDefault();window.studyhereNavigate(href);}
 },true);
 // Public sample links use the same repository prefix for downloads and sources.
 const nativeOpen=window.open.bind(window);
 window.open=(url,...args)=>nativeOpen(typeof url==='string'&&url.startsWith('/')?target(url):url,...args);
})();
