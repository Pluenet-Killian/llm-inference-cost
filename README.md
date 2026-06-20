# LLM Inference Cost Calculator

Compare the **monthly cost of serving an LLM** three ways — a token-billed
**API**, **rented GPUs** you self-host, and **hardware you own** — with the two
variables that actually decide it: sustained utilization and the overhead on top
of the sticker rental rate. No build, no dependencies, no tracking.

The standalone, open-source version of the calculator on
**[LeCompute](https://lecompute.fr/couts/cout-inference-llm/)**.

- **Run it:** open `index.html` in any browser, or serve the folder (GitHub Pages).
- **Use one currency** throughout — the math is currency-neutral.

## Why a calculator and not a price

The headline GPU hourly rate is the number people compare. It's the wrong one.
Two things move the break-even far more:

- **Sustained utilization.** A GPU at 10% load costs ~10× per token vs one at
  90%. Renting a GPU you keep half-idle loses to the API almost every time.
- **Overhead.** The sticker rental rate isn't the cost. Add network, storage,
  orchestration, and amortized on-call — often another 1.85–6.45 per GPU-hour.

So below roughly **10M tokens/day of sustained traffic**, the API usually wins;
above it, self-hosting at high utilization pulls ahead. This tool finds your
exact crossover.

## The model

| Option | Formula |
|--------|---------|
| **API** | `tokens/day × 30 × price_per_Mtok / 1e6` |
| **Rented** | `ceil(volume / (throughput × util × 86400)) × (rental + overhead) × 24 × 30` |
| **Owned** | `capex / amort_months + electricity` |

## Use it in code

`calc.js` is a dependency-free ES module (browser + Node):

```js
import { compare, breakevenTokensPerDay } from './calc.js';

const opts = {
  pricePerMtok: 4,        // API price per million tokens
  hourlyRate: 3,          // GPU rental per hour
  throughputTokS: 2000,   // sustained tokens/s per GPU
  utilization: 0.6,       // 0..1
  overheadHourly: 4,      // per GPU/hour (number, or {net, storage, oncall…})
  local: { hardwareCost: 2000, amortMonths: 36, electricityMonthly: 15 }
};

compare(5_000_000, opts);          // { api, selfHost:{gpus, monthly}, local, cheapest }
breakevenTokensPerDay(opts);       // ~42,000,000 tokens/day for one rented GPU
```

Presets (API tiers, GPU throughput refs, overhead line items) live in `models.js`.

## Tests

```bash
node --test
```

Pins the worked numbers (API 600/mo and self-host 5040/mo at the reference
scenario, ~42M tok/day break-even, owned-hardware amortization).

## Limitations

- Throughput and utilization are yours to estimate — they dominate the result.
  See [the VRAM calculator](https://github.com/Pluenet-Killian/vram-llm-calculator)
  for sizing and the article for sustained-throughput guidance.
- The "owned" model assumes a single box; at scale, model it as rented capacity.
- Prices move weekly — pull live EU GPU rates from
  [lecompute-benchmarks](https://github.com/Pluenet-Killian/lecompute-benchmarks).

## Related

- The article: <https://lecompute.fr/couts/cout-inference-llm/>
- VRAM calculator: <https://github.com/Pluenet-Killian/vram-llm-calculator>
- Open datasets: <https://github.com/Pluenet-Killian/lecompute-benchmarks>

## License

MIT — see [LICENSE](LICENSE).
