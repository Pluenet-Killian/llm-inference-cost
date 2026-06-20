// app.js — browser UI. Logic in calc.js, presets in models.js (both reusable
// standalone — see the README and the node --test suite).
import { API_CLASSES, GPU_THROUGHPUT, OVERHEAD_PRESET, LOCAL_PRESET } from './models.js';
import { compare, breakevenTokensPerDay } from './calc.js';

const $ = (id) => document.getElementById(id);
const money = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
const int = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 0 });
const num = (id) => Number($(id).value) || 0;

const overheadDefault = Object.values(OVERHEAD_PRESET).reduce((a, b) => a + b, 0);

function fillSelect(el, items, label, value) {
  el.innerHTML = items.map((it) => `<option value="${it[value]}">${it[label]}</option>`).join('');
}

function recompute() {
  const tokensPerDay = num('volume');
  const opts = {
    pricePerMtok: num('apiPrice'),
    hourlyRate: num('hourly'),
    throughputTokS: num('throughput'),
    utilization: Math.min(Math.max(num('util'), 1), 100) / 100,
    overheadHourly: num('overhead'),
    local: {
      hardwareCost: num('hwCost'),
      amortMonths: num('amort') || 1,
      electricityMonthly: num('elec')
    }
  };

  const r = compare(tokensPerDay, opts);
  const breakeven = breakevenTokensPerDay(opts);

  $('apiCost').textContent = money(r.api);
  $('selfCost').textContent = money(r.selfHost.monthly);
  $('selfGpus').textContent = `${r.selfHost.gpus} GPU`;
  $('localCost').textContent = money(r.local);

  const names = { api: 'the API', 'self-host': 'renting GPUs', local: 'owned hardware' };
  $('verdict').textContent = `Cheapest at this volume: ${names[r.cheapest]}.`;
  $('verdict').dataset.win = r.cheapest;

  $('note').textContent =
    `One GPU serves ~${int(r.selfHost.tokensPerDayPerGpu)} tokens/day at this utilization. ` +
    `Break-even vs the API (1 GPU): ~${int(breakeven)} tokens/day.`;

  // mark the winning card
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('win', c.dataset.opt === r.cheapest));
}

function init() {
  // API class preset -> price field
  fillSelect($('apiClass'), API_CLASSES, 'label', 'pricePerMtok');
  $('apiClass').addEventListener('change', () => { $('apiPrice').value = $('apiClass').value; recompute(); });
  // throughput preset -> field
  fillSelect($('gpuPreset'), GPU_THROUGHPUT, 'label', 'tokS');
  $('gpuPreset').addEventListener('change', () => { $('throughput').value = $('gpuPreset').value; recompute(); });

  $('overhead').value = overheadDefault;
  $('hwCost').value = LOCAL_PRESET.hardwareCost;
  $('amort').value = LOCAL_PRESET.amortMonths;
  $('elec').value = LOCAL_PRESET.electricityMonthly;

  document.querySelector('form').addEventListener('input', recompute);
  recompute();
}

init();
