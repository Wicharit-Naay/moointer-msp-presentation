'use strict';
const API='https://ttaejbnuuvucjdstkdnx.supabase.co';
const KEY='sb_publishable_Xvi7qsRURkUM0OM555gjqw_xXqnFDnY';
const CALLBACK='https://wicharit-naay.github.io/moointer-msp-presentation/assessment/admin/';
const FLOW='msp-assessment-admin-pkce', SESSION='msp-assessment-admin-session';
const $=id=>document.getElementById(id);
const node=(tag,text='',cls='')=>{const n=document.createElement(tag);n.textContent=text;n.className=cls;return n;};
const roles={middle:'ผู้บริหารระดับกลาง',lower:'ผู้บริหารระดับล่าง',user:'ผู้ใช้งาน'};
const time=new Intl.DateTimeFormat('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'});
const num=new Intl.NumberFormat('th-TH'),mean=new Intl.NumberFormat('th-TH',{minimumFractionDigits:2,maximumFractionDigits:2});
const safeTime=value=>{const d=new Date(value);return Number.isNaN(+d)?'':time.format(d);};
const read=(store,k)=>{try{return JSON.parse(store.getItem(k))}catch{return null;}};
const b64=bytes=>btoa(String.fromCharCode(...bytes)).replace(/[+]/g,'-').replace(/[/]/g,'_').replace(/=+$/,'');
let session=read(sessionStorage,SESSION),busy=false,last=null,version='',clearSnapshot=null,clearing=false;
const post=async(path,data,token)=>{const headers={apikey:KEY,'Content-Type':'application/json'};if(token)headers.Authorization='Bearer '+token;
const r=await fetch(API+path,{method:'POST',headers,body:JSON.stringify(data),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(15000)});
let json;try{json=await r.json()}catch{}return [r,json];};
function loginView(msg=''){if($('clear-dialog').open)$('clear-dialog').close();$('clear-status').textContent='';session=null;sessionStorage.removeItem(SESSION);last=null;version='';for(const id of ['counts','scores','notes','version'])$(id).replaceChildren();
$('auth').hidden=false;$('app').hidden=true;$('login-status').textContent=msg;}
function dashboardView(){$('auth').hidden=true;$('app').hidden=false;}
$('login').addEventListener('submit',async e=>{
 e.preventDefault();if($('send').disabled)return;$('send').disabled=true;$('login-status').textContent='กำลังขอลิงก์…';
 try{
  const verifier=b64(crypto.getRandomValues(new Uint8Array(48)));
  const challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
  const prior=read(localStorage,FLOW);localStorage.setItem(FLOW,JSON.stringify({verifier,expires:Date.now()+60*60*1000}));
  const [r]=await post('/auth/v1/otp?redirect_to='+encodeURIComponent(CALLBACK),{email:$('email').value.trim(),create_user:false,code_challenge:challenge,code_challenge_method:'s256'});
  if(!r.ok){if(prior)localStorage.setItem(FLOW,JSON.stringify(prior));else localStorage.removeItem(FLOW);
   $('login-status').textContent=r.status===429?'ส่งบ่อยเกินไป กรุณารอหนึ่งนาทีแล้วลองใหม่':'ขอลิงก์ไม่สำเร็จ กรุณาตรวจอีเมลเจ้าของโปรเจกต์แล้วลองใหม่';return;}
  $('login-status').textContent='ตรวจอีเมลแล้วเปิดลิงก์ในเบราว์เซอร์นี้';
 }catch{$('login-status').textContent='เชื่อมต่อไม่ได้ กรุณาลองอีกครั้ง';}
 finally{$('send').disabled=false;}
});
function render(d){
 if($('version').options.length!==d.versions.length||d.versions.some((v,i)=>$('version').options[i]?.value!==v)){
  $('version').replaceChildren(...d.versions.map(v=>{const o=node('option','เวอร์ชัน '+v);o.value=v;return o;}));
 }
 $('version').value=d.version;
 function metric(label,n){const a=node('article','','panel metric');a.append(node('span',label),node('strong',num.format(n)));return a;}
 $('counts').replaceChildren(metric('ผู้ตอบทั้งหมด',d.count),...d.roles.map(x=>metric(x.label,x.count)));
 $('scores').replaceChildren(...d.roles.map(r=>{const x=node('article','','panel');x.append(node('h3',r.label));r.questions.forEach((q,i)=>{
 const t=node('div','','row');t.append(node('span',(i+1)+'. '+q.label.replaceAll('\u0e41\u0e0a\u0e15','แชท')),node('strong',q.mean===null?'–':mean.format(q.mean)));
 const m=node('meter');m.min=0;m.max=5;m.value=q.mean??0;m.setAttribute('aria-label',q.mean===null?'ยังไม่มีคะแนน':'คะแนนเฉลี่ย '+mean.format(q.mean)+' จาก 5');
 t.append(m,node('span',q.n?num.format(q.n)+' คน':'ยังไม่มีคะแนน','meta'));x.append(t);
 });return x;}));
 $('notes').replaceChildren(...(d.comments.length?d.comments.map(c=>{const n=node('article','','note');const t=node('time',safeTime(c.at),'meta');t.dateTime=c.at;
 n.append(node('div',(roles[c.role]||'')+' · '+(c.kind==='o1'?'ปัญหาที่พบ':'สิ่งที่อยากให้ปรับ'),'tagline'),t,node('p',c.text));return n;}):[node('p','ยังไม่มีข้อเสนอแนะ','hint')]));
 $('dashboard-status').textContent='อัปเดตล่าสุด '+safeTime(d.checked_at)+' · ตรวจคำตอบใหม่ทุก 15 วินาที';
}
async function refresh(){
 if(!session||busy||clearing||$('clear-dialog').open||document.hidden)return;
 if(Date.now()>=session.expires){loginView('หมดเวลาเข้าสู่ระบบ กรุณาขอลิงก์ใหม่');return;}
 const current=session,requested=version;
 busy=true;$('clear-open').disabled=true;$('reload').disabled=true;$('version').disabled=true;
 try{
 const [r,d]=await post('/rest/v1/rpc/msp_assessment_dashboard',{p_version:requested||null},current.token);if(session!==current)return;
 if(r.status===401||r.status===403){loginView(r.status===403?'บัญชีนี้ไม่มีสิทธิ์ดูผล':'หมดเวลาเข้าสู่ระบบ กรุณาขอลิงก์ใหม่');return;}
 if(!r.ok||!Array.isArray(d?.roles))throw Error();last=d;render(d);
 }catch{if(session===current){$('dashboard-status').textContent=last?'อัปเดตไม่ได้ กำลังแสดงข้อมูลจาก '+safeTime(last.checked_at):'ยังโหลดผลไม่ได้ ลองกดอัปเดตอีกครั้ง';last=null;}}
 finally{busy=false;$('reload').disabled=false;$('version').disabled=false;updateClearButton();}
}

