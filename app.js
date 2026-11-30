// ===== ตั้งค่า: แก้แค่ 2 บรรทัดนี้ =====
const SHOP_NAME = 'ร้านดีลคุ้ม';
const SHEET_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vTnY0RJ0ELCxBd5SxdSokTuT-vYjrhnOjXP5rYIGfWY65FdCSIyKF9kn_-hPpG1KIygDXsm9f6TuhDe/pub?output=csv'; // วางลิงก์ CSV จาก Google Sheet (ไฟล์ > แชร์ > เผยแพร่ไปยังเว็บ) ระหว่าง ''
// =====================================

export function parseCSV(text) {
  const rows = [];
  let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some(c => c.trim())) rows.push(row);
      row = [];
    } else cell += ch;
  }
  row.push(cell);
  if (row.some(c => c.trim())) rows.push(row);
  return rows;
}

const isHttp = s => /^https?:\/\//i.test(s);

export function toProducts(rows) {
  return rows.slice(1)
    .map(([name = '', price = '', link = '', image = '']) => ({
      name: name.trim(), price: price.trim(), link: link.trim(), image: isHttp(image.trim()) ? image.trim() : '',
    }))
    .filter(p => isHttp(p.link)) // sheet is user-typed: never render non-http links (javascript: etc.)
    .reverse();
}

function formatPrice(p) {
  return /^[\d,.]+$/.test(p) ? '฿' + p : p;
}

function card(p) {
  const a = document.createElement('a');
  a.className = 'card';
  a.href = p.link;
  a.target = '_blank';
  a.rel = 'noopener sponsored';

  const img = document.createElement('img');
  img.alt = p.name;
  img.loading = 'lazy';
  img.src = p.image || 'placeholder.svg';
  img.onerror = () => { img.onerror = null; img.src = 'placeholder.svg'; };

  const name = document.createElement('h2');
  name.textContent = p.name || 'สินค้าแนะนำ';
  const row = document.createElement('div');
  row.className = 'row';
  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = formatPrice(p.price);
  const btn = document.createElement('span');
  btn.className = 'btn';
  btn.textContent = 'ดูใน Shopee';
  row.append(price, btn);

  a.append(img, name, row);
  return a;
}

async function main() {
  document.title = SHOP_NAME;
  document.getElementById('shop').textContent = SHOP_NAME;
  const list = document.getElementById('list');
  const status = document.getElementById('status');
  try {
    const res = await fetch(SHEET_CSV_URL || 'sample.csv', { cache: 'no-store' });
    if (!res.ok) throw new Error(res.status);
    const products = toProducts(parseCSV(await res.text()));
    list.replaceChildren(...products.map(card));
    status.textContent = products.length ? '' : 'ยังไม่มีสินค้า แวะมาใหม่เร็ว ๆ นี้นะ';
  } catch {
    status.textContent = 'โหลดรายการสินค้าไม่ได้ ลองรีเฟรชหน้านี้อีกครั้ง';
  }
}

if (typeof document !== 'undefined') main();
