// Google Apps Script — เป็นฐานข้อมูลเรียลไทม์ของเกม (วางใน Extensions > Apps Script ของ Google Sheet)
// ไม่ต้องใช้รหัสใด ๆ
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

function sh_(n){const s=SpreadsheetApp.getActive();if(!s)throw new Error('สคริปต์ไม่ได้ผูกกับ Google Sheet (ต้องสร้างจาก Extensions > Apps Script ในชีต)');return s.getSheetByName(n)||s.insertSheet(n);}
function out_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function put_(n,rows){const s=sh_(n);s.clear();s.getRange(1,1,rows.length,rows[0].length).setValues(rows);}
function load_(){
  const c=CacheService.getScriptCache().get('s');if(c)return JSON.parse(c);
  const v=sh_('State').getRange('A1').getValue();
  return v?JSON.parse(v):{prizes:{},opened:{},draws:{},lock:null,v:0};
}
function save_(s,noBackup){
  s.v=(s.v||0)+1;const j=JSON.stringify(s);
  sh_('State').getRange('A1').setValue(j);
  CacheService.getScriptCache().put('s',j,21600);
  if(!noBackup){const b=sh_('Backups');b.appendRow([new Date(),j]);if(b.getLastRow()>60)b.deleteRows(1,b.getLastRow()-60);}
  const ps=Object.values(s.prizes||{});
  put_('Prizes',[['ชื่อของรางวัล','คงเหลือ','นำไปจับ','ช่วงหมายเลข','หมายเลขที่ออกแล้ว']].concat(ps.map(p=>[p.name,p.qty,p.on?'✓':'',p.from!=null?p.from+'-'+p.to:'',(p.used||[]).join(',')])));
  const dr=Object.values(s.draws||{}).sort((x,y)=>x.t-y.t);
  put_('Draws',[['เวลา','ของรางวัล','หมายเลข','ลำดับที่']].concat(dr.map(x=>[new Date(x.t),x.prize,x.num==null?'':x.num,x.n])));
}
function img_(id){
  const k='i'+id,c=CacheService.getScriptCache().get(k);if(c)return c;
  const r=sh_('Images').getDataRange().getValues();
  for(let i=0;i<r.length;i++)if(r[i][0]==id){CacheService.getScriptCache().put(k,r[i][1],21600);return r[i][1];}
  return null;
}
function imgSet_(id,data){
  const s=sh_('Images'),r=s.getDataRange().getValues();let row=0;
  for(let i=0;i<r.length;i++)if(r[i][0]==id)row=i+1;
  if(!row)row=Math.max(1,s.getLastRow()+1);
  s.getRange(row,1,1,2).setValues([[id,data]]);
  CacheService.getScriptCache().put('i'+id,data,21600);
}
function doGet(e){
  try{return get_(e);}catch(err){return out_({error:String(err)});}
}
function get_(e){
  const p=e.parameter||{};
  if(p.img)return out_({data:img_(p.img)});
  const s=load_();
  if(p.v!==undefined&&+p.v===s.v)return out_({same:1,v:s.v});
  return out_(s);
}
function doPost(e){
  try{return post_(e);}catch(err){return out_({error:String(err)});}
}
function post_(e){
  const d=JSON.parse(e.postData.contents),a=d.a||{};
  const lock=LockService.getScriptLock();lock.waitLock(25000);
  try{
    let s=load_(),res={};
    if(d.op=='img_set'){imgSet_(a.id,a.data);if(s.prizes[a.id])s.prizes[a.id].img=a.t;save_(s);}
    else if(d.op=='undo'){
      const b=sh_('Backups'),n=b.getLastRow();
      if(n>1){const prev=JSON.parse(b.getRange(n-1,2).getValue());prev.v=s.v;b.deleteRow(n);s=prev;save_(s,true);}
      else res={err:'nothing'};
    }else{
      res=applyOp(s,d.op,a);
      if(!res.err)save_(s);
      if(res.pid)res.img=img_(res.pid);
    }
    return out_({res:res,state:s});
  }finally{lock.releaseLock();}
}
