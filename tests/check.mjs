// ตรวจตารางยามและค่าตัวอักษร โดยใช้โค้ดจริงจาก index.html
// รัน: node tests/check.mjs
import { readFileSync } from 'node:fs';
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const code = html.slice(html.indexOf('const YAM_DAY'), html.indexOf('// ระบบจำบริบทสนทนา'));
const { yamAt, ubakongAt, V } = new Function(`${code}; return { yamAt, ubakongAt, V: THAI_CHAR_VALUES };`)();
let bad = 0;
const eq = (name, got, want) => { const ok = got === want; if (!ok) bad++; console.log(ok ? 'ok  ' : 'FAIL', name, got, ok ? '' : `ควรเป็น ${want}`); };
const DAYS = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];
const night = ['15263741', '26374152', '37415263', '41526374', '52637415', '63741526', '74152637'];
const day = ['16427531', '27531642', '31642753', '42753164', '53164275', '64275316', '75316427'];
const uba = ['0000 X - 00 0', '0 0000 X - 00', '00 0 0000 X -', '- 00 0 0000 X', 'X - 00 0 0000', '0000 X - 00 0', '0 0000 X - 00'];
const slots = [0, 1, 2, 3, 4, 5, 6, 7];
DAYS.forEach((n, d) => {
  eq(`อัฐกาลกลางวัน ${n}`, slots.map(i => yamAt(d, i).star).join(''), day[d]);
  eq(`อัฐกาลกลางคืน ${n}`, slots.map(i => yamAt(d, i + 8).star).join(''), night[d]);
  eq(`อุบากอง ${n}`, [0, 1, 2, 3, 4].map(p => ubakongAt(d, p)).join(' '), uba[d]);
});
const sum = s => [...s].reduce((a, c) => a + (V[c] || 0), 0);
eq('สมชาย', sum('สมชาย'), 23);
eq('สำเนียงงาม', sum('สำเนียงงาม'), 40);
// ไพ่ทุกใบต้องมีความหมายกลับหัวของตัวเอง
const cards = [...html.slice(html.indexOf('const DECK_64'), html.indexOf('const YAM_DAY')).matchAll(/\{ id: (\d+),.*? meaning: "([^"]+)"/g)];
const rev = JSON.parse(html.match(/const REVERSED = (\[[\s\S]*?\n    \]);/)[1]);
eq('จำนวนไพ่', cards.length, 64);
eq('ความหมายกลับหัวไม่ซ้ำกัน', new Set(rev).size, 64);
eq('ไม่ซ้ำกับความหมายตั้งตรง', cards.filter(c => rev[c[1] - 1] === c[2]).length, 0);
process.exit(bad ? 1 : 0);
