// calc.js — monthly cost of LLM inference: token-billed API vs rented GPUs vs
// owned hardware. Same unit-economics model as
// https://lecompute.fr/couts/cout-inference-llm/
//
// Currency-neutral: pass every rate in ONE currency and results come back in it.
// No dependencies; runs in the browser and in Node.

export const DAYS_PER_MONTH = 30;
export const HOURS_PER_MONTH = 24 * 30;
export const SECONDS_PER_DAY = 86_400;

const sumOverhead = (o) =>
  typeof o === 'object' && o !== null
    ? Object.values(o).reduce((a, b) => a + b, 0)
    : (o || 0);

/** Monthly cost of a token-billed API. */
export function apiMonthlyCost(tokensPerDay, pricePerMtok) {
  return tokensPerDay * DAYS_PER_MONTH * (pricePerMtok / 1e6);
}

/**
 * Monthly cost of renting GPUs and self-hosting.
 * @param {number} tokensPerDay
 * @param {{hourlyRate:number, throughputTokS:number, utilization:number,
 *          overheadHourly?:number|object}} opts
 *        `utilization` in 0..1; `overheadHourly` a number or named line items
 *        (network, storage, orchestration, amortized on-call…) summed.
 * @returns {{gpus:number, tokensPerDayPerGpu:number, overheadHourly:number, monthly:number}}
 */
export function selfHostMonthlyCost(tokensPerDay, opts) {
  const overhead = sumOverhead(opts.overheadHourly);
  const tokensPerDayPerGpu = opts.throughputTokS * opts.utilization * SECONDS_PER_DAY;
  const gpus = Math.max(1, Math.ceil(tokensPerDay / tokensPerDayPerGpu));
  const monthly = gpus * (opts.hourlyRate + overhead) * HOURS_PER_MONTH;
  return { gpus, tokensPerDayPerGpu, overheadHourly: overhead, monthly };
}

/** Monthly cost of owned hardware: amortized capex + electricity. */
export function localMonthlyCost({ hardwareCost, amortMonths, electricityMonthly = 0 }) {
  return hardwareCost / amortMonths + electricityMonthly;
}

/** Tokens/day at which a single rented GPU costs the same as the API. */
export function breakevenTokensPerDay({ hourlyRate, overheadHourly = 0, pricePerMtok }) {
  const oneGpuMonthly = (hourlyRate + sumOverhead(overheadHourly)) * HOURS_PER_MONTH;
  return oneGpuMonthly / (DAYS_PER_MONTH * (pricePerMtok / 1e6));
}

/**
 * Compare all three models at a given volume and return the cheapest.
 * `opts.local` is optional (owned-hardware params).
 */
export function compare(tokensPerDay, opts) {
  const api = apiMonthlyCost(tokensPerDay, opts.pricePerMtok);
  const selfHost = selfHostMonthlyCost(tokensPerDay, opts);
  const local = opts.local ? localMonthlyCost(opts.local) : null;

  const ranked = [
    ['api', api],
    ['self-host', selfHost.monthly],
    ...(local != null ? [['local', local]] : [])
  ].sort((a, b) => a[1] - b[1]);

  return { api, selfHost, local, cheapest: ranked[0][0], ranked };
}
