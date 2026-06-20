// Run with: node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  apiMonthlyCost,
  selfHostMonthlyCost,
  localMonthlyCost,
  breakevenTokensPerDay,
  compare
} from '../calc.js';

// Reference scenario from the article: 5M tokens/day, mid API (4/M), a GPU at
// 3/h + 4/h overhead, 2000 tok/s sustained at 60% utilization.
const opts = { pricePerMtok: 4, hourlyRate: 3, throughputTokS: 2000, utilization: 0.6, overheadHourly: 4 };

test('API monthly cost: 5M tok/day at 4/M = 600/mo', () => {
  assert.equal(apiMonthlyCost(5e6, 4), 600);
});

test('self-host: 1 GPU, 5040/mo at the reference scenario', () => {
  const r = selfHostMonthlyCost(5e6, opts);
  assert.equal(r.gpus, 1);
  assert.equal(r.tokensPerDayPerGpu, 103_680_000);
  assert.equal(r.monthly, 5040);
});

test('at 5M tok/day the API wins big; the GPU is wasted at low utilization', () => {
  const r = compare(5e6, opts);
  assert.equal(r.cheapest, 'api'); // 600 << 5040
});

test('break-even is ~42M tok/day for the reference single GPU', () => {
  assert.equal(Math.round(breakevenTokensPerDay(opts)), 42_000_000);
});

test('past break-even, self-host overtakes the API', () => {
  const r = compare(200e6, opts); // 200M tok/day needs 2 GPUs
  assert.equal(r.selfHost.gpus, 2);
  assert.ok(r.selfHost.monthly < r.api, 'self-host cheaper at high sustained volume');
});

test('owned hardware: amortized capex + electricity', () => {
  const m = localMonthlyCost({ hardwareCost: 2000, amortMonths: 36, electricityMonthly: 15 });
  assert.ok(Math.abs(m - 70.56) < 0.01, `${m}`);
});

test('itemized overhead sums the same as a flat number', () => {
  const flat = selfHostMonthlyCost(5e6, opts).monthly;
  const itemized = selfHostMonthlyCost(5e6, {
    ...opts,
    overheadHourly: { net: 1, storage: 1, orchestration: 1, oncall: 1 }
  }).monthly;
  assert.equal(flat, itemized);
});
