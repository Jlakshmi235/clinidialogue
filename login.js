const byId=id=>document.getElementById(id);
byId('toggle-password').onclick=()=>{const show=byId('password').type==='password';byId('password').type=show?'text':'password';byId('toggle-password').textContent=show?'Hide':'Show';byId('toggle-password').setAttribute('aria-label',show?'Hide password':'Show password');};
byId('forgot').onclick=()=>{byId('login-status').textContent='Password reset is not connected in this demo. Choose “Continue as demo student” to explore the workspace.';};
function enterDemo(){try{localStorage.removeItem('clinidialogue-demo-user');sessionStorage.removeItem('clinidialogue-demo-user');const store=byId('remember').checked?localStorage:sessionStorage;store.setItem('clinidialogue-demo-user',JSON.stringify({name:'Alex Student',demo:true}));}catch{}byId('password').value='';location.href='index.html';}
byId('login-form').addEventListener('submit',event=>{event.preventDefault();enterDemo();});
byId('guest').onclick=enterDemo;
