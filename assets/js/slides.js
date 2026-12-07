/* Builds the system/process slides from data, before app.js wires navigation. */
{
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const FLOWS = [
  {
    no: '01', th: 'ระบบบริหารยอดขายเครือ MSP', en: 'MSP Group Sales Management Automation System',
    goal: 'ทราบยอดขาย การรับเงิน ค่าใช้จ่าย และผลต่างรายสาขา ตามรอบที่สาขาส่งเอกสาร (ใกล้เคียงเรียลไทม์)',
    inputs: ['ใบปิดการขาย POS', 'สลิปฝากเงิน', 'สลิป EDC', 'ถุงเงิน', 'ใบค่าใช้จ่าย'], inLabel: 'พนักงานสาขาส่งเอกสารปิดกะ',
    steps: [
      ['รับเอกสาร', 'ส่งผ่าน Moointer AI (LINE) ช่องทางเดียว แทน Discord', 'Moointer AI'],
      ['จำแนกและอ่าน', 'จำแนก 5 ประเภท อ่านตัวเลข จัดเก็บตามสาขา-วัน-กะ', 'A1'],
      ['กระทบยอดรายกะ', 'ฝากธนาคาร + EDC + ถุงเงิน + ค่าใช้จ่าย เทียบยอดขาย ตรวจซ้ำ ขาด ผิดวัน', 'A2'],
      ['จัดหมวดค่าใช้จ่าย', 'ตามผังบัญชี Formula ตรวจวงเงินและผู้อนุมัติ', 'A3'],
      ['ตรวจและอนุมัติ', 'บุคลากรตรวจเฉพาะรายการยกเว้น หัวหน้าฝ่ายบัญชีอนุมัติ', 'คน'],
      ['นำเข้า Formula', 'สร้างไฟล์นำเข้าและ Excel รายเดือน รออนุมัติก่อนส่งออก', 'A4']
    ],
    outputs: ['Dashboard D1 ยอดขายและค่าใช้จ่ายรายสาขา', 'คลังเอกสารกลาง', 'ไฟล์นำเข้า Formula', 'Excel รายเดือนรายสาขา']
  },
  {
    no: '02', th: 'ระบบบริหารต้นทุนการผลิต', en: 'Production Cost Management Automation System',
    goal: 'ทราบต้นทุนรายชิ้นส่วนพร้อมคำอธิบายผลต่าง เพื่อประกอบการกำหนดราคาจากต้นทุนงวดล่าสุด',
    inputs: ['ฟอร์มการผลิตสุกร', 'ไก่', 'ผัก', 'Repack', 'ค่าใช้จ่ายจาก ERP Plus2022', 'ราคาขาย'], inLabel: 'ฝ่ายผลิตและฝ่ายบัญชี',
    steps: [
      ['รับข้อมูล', 'อัปโหลดเข้าระบบตามรอบ หรือส่งผ่าน Moointer AI แทนไฟล์ Excel หลายไฟล์', 'Moointer AI'],
      ['ตรวจก่อนคำนวณ', 'แถวซ้ำ · ยอดขั้นถัดไปเกินขั้นก่อน · loss ติดลบ · ราคาต่างงวด · ค่ามาตรฐานว่าง', 'A5'],
      ['ปันส่วนต้นทุน', 'เรียกโปรแกรมปันส่วนต้นทุนร่วมและ yield ตามหลักเกณฑ์ที่ตกลง', 'A6'],
      ['ต้นทุนต่อ กก.', 'รายชิ้นส่วน พร้อมอธิบายผลต่างเทียบงวดก่อนและค่ามาตรฐาน', 'A6'],
      ['สอบทาน', 'บัญชีต้นทุนสอบทานและตอบรายการรอยืนยัน', 'คน'],
      ['ปิดงวด', 'ผู้อนุมัติที่ MSP กำหนดยืนยัน ระบบบันทึกเวอร์ชันสูตร', 'คน']
    ],
    outputs: ['Dashboard D2 ต้นทุนรายชิ้นส่วน', 'yield และ loss เทียบค่ามาตรฐาน', 'รายงานต้นทุนต่อ กก. (PDF)']
  },
  {
    no: '03', th: 'ระบบรายงานเชิงบริหาร', en: 'Executive Reporting Automation System',
    goal: 'เห็นผลประกอบการรายบริษัท รายสาขา และรายกลุ่มธุรกิจ หลังตัดรายการระหว่างบริษัท เปรียบเทียบข้ามช่วงเวลาและข้ามสาขา',
    inputs: ['งบทดลองจาก Formula', 'ทุกบริษัท', 'สาขา', 'ฟาร์ม', 'ผังบัญชีและรหัสกลุ่มรายงาน'], inLabel: 'ฝ่ายบัญชีของแต่ละบริษัท',
    steps: [
      ['นำเข้างบทดลอง', 'นำเข้าอัตโนมัติหรืออัปโหลดตามรอบ แทนการลิงก์สูตรข้ามชีต', 'ระบบ'],
      ['รวมและจัดหมวด', 'จัดหมวดตามรหัสกลุ่มรายงาน จัดทำ P&L ม.ค.–ปัจจุบัน', 'A7'],
      ['ตัดรายการระหว่างบริษัท', 'ตามนโยบายที่ MSP กำหนด ตรวจเดือนที่ขาดและรหัสบัญชีใหม่', 'A7'],
      ['สรุปประเด็น', 'เปรียบเทียบข้ามช่วงเวลาและข้ามสาขา ชี้ประเด็นที่ต้องติดตาม', 'A8'],
      ['ตรวจความสมเหตุสมผล', 'ฝ่ายบัญชีตรวจ กระทบยอดบรรทัดรวมกับงบทดลอง ล็อกงวด', 'คน'],
      ['ถาม-ตอบผู้บริหาร', 'ผู้บริหารถามข้อมูลด้วยภาษาธรรมชาติผ่าน LINE', 'A8']
    ],
    outputs: ['Executive Dashboard D3', 'Executive Summary Report (PDF) รายเดือน พร้อม Red Flag', 'ถาม-ตอบผ่าน Moointer AI']
  }
];

const slot = document.getElementById('flowSlot');
FLOWS.forEach((f, idx) => {
  const s = document.createElement('section');
  s.className = 'slide s-flow';
  s.dataset.title = `ระบบ ${f.no} · ${f.th}`;
  const tag = t => t === 'คน' ? '<em class="tg man">บุคลากร</em>' : `<em class="tg${/^A\d/.test(t) ? '' : ' ch'}">${esc(t)}</em>`;
  s.innerHTML = `<header class="hd" data-t="ระบบ ${f.no}"></header>
    <img class="moo rv f" style="--d:300" src="assets/img/moo-inter-logo.webp" alt="หมูอินเตอร์">
    <div class="fl-h"><b class="big rv z">${f.no}</b><div><h3 class="rv l" style="--d:120">${esc(f.th)}</h3><p class="en rv l" style="--d:200">${esc(f.en)}</p></div></div>
    <p class="goal rv" style="--d:300"><span>ผลลัพธ์ต่อผู้บริหาร</span>${esc(f.goal)}</p>
    <div class="io in rv l" style="--d:400"><small>${esc(f.inLabel)}</small>${f.inputs.map(x => `<i>${esc(x)}</i>`).join('')}</div>
    <ol class="steps">${f.steps.map((st, i) => `<li class="rv" style="--d:${550 + i * 150}"><span class="n">${i + 1}</span>${tag(st[2])}<b>${esc(st[0])}</b><p>${esc(st[1])}</p></li>`).join('')}</ol>
    <div class="io out rv r" style="--d:${550 + f.steps.length * 150}"><small>ผลลัพธ์ที่ได้</small>${f.outputs.map(x => `<i>${esc(x)}</i>`).join('')}</div>`;
  slot.before(s);
  if (idx === 0) {
    const d = document.getElementById('demoTpl').content.firstElementChild.cloneNode(true);
    slot.before(d);
  }
});
slot.remove();
{ // subtitles shown in a bar under the video, not over the phone screen
  const v = document.getElementById('demo'), cap = document.getElementById('cap');
  const tr = v && v.textTracks && v.textTracks[0];
  if (tr) {
    tr.mode = 'hidden';
    // voice: the browser's own Thai text-to-speech reads each subtitle (free, no file needed)
    const btn = document.getElementById('voiceBtn'), ss = window.speechSynthesis;
    let voiceOn = false, thVoice = null;
    const pick = () => { const vs = (ss ? ss.getVoices() : []).filter(x => /^th/i.test(x.lang));
      const score = x => (/natural|neural|online/i.test(x.name) ? 4 : 0) + (/premwadee|niwat|achara/i.test(x.name) ? 2 : 0) + (/google/i.test(x.name) ? 1 : 0);
      vs.sort((a, b) => score(b) - score(a)); thVoice = vs[0] || null; };
    if (ss) { pick(); ss.onvoiceschanged = pick; } else btn.hidden = true;
    const NARR = ["เริ่มต้นง่าย ๆ เพียงเปิดห้องแชต มูอินเตอร์ เอไอ ในไลน์ แล้วแตะเมนู เริ่มกะ", "ระบบจะเชื่อมบัญชีไลน์ของพนักงาน เข้ากับสาขาให้โดยอัตโนมัติ", "จากนั้น เลือกเครื่องพีโอเอส ที่ใช้งานในกะนี้", "เลือกชื่อพนักงานและช่วงกะ เพื่อให้ทุกเอกสาร ผูกกับผู้รับผิดชอบ และช่วงเวลาที่ถูกต้อง", "ต่อมา ถ่ายรูปเอกสารปิดกะส่งเข้าแชต ทั้งใบปิดการขาย สลิปอีดีซี และถุงเงิน", "เอไอจะจำแนกประเภทเอกสาร และอ่านตัวเลขให้โดยอัตโนมัติ", "ระบบสรุปยอดให้ตรวจสอบ หากยอดที่ส่งไม่ตรงกับบิล ระบบจะแจ้งเตือนทันที", "หากมีรายการที่ต้องชี้แจง เช่น ยอดคืนเงินสดลูกค้า พนักงานสามารถตอบผ่านแชตได้ทันที", "ทุกตัวเลข ตรวจย้อนกลับไปถึงเอกสารต้นทางได้ ฝ่ายบัญชีจึงตรวจเฉพาะรายการที่ผิดปกติเท่านั้น", "เมื่อข้อมูลครบถ้วนและถูกต้อง กดยืนยันส่งเอกสาร", "พนักงานจะได้รับใบส่งเงินแคชเชียร์ทันที", "ข้อมูลทั้งหมด เข้าสู่แดชบอร์ดของฝ่ายบัญชีและผู้บริหารแบบเรียลไทม์ ทั้งหมดนี้ ใช้เวลาเพียงประมาณสองนาที"];
    const lineFor = c => { const i = Array.prototype.indexOf.call(tr.cues, c); return NARR[i] || c.text; };
    const say = t => { if (!voiceOn || !ss || !t) return; const u = new SpeechSynthesisUtterance(t.replace(/\n/g, ' ')); u.pitch = 1; u.lang = 'th-TH'; if (thVoice) u.voice = thVoice; u.rate = (thVoice && /natural|online/i.test(thVoice.name)) ? 1.05 : 1.0; ss.speak(u); };
    btn.addEventListener('click', () => {
      voiceOn = !voiceOn; btn.classList.toggle('on', voiceOn); btn.setAttribute('aria-pressed', voiceOn);
      btn.querySelector('span').textContent = voiceOn ? 'ปิดเสียงพากย์' : 'เปิดเสียงพากย์';
      if (voiceOn) { if (!thVoice) pick(); const c = tr.activeCues && tr.activeCues[0]; if (c) { ss.cancel(); say(lineFor(c)); } v.play().catch(() => {}); } else if (ss) ss.cancel();
    });
    v.addEventListener('pause', () => { if (ss) ss.cancel(); });
    tr.addEventListener('cuechange', () => { const c = tr.activeCues && tr.activeCues[0]; cap.textContent = c ? c.text : ''; cap.classList.toggle('on', !!c); if (c) say(lineFor(c)); });
    v.addEventListener('seeking', () => { if (ss) ss.cancel(); });
  }
}
document.getElementById('demoTpl').remove();
}