const cd=$('clear-dialog'), cf=$('clear-confirm'), cs=$('clear-send'), cc=$('clear-cancel');
function updateClearButton(){
 const valid=!!(session&&last&&last.version===$('version').value);
 $('clear-open').disabled=busy||clearing||!valid||!Number.isInteger(last?.count)||last.count<=0;
 $('clear-hint').textContent=valid ? (last.count>0?'ล้างเฉพาะเวอร์ชัน '+last.version+' ('+num.format(last.count)+' คำตอบ)':'เวอร์ชัน '+last.version+' ยังไม่มีคำตอบให้ล้าง') : 'โหลดผลของชุดที่เลือกก่อนล้างคำตอบ';
}
function updateConfirmation(){cs.disabled=clearing||!clearSnapshot||cf.value.trim()!==clearSnapshot.phrase;}
$('clear-open').addEventListener('click',()=>{
 if($('clear-open').disabled||!session||!last||busy||clearing)return;
 if(Date.now()>=session.expires){loginView('หมดเวลาเข้าสู่ระบบ กรุณาขอลิงก์ใหม่');return;}
 clearSnapshot={version:last.version,count:last.count,phrase:'ล้าง '+last.version,session};
 $('clear-status').textContent='';
 $('clear-detail').textContent='นำคำตอบ '+num.format(last.count)+' รายการออกจากผลของเวอร์ชัน '+last.version+' รวมคะแนนและข้อเสนอแนะ ไม่กระทบชุดอื่น ข้อมูลจะถูกเก็บไว้เพื่อให้กู้คืนได้';
 $('clear-label').textContent='พิมพ์ “'+clearSnapshot.phrase+'” เพื่อยืนยัน';
 cf.value='';updateConfirmation();cd.showModal();
});
cf.addEventListener('input',updateConfirmation);
cc.addEventListener('click',()=>{if(!clearing)cd.close();});
cd.addEventListener('cancel',e=>{if(clearing)e.preventDefault();});
cd.addEventListener('close',()=>{clearSnapshot=null;cf.value='';updateConfirmation();});
$('clear-form').addEventListener('submit',async e=>{
 e.preventDefault();
 const snapshot=clearSnapshot;
 if(!cd.open||!snapshot||clearing||busy||cs.disabled||session!==snapshot.session||cf.value.trim()!==snapshot.phrase||$('version').value!==snapshot.version)return;
 if(Date.now()>=session.expires){loginView('หมดเวลาเข้าสู่ระบบ กรุณาขอลิงก์ใหม่');return;}
 clearing=true;updateConfirmation();cc.disabled=true;cf.disabled=true;
 try{
  const [r,v]=await post('/rest/v1/rpc/msp_assessment_clear_version',{p_version:snapshot.version,p_expected_count:snapshot.count,p_confirmation:snapshot.phrase},session.token);
  if(session!==snapshot.session)return;
  if(r.status===401||r.status===403){loginView(r.status===403?'บัญชีนี้ไม่มีสิทธิ์ล้างคำตอบ':'หมดเวลาเข้าสู่ระบบ กรุณาขอลิงก์ใหม่');return;}
  if(v?.code==='40001'){$('clear-status').textContent='จำนวนคำตอบเปลี่ยน ยังไม่ได้ล้าง กรุณาตรวจอีกครั้ง';return;}
  if(!r.ok||v?.version!==snapshot.version||v.cleared!==snapshot.count)throw Error();
  $('clear-status').textContent='ล้างเวอร์ชัน '+snapshot.version+' แล้ว '+num.format(v.cleared)+' คำตอบ';
 }catch{if(session===snapshot.session)$('clear-status').textContent='ยังยืนยันผลการล้างไม่ได้ กรุณาตรวจยอดล่าสุดก่อนลองอีกครั้ง';}
 finally{
  clearing=false;cc.disabled=false;cf.disabled=false;if(cd.open)cd.close();
  if(session===snapshot.session){last=null;updateClearButton();await refresh();}
 }
});

