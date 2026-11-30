import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, toProducts } from './app.js';

test('quoted cells keep commas and quotes', () => {
  assert.deepEqual(parseCSV('a,"b, ""c""",d'), [['a', 'b, "c"', 'd']]);
});

test('CRLF and blank lines give no empty rows', () => {
  assert.deepEqual(parseCSV('a,b\r\n\r\nc,d\r\n\r\n'), [['a', 'b'], ['c', 'd']]);
});

test('header dropped, newest (last row) first', () => {
  const rows = [
    ['ชื่อสินค้า', 'ราคา', 'ลิงก์', 'รูป'],
    ['เก่า', '10', 'https://s.shopee.co.th/a', ''],
    ['ใหม่', '20', 'https://s.shopee.co.th/b', 'https://cf.shopee.co.th/x.jpg'],
  ];
  assert.deepEqual(toProducts(rows), [
    { name: 'ใหม่', price: '20', link: 'https://s.shopee.co.th/b', image: 'https://cf.shopee.co.th/x.jpg' },
    { name: 'เก่า', price: '10', link: 'https://s.shopee.co.th/a', image: '' },
  ]);
});

test('rows without a safe http(s) link are skipped', () => {
  const rows = [['h'], ['ไม่มีลิงก์', '1', '', ''], ['แฮก', '1', 'javascript:alert(1)', ''], ['ok', '1', ' https://x.co ', '']];
  assert.deepEqual(toProducts(rows).map(p => p.name), ['ok']);
});

test('non-http image becomes empty (placeholder)', () => {
  assert.equal(toProducts([['h'], ['a', '1', 'https://x.co', 'data:evil']])[0].image, '');
});
