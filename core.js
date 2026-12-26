const CFG=window.CFG,$=id=>document.getElementById(id);
function applyOp(s,op,a){
 s.prizes=s.prizes||{};s.opened=s.opened||{};s.draws=s.draws||{};
 const avail=p=>p.from==null?1e9:p.to-p.from+1-(p.used||[]).length;
 if(op=='add'){s.prizes[a.id]={name:a.name,qty:+a.qty||0,on:true};}
 else if(op=='edit'){const p=s.prizes[a.id];if(p){Object.assign(p,a.f);
  if('from' in a.f||'to' in a.f){const f=parseInt(p.from),t=parseInt(p.to);
   if(isNaN(f)||isNaN(t)||t<f){delete p.from;delete p.to;delete p.used;}
   else{p.from=f;p.to=t;p.used=(p.used||[]).filter(n=>n>=f&&n<=t);p.qty=t-f+1-p.used.length;}}}}
 else if(op=='delta'){const p=s.prizes[a.id];if(p)p.qty=Math.max(0,(+p.qty||0)+a.d);}
 else if(op=='del'){delete s.prizes[a.id];if(s.lock==a.id)s.lock=null;}
 else if(op=='lock'){s.lock=s.lock==a.id?null:a.id;}
 else if(op=='reset'){s.opened={};}
 else if(op=='clear'){s.draws={};}
 else if(op=='scoop'){
  const ids=Object.keys(s.prizes).filter(i=>s.prizes[i].qty>0&&avail(s.prizes[i])>0&&(s.lock?i==s.lock:s.prizes[i].on));
  const tot=ids.reduce((x,i)=>x+s.prizes[i].qty,0);if(!tot)return{err:'empty'};
  let r=Math.random()*tot;const id=ids.find(i=>(r-=s.prizes[i].qty)<0)||ids[ids.length-1];
  const p=s.prizes[id];let num=null;
  if(p.from!=null){const u=p.used=p.used||[],free=[];for(let n=p.from;n<=p.to;n++)if(u.indexOf(n)<0)free.push(n);
   num=free[Math.floor(Math.random()*free.length)];u.push(num);}
  p.qty--;
  s.draws['d'+a.t+'_'+Math.floor(Math.random()*1e6)]={prize:p.name,pid:id,t:a.t,n:Object.keys(s.draws).length+1,num:num};
  return{prize:p.name,pid:id,num:num};}
 return{};
}

function poolCount(S){const av=p=>p.from==null?1e9:p.to-p.from+1-(p.used||[]).length;
 return Object.keys(S.prizes||{}).filter(i=>S.lock?i==S.lock:S.prizes[i].on).reduce((a,i)=>a+Math.max(0,Math.min(+S.prizes[i].qty||0,av(S.prizes[i]))),0);}
const API=(()=>{
 const subs=[],imgc={};let S={prizes:{},opened:{},draws:{},lock:null,v:0};
 const emit=()=>subs.forEach(f=>f(S));
 const base={sub:f=>{subs.push(f);f(S);}};
 if(CFG.BACKUP_URL){
  const U=CFG.BACKUP_URL,api={...base,mode:'gas',status:null,imgc};
  const st=(g,m)=>api.status&&api.status(g,m);
  const hint=e=>e instanceof SyntaxError?'Script ตอบกลับไม่ใช่ข้อมูล (ตรวจว่า Deploy เป็น New version และ Who has access = Anyone)':String((e&&e.message)||e);
  const jget=async u=>{const r=await(await fetch(u)).json();if(r.error)throw new Error('Script error: '+r.error);return r;};
  const post=async(op,a)=>{const r=await(await fetch(U,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({op,a})})).json();if(r.error)throw new Error('Script error: '+r.error);return r;};
  let busy=false;
  const poll=async()=>{if(busy)return;busy=true;
   try{const r=await jget(U+'?v='+S.v);st(true);if(!r.same&&r.prizes&&r.v>S.v){S=r;emit();}}catch(e){st(false,hint(e));}busy=false;};
  setInterval(poll,1500);poll();
  api.act=async(op,a)=>{a=a||{};a.t=Date.now();const prev=S;
   if(op!='scoop'&&op!='img_set'&&op!='undo'){const c=JSON.parse(JSON.stringify(S));applyOp(c,op,a);S=c;emit();}
   try{const r=await post(op,a);st(true);if(r.state&&r.state.v>=prev.v){S=r.state;emit();}return r.res||{};}
   catch(e){S=prev;emit();st(false,hint(e));throw e;}};
  api.img=async(id,stamp)=>{const k=id+':'+stamp;if(imgc[k])return imgc[k];
   try{const r=await jget(U+'?img='+encodeURIComponent(id));return imgc[k]=r.data||null;}catch(e){return null;}};
  return api;
 }
 const K='eggfair_v2',ch=new BroadcastChannel(K);
 const load=()=>JSON.parse(localStorage.getItem(K)||'{"prizes":{},"opened":{},"draws":{},"lock":null,"v":0,"imgs":{}}');
 const view=()=>{const{imgs,...r}=load();return r;};
 ch.onmessage=()=>{S=view();emit();};S=view();
 return{...base,mode:'local',
  async act(op,a){a=a||{};a.t=Date.now();const s=load();let res={};
   if(op=='img_set'){s.imgs=s.imgs||{};s.imgs[a.id]=a.data;if(s.prizes[a.id])s.prizes[a.id].img=a.t;}
   else res=applyOp(s,op,a);
   if(res.pid&&s.imgs&&s.imgs[res.pid])res.img=s.imgs[res.pid];
   if(!res.err){s.v++;localStorage.setItem(K,JSON.stringify(s));ch.postMessage(1);}
   S=view();emit();return res;},
  async img(id){return load().imgs[id]||null;}};
})();
