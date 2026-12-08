'use strict';
const API_URL="https://ttaejbnuuvucjdstkdnx.supabase.co", API_KEY="sb_publishable_Xvi7qsRURkUM0OM555gjqw_xXqnFDnY";
function uuid(){
 if(crypto.randomUUID)return crypto.randomUUID();
 const data=crypto.getRandomValues(new Uint8Array(16));
 data[6]=(data[6]&15)|64;data[8]=(data[8]&63)|128;
 const s=Array.from(data,x=>x.toString(16).padStart(2,'0')).join('');
 return [s.slice(0,8),s.slice(8,12),s.slice(12,16),s.slice(16,20),s.slice(20)].join('-');
}
const el=id=>document.getElementById(id);
const form=el('survey'), alertBox=el('alert'), send=el('send');
let def, role='', lastBody='', requestId='', sending=false;
const error=(message='')=>{alertBox.textContent=message;alertBox.hidden=!message;if(message)alertBox.scrollIntoView({block:'nearest'});};
function elem(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
function radio(name,value,label,cls,visible=label){
 const l=elem('label','',cls),i=elem('input'),s=elem('span',visible);
 i.type='radio';i.name=name;i.value=value;i.required=true;
 if(visible!==label)i.setAttribute('aria-label',label);
 l.append(i,s);return l;
}
function rating([id,prompt],n){
 const f=elem('fieldset','','card question'), title=elem('div',n+'. '+prompt,'q-title');
 title.id='title-'+id;title.append(' ',elem('b','*')); f.setAttribute('aria-labelledby',title.id);
 const nums=elem('div','','rating'),alts=elem('div','','rating-alt');
 for(const [v,label] of Object.entries(def.scores))nums.append(radio(id,v,v+' '+label,'',v));
 for(const [v,label] of Object.entries(def.statuses))alts.append(radio(id,v,label));
 f.append(title,nums,alts);return f;
}
const focusFirst=invalid=>{const q=invalid.closest('fieldset');if(q)q.setAttribute('aria-invalid','true');};
form.addEventListener('invalid',e=>focusFirst(e.target),true);
form.addEventListener('input',e=>{
 error(); e.target.closest('fieldset')?.removeAttribute('aria-invalid');
 if(['given_name','family_name'].includes(e.target.name)) {
  form.elements.given_name.setCustomValidity('');
  form.elements.family_name.setCustomValidity('');
 }
});
el('roles').addEventListener('change',e=>{
 if(e.target.name!=='role'||e.target.value===role)return;
 role=e.target.value;
 el('role-heading').textContent='ข้อประเมินเฉพาะบทบาท: '+def.roles[role].label;
 el('role-hint').hidden=true;
 el('role-questions').replaceChildren(...def.roles[role].questions.map((q,i)=>rating(q,def.common.length+i+1)));
});
form.addEventListener('submit',async e=>{
 e.preventDefault();if(sending||!role)return;
 const data=new FormData(form),ratings={},comments={};
 const given=data.get('given_name').trim(),family=data.get('family_name').trim();
 if(Boolean(given)!==Boolean(family)){
   const target=form.elements[given?'family_name':'given_name'];
   target.setCustomValidity('กรุณากรอกชื่อและนามสกุลให้ครบ หรือเว้นว่างทั้งสองช่อง');target.reportValidity();return;
 }
 for(const [id] of [...def.common,...def.roles[role].questions]){
  const v=data.get(id);ratings[id]=/^[1-5]$/.test(v)?Number(v):v;
 }
 for(const [id] of def.open)comments[id]=data.get(id).trim();
 const p={version:def.version,role,mode:data.get('mode'),given_name:given,family_name:family,ratings,comments};
 const body=JSON.stringify(p);
 if(lastBody!==body){requestId=uuid();lastBody=body;}
 sending=true;error();send.disabled=true;send.textContent='กำลังบันทึก…';form.setAttribute('aria-busy','true');
 try{
  const r=await fetch(API_URL+'/rest/v1/rpc/msp_assessment_submit',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json','apikey':API_KEY},body:JSON.stringify({p:{...p,request_id:requestId}})});
  const j=await r.json();
  if(!r.ok||typeof j.receipt!=='string'||!j.receipt){
   error(r.status===429||j.code==='P0001'?'มีผู้ส่งพร้อมกันหลายคน กรุณารอสักครู่แล้วลองใหม่':'ยังบันทึกไม่ได้ กรุณาลองส่งอีกครั้ง');return;
  }
  el('receipt').textContent=j.receipt;form.reset();form.hidden=true;el('done').hidden=false;el('done').querySelector('h2').focus();
 }catch{error('ยังยืนยันการบันทึกไม่ได้ คำตอบยังอยู่ในหน้านี้ กรุณาลองส่งอีกครั้ง');}
 finally{sending=false;send.disabled=false;send.textContent='ส่งแบบประเมิน';form.removeAttribute('aria-busy');}
});
(async()=>{
 try{
  const r=await fetch('./survey-v11.json');if(!r.ok)throw Error();def=await r.json();
  for(const [id,row] of Object.entries(def.roles))el('roles').append(radio('role',id,row.label,'choice'));
  for(const [id,label] of Object.entries(def.modes))el('modes').append(radio('mode',id,label,'choice'));
  el('common').append(...def.common.map((q,i)=>rating(q,i+1)));
  for(const [id,q] of def.open){const l=elem('label',q,'open-label'),t=elem('textarea');t.name=id;t.maxLength=1000;l.append(t);el('comments').append(l);}
  form.hidden=false; form.querySelector('[name=role]:checked')?.dispatchEvent(new Event('change',{bubbles:true}));
 }catch{el('loading').textContent='เปิดแบบประเมินไม่สำเร็จ กรุณารีเฟรชหน้าเพื่อลองใหม่';return;}
 el('loading').hidden=true;
})();
