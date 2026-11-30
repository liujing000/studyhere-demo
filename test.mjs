import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const data=JSON.parse(fs.readFileSync('source/data.json','utf8'));
function setup(path='/studyhere-demo/'){
 const calls=[],navigations=[];
 const location={origin:'https://liujing000.github.io',href:'https://liujing000.github.io'+path,pathname:path,assign:url=>navigations.push(url),replace:url=>navigations.push(url)};
 const window={STUDYHERE_DATA:data,fetch:async(url,init)=>{calls.push([url,init]);return new Response('asset');},open(){}};
 vm.runInNewContext(fs.readFileSync('runtime.js','utf8'),{window,location,URL,Response,document:{currentScript:{src:'https://liujing000.github.io/studyhere-demo/runtime.js'},addEventListener(){}}});
 return {window,calls,navigations};
}
test('repository prefix survives navigation and browser trailing slashes',()=>{
 const {window,navigations}=setup('/studyhere-demo/home/');assert.equal(window.studyherePath(),'/home');
 window.studyhereNavigate('/quiz/pln-001?scope=today');assert.equal(navigations[0],'https://liujing000.github.io/studyhere-demo/quiz/pln-001/?scope=today');
});
test('demo library, flashcards and correct/incorrect grading require no server',async()=>{
 const {window,calls}=setup();
 const r=await window.fetch('/api/local/vault');assert.deepEqual((await r.json()).vaults,data.vaults);
 const plan=Object.keys(data.plans)[0];assert.ok((await(await window.fetch('/api/local/flashcards/'+plan)).json()).flashcards.length);
 const q=data.questions[plan].student.questions[0];
 for(const answer of [q.correct,'WRONG']){const result=await(await window.fetch('/api/local/answer',{method:'POST',body:JSON.stringify({questionId:q.id,userAnswer:answer})})).json();assert.equal(result.isCorrect,answer===q.correct);}
 assert.equal(calls.length,0);
});
test('upload, model settings, AI calls and external requests never leave the browser',async()=>{
 const {window,calls}=setup();
 for(const path of ['/api/local/upload','/api/local/config','/api/local/chat/id','/api/local/regenerate/id','https://api.deepseek.com/chat/completions'])assert.equal((await window.fetch(path,{method:'POST',body:'{}'})).status,403,path);
 assert.equal(calls.length,0);
});
