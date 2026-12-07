'use strict';
const API_URL="https://ttaejbnuuvucjdstkdnx.supabase.co", API_KEY="sb_publishable_Xvi7qsRURkUM0OM555gjqw_xXqnFDnY";
const el=id=>document.getElementById(id);
const form=el('survey'), alertBox=el('alert');
let def, step=0, role='', requestId='', sending=false, lastBody='';
const status=(msg='')=>{alertBox.hidden=!msg;alertBox.textContent=msg;if(msg)alertBox.scrollIntoView({block:'nearest'});};
function node(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function radio(name,value,label,description){
 const l=node('label','','choice'),i=node('input');i.type='radio';i.name=name;i.value=value;
 const caption=node('span',label);if(description)caption.append(node('small',description,'desc'));
 l.append(i,caption);return l;
}
function rating(q,n){
 const [id,prompt]=q, f=node('fieldset','','question'), legend=node('legend',n+'. '+prompt);
 const rate=node('div','','rating'), alt=node('div','','rating-alt');
 for(const [v,name] of Object.entries({...def.scores,...def.statuses})){
  const l=node('label'),i=node('input');i.type='radio';i.name=id;i.value=v;
  const score=/^[1-5]$/.test(v);
  i.setAttribute('aria-label',score?v+' '+name:name);
  const item=node('span',score?v:name);
  if(score)item.title=name;
  l.append(i,item);(score?rate:alt).append(l);
 }
 f.append(legend,rate,alt);return f;
}
function jump(n){
 step=n;status();
 for(const s of form.querySelectorAll('[data-step]'))s.hidden=Number(s.dataset.step)!==n;
 document.querySelectorAll('[data-indicator]').forEach(x=> Number(x.dataset.indicator)===n?x.setAttribute('aria-current','step'):x.removeAttribute('aria-current'));
 el('back').hidden=n===0;el('next').hidden=n===3;el('send').hidden=n!==3;
 form.querySelector('[data-step="'+n+'"] h2').focus();
}
function updateRole(v){
 if(v===role)return;role=v;
 el('role-questions').replaceChildren();
 el('role-heading').textContent=def.roles[role].label;
 def.roles[role].questions.forEach((q,i)=>el('role-questions').append(rating(q,i+5)));
}
function valid(n){
 const data=new FormData(form);
 if(n===0){
  if(!data.get('role')||!data.get('mode')){status('กรุณาเลือกบทบาทและวิธีที่ได้ประเมิน');return false;}
  if(Boolean(data.get('given_name').trim())!==Boolean(data.get('family_name').trim())){
   status('กรอกชื่อและนามสกุลให้ครบ หรือเว้นทั้งสองช่อง');return false;}
 }else if(n===1||n===2){
  const missing=(n===1?def.common:def.roles[role].questions).find(([id])=>!data.has(id));
  if(missing){status('กรุณาเลือกคะแนนหรือสถานะให้ครบทุกข้อ');form.elements[missing[0]][0].focus();return false;}
 }
 return true;
}
function uuid(){
 if(crypto.randomUUID)return crypto.randomUUID();
 const data=crypto.getRandomValues(new Uint8Array(16));
 data[6]=(data[6]&15)|64;data[8]=(data[8]&63)|128;
 const s=Array.from(data,x=>x.toString(16).padStart(2,'0')).join('');
 return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join('-');
}
el('roles').addEventListener('change',e=>{if(e.target.name==='role')updateRole(e.target.value);});
el('next').addEventListener('click',()=>{if(valid(step))jump(step+1);});
el('back').addEventListener('click',()=>{if(!sending)jump(step-1);});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(step!==3||sending)return;
 for(const n of [0,1,2])if(!valid(n)){jump(n);valid(n);return;}
 const data=new FormData(form),ratings={},comments={};
 for(const [id] of [...def.common,...def.roles[role].questions]){
  const v=data.get(id);ratings[id]=/^[1-5]$/.test(v)?Number(v):v;
 }
 for(const [id] of def.open)comments[id]=data.get(id).trim();
 const payload={version:def.version,role,mode:data.get('mode'),given_name:data.get('given_name').trim(),family_name:data.get('family_name').trim(),ratings,comments};
 const body=JSON.stringify(payload);
 if(lastBody!==body){requestId=uuid();lastBody=body;}
 sending=true;status();el('send').disabled=true;el('back').disabled=true;el('send').textContent='กำลังบันทึก…';
 try{
  if(!API_URL){status('ฉบับเตรียมเผยแพร่ ยังไม่ได้เชื่อมฐานข้อมูล จึงยังส่งคำตอบไม่ได้');return;}
  const res=await fetch(API_URL+'/rest/v1/rpc/msp_assessment_submit',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','apikey':API_KEY},body:JSON.stringify({p:{...payload,request_id:requestId}})});
  const js=await res.json();
  if(!res.ok){status(res.status===429||js.code==='P0001'?'ช่วงนี้มีผู้ส่งหลายคน กรุณารอสักครู่แล้วลองใหม่':res.status===400?'กรุณาตรวจข้อมูลที่กรอกแล้วลองส่งใหม่':'ยังบันทึกไม่ได้ กรุณาลองอีกครั้ง');return;}
  if(typeof js.receipt!=='string'||!js.receipt){status('ยังยืนยันการบันทึกไม่ได้ กรุณาลองส่งอีกครั้ง');return;}
  el('receipt').textContent=js.receipt;form.reset();form.hidden=true;el('done').hidden=false;el('done').querySelector('h2').focus();
 }catch{status('ยังยืนยันการบันทึกไม่ได้ คำตอบยังอยู่ในหน้านี้ กรุณาลองส่งอีกครั้ง');}
 finally{sending=false;el('send').disabled=false;el('back').disabled=false;el('send').textContent='ส่งแบบประเมิน';}
});
(async()=>{
 try{
  const res=await fetch('./survey.json');if(!res.ok)throw Error();def=await res.json();
  for(const [id,r] of Object.entries(def.roles))el('roles').append(radio('role',id,r.label,r.description));
  for(const [id,label] of Object.entries(def.modes))el('modes').append(radio('mode',id,label));
  def.common.forEach((q,i)=>el('common').append(rating(q,i+1)));
  for(const [id,question] of def.open){
   const l=node('label',question,'open-label'), t=node('textarea');t.name=id;t.maxLength=1000;l.append(t);el('comments').append(l);
  }
  form.hidden=false;
 }catch{status('เปิดแบบประเมินไม่สำเร็จ กรุณารีเฟรชหน้าเพื่อลองใหม่');}
 finally{el('loading').hidden=true;}
})();
