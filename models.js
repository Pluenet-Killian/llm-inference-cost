// models.js — reference presets for the inference cost calculator.
// Example figures are mid-2026 ballparks (see lecompute.fr/couts/); adjust to
// your own quotes. Currency-neutral — keep every number in one currency.

/** Blended API price tiers, per million tokens (input+output mix). */
export const API_CLASSES = [
  { id: 'premium', label: 'Premium (GPT-class)', pricePerMtok: 9 },
  { id: 'mid', label: 'Mid-range', pricePerMtok: 4 },
  { id: 'light', label: 'Light / small model', pricePerMtok: 0.6 }
];

/** Rough sustained decode throughput references (tokens/s per GPU). */
export const GPU_THROUGHPUT = [
  { id: 'h100-70b-fp8', label: 'H100 · 70B FP8 (batched)', tokS: 2000 },
  { id: 'h100-8b', label: 'H100 · 8B (batched)', tokS: 9000 },
  { id: 'a100-70b', label: 'A100 · 70B (batched)', tokS: 1200 },
  { id: 'b200-70b', label: 'B200 · 70B FP4 (batched)', tokS: 4500 }
];

/**
 * Default itemized operational overhead added on top of the GPU rental rate,
 * per GPU per hour. The article justifies a ~1.85–6.45 /h band; these are the
 * pieces. Edit to your reality — amortized on-call is the big, often-forgotten one.
 */
export const OVERHEAD_PRESET = {
  network_storage: 0.8,
  orchestration: 0.7,
  amortized_oncall: 2.5
};

/** Example owned-hardware profile (a prosumer box, see the article's "local" case). */
export const LOCAL_PRESET = {
  hardwareCost: 2000,
  amortMonths: 36,
  electricityMonthly: 15
};