$('reload').addEventListener('click',refresh);
$('version').addEventListener('change',()=>{version=$('version').value;$('clear-status').textContent='';refresh();});
$('logout').addEventListener('click',()=>{const token=session?.token;loginView('ออกจากระบบแล้ว');localStorage.removeItem(FLOW);if(token)post('/auth/v1/logout?scope=local',{},token).catch(()=>{});});
setInterval(refresh,15000);document.addEventListener('visibilitychange',refresh);
(async()=>{
 const u=new URL(location.href),code=u.searchParams.get('code');
 const hasError=u.searchParams.has('error')||new URLSearchParams(u.hash.slice(1)).has('error');
 if(code||hasError||u.hash){history.replaceState(null,'',u.pathname);}
 if(code){
  const state=read(localStorage,FLOW);
  if(!state||state.expires<Date.now()){localStorage.removeItem(FLOW);loginView('กรุณาขอลิงก์ใหม่ แล้วเปิดในเบราว์เซอร์เดิม');return;}
  try{const [r,d]=await post('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:state.verifier});localStorage.removeItem(FLOW);
  if(!r.ok||typeof d?.access_token!=='string')throw Error();
  session={token:d.access_token,expires:Date.now()+Number(d.expires_in||3600)*1000};sessionStorage.setItem(SESSION,JSON.stringify(session));
  }catch{loginView('ลิงก์ใช้ไม่ได้หรือหมดอายุ กรุณาขอลิงก์ใหม่');return;}
 }else if(hasError){loginView('ลิงก์ใช้ไม่ได้หรือหมดอายุ กรุณาขอลิงก์ใหม่');return;}
 if(session){dashboardView();await refresh();}
})();
