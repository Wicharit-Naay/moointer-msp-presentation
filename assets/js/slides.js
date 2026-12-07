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
// The edited MP4 carries the approved captions and Thai narration.
const demoVideo = document.getElementById('demo');
const voiceButton = document.getElementById('voiceBtn');
function syncVoiceControl() {
  const on = !demoVideo.muted && demoVideo.volume > 0;
  voiceButton.classList.toggle('on', on);
  voiceButton.setAttribute('aria-pressed', String(on));
  voiceButton.querySelector('span').textContent = on ? 'ปิดเสียงพากย์' : 'เปิดเสียงพากย์';
}
demoVideo.addEventListener('volumechange', syncVoiceControl);
voiceButton.addEventListener('click', () => {
  const wasOn = !demoVideo.muted && demoVideo.volume > 0;
  if (wasOn) demoVideo.muted = true;
  else {
    if (demoVideo.volume === 0) demoVideo.volume = 1;
    demoVideo.muted = false;
    demoVideo.play().catch(() => {});
  }
  syncVoiceControl();
});
syncVoiceControl();
document.getElementById('demoTpl').remove();
}
