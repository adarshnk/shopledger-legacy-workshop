'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const orders = require('../lib/orders');
const ledger = require('../lib/ledger');

function orderFixture() {
  return {
    orders: [
      { id: 1004, date: '30/01/2022', status: 'completed' },
      { id: 1001, date: '28/12/2021', status: 'completed' },
      { id: 1008, date: '15/03/2022', status: 'completed' },
      { id: 1007, date: '04/03/2022', status: 'pending' }
    ]
  };
}

test('order history lists the newest order date first', function () {
  const result = orders.list(orderFixture(), { status: 'all' });

  assert.deepEqual(result.map(function (order) { return order.id; }), [1008, 1007, 1004, 1001]);
});

test('order history date range includes only orders in the inclusive range', function () {
  const result = orders.list(orderFixture(), {
    status: 'all',
    from: '2022-01-01',
    to: '2022-01-31'
  });

  assert.deepEqual(result.map(function (order) { return order.id; }), [1004]);
});

test('string settlement amount is added numerically and recalculates balance', function () {
  const customer = {
    id: 1,
    name: 'Meera Joshi',
    openingBalance: 450,
    totalBilled: 1982.01,
    totalSettled: 1200,
    balance: 1232.01
  };
  const db = {
    customers: [customer],
    settlements: [],
    nextSettlementId: 501
  };

  const result = ledger.recordSettlement(db, 1, '500', 'upi', 'Test settlement');

  assert.equal(result.ok, true);
  assert.equal(customer.totalSettled, 1700);
  assert.equal(customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});
