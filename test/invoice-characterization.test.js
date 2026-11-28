'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function makeOrder(items, coupon) {
  const totals = pricing.computeTotals(items, coupon || '');
  return {
    id: 1,
    date: '05/01/2022',
    customer: 'Test Customer',
    paymentMode: 'cash',
    status: 'completed',
    items: items,
    coupon: coupon || '',
    subtotal: totals.subtotal,
    discount: totals.discount,
    tax: totals.tax,
    total: totals.total
  };
}

test('SAVE10 on mixed 5% HSN items: invoice matches checkout totals and GST', function () {
  const order = makeOrder([
    { id: 1, name: 'Rice', hsn: '1006', price: 640, qty: 1 },
    { id: 4, name: 'Sunflower oil', hsn: '1512', price: 190, qty: 2 }
  ], 'SAVE10');
  const figures = invoice.computeInvoiceFigures(order);
  const html = invoice.render(order);

  assert.equal(order.subtotal, 1020);
  assert.equal(order.discount, 102);
  assert.equal(order.tax, 45.90);
  assert.equal(order.total, 963.90);

  assert.equal(figures.discount, order.discount);
  assert.equal(figures.tax, order.tax);
  assert.equal(figures.cgst, 22.95);
  assert.equal(figures.sgst, 22.95);
  assert.equal(figures.total, order.total);
  assert.deepEqual(figures.rows.map(function (row) { return row.lineTax; }), [28.80, 17.10]);
  assert.match(html, /CGST \+ SGST \(Total GST\)<\/td><td class="r">₹45\.90/);
  assert.match(html, /Invoice Total<\/td><td class="r">₹963\.90/);
});

test('SAVE10 on groundnut oil: invoice applies checkout coupon cap and 5% HSN rate', function () {
  const order = makeOrder([
    { id: 5, name: 'Groundnut oil', hsn: '1508', price: 1120, qty: 2 }
  ], 'SAVE10');
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(order.discount, 150);
  assert.equal(order.tax, 104.50);
  assert.equal(order.total, 2194.50);

  assert.equal(figures.discount, order.discount);
  assert.equal(figures.tax, order.tax);
  assert.equal(figures.total, order.total);
});

test('without a coupon, invoice uses HSN rates for mixed 18% and 5% lines', function () {
  const order = makeOrder([
    { id: 8, name: 'Tea', hsn: '0902', price: 140, qty: 2 },
    { id: 2, name: 'Toor dal', hsn: '0713', price: 165, qty: 2 }
  ]);
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(order.tax, 66.90);
  assert.equal(order.total, 676.90);
  assert.equal(figures.tax, order.tax);
  assert.equal(figures.total, order.total);
});

test('18% HSN items without a coupon match between invoice and checkout', function () {
  const order = makeOrder([
    { id: 8, name: 'Tea', hsn: '0902', price: 140, qty: 1 },
    { id: 12, name: 'Kokum concentrate', hsn: '2106', price: 180, qty: 2 }
  ]);
  const figures = invoice.computeInvoiceFigures(order);

  assert.equal(order.tax, 90);
  assert.equal(order.total, 590);
  assert.equal(figures.tax, 90);
  assert.equal(figures.total, 590);
});
