(() => {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input.url, location.href);
    if(url.origin !== location.origin) return Promise.reject(new Error('请通过本地服务连接模型'));
    return nativeFetch(input, init);
  };
  const enter = () => {
    localStorage.setItem('token', 'local-demo-session');
    localStorage.setItem('user', JSON.stringify({id:'usr-001',name:'体验用户',phone:'13800000000'}));
    window.studyhereNavigate('/home');
  };
  document.addEventListener('DOMContentLoaded', () => {
    const match=window.studyherePath().match(/\/(?:plan|plan-confirm|study|flashcard|quiz|agent-settings|loading)\/(real-(?:pln|vlt)-[a-f0-9]+)/);
    if(match){const vaultId=match[1].replace('real-pln-','real-vlt-');
      document.addEventListener('click',event=>{const target=event.target.closest('button');if(target&&target.textContent.includes('查看溯源详情')){event.preventDefault();event.stopImmediatePropagation();window.open('/documents/'+vaultId,'_blank','noopener')}},true);
    }
    if(window.studyherePath()==='/home'){
      const addSettings=()=>{
        const actions=document.querySelector('nav > div > div:last-child');
        if(!actions||document.getElementById('model-settings-link'))return;
        const link=document.createElement('a');link.id='model-settings-link';link.href='/settings';link.textContent='资料与模型设置';link.style.cssText='color:#787774;font-size:13px;padding:4px 8px;border-radius:4px';actions.prepend(link);
      };
      // The API event follows the app's initial React effects and library load.
      window.addEventListener('studyhere-library-ready',addSettings,{once:true});
    }
    if(window.studyherePath()==='/login'){
      const addLogin=()=>{
        const main=document.querySelector('main');if(!main||main.querySelector('#local-login-help'))return;
        const help=document.createElement('div');help.id='local-login-help';help.style.cssText='max-width:360px;margin:0 auto 50px;padding:0 16px;text-align:center;font:14px/1.7 system-ui;color:#787774';
        const p=document.createElement('p');p.textContent='本地登录：测试手机号 13800000000，验证码 000000，不发送短信。';help.append(p);
        const button=document.createElement('button');button.id='demo-login';button.textContent='一键体验';button.style.cssText='margin-top:10px;padding:8px 18px;border-radius:5px;background:#37352f;color:white;border:0;cursor:pointer';button.onclick=enter;help.append(button);main.append(help);
      };
      const observer=new MutationObserver(addLogin);observer.observe(document.body,{subtree:true,childList:true});setTimeout(()=>observer.disconnect(),10000);
    }
  });
})();
