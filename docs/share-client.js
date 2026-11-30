(() => {
  // HTTP authentication is the visitor entry; skip the owner's test-phone login.
  localStorage.setItem('token','readonly-demo-session');
  localStorage.setItem('user',JSON.stringify({id:'visitor',name:'演示访客',phone:''}));
  if(window.studyherePath()==='/login'){window.studyhereReplace('/home');return;}
  function restrict(){
    document.getElementById('model-settings-link')?.remove();
    document.querySelectorAll('input[type="file"]').forEach(input=>{input.disabled=true;input.closest('.border-dashed')?.remove()});
    document.querySelectorAll('button').forEach(button=>{
      const text=button.textContent.trim();
      if(/重新生成|重生计划|问 AI|基于资料的问答/.test(text)){button.disabled=true;button.title='只读演示不调用 AI';}
    });
    document.querySelectorAll('a[href="/settings"]').forEach(link=>link.remove());
    if(window.studyherePath()==='/home'){
      const heading=document.querySelector('main h1');
      if(heading&&heading.textContent!=='示范资料库')heading.textContent='示范资料库';
      const description=heading?.nextElementSibling;
      if(description?.tagName==='P'&&description.textContent!=='选择示范资料，体验学习计划、闪卡和测验。')description.textContent='选择示范资料，体验学习计划、闪卡和测验。';
    }
  }
  window.addEventListener('studyhere-library-ready',()=>setTimeout(restrict,0));
  document.addEventListener('DOMContentLoaded',()=>{
    // Observe app commits; no floating banners or extra blocks are added.
    const observer=new MutationObserver(()=>{observer.disconnect();restrict();observer.observe(document.body,{subtree:true,childList:true})});
    observer.observe(document.body,{subtree:true,childList:true});
    // Capturing drag events prevents the original upload handler from running.
    for(const name of ['drop','dragover'])document.addEventListener(name,event=>{event.preventDefault();event.stopImmediatePropagation()},true);
  });
})();
