# Judge Exposure Guard in 60 seconds.

1. Open the deployed demo link supplied in the submission, or run `npm install` then `npm run dev` and open http://localhost:3000.
2. Click **Load example portfolio**. It contains hypothetical $4,000 NVDAx, $4,000 SPYon and $2,000 PAXG positions.
3. In **Your next trade**, leave **Add capital**, **NVDAon · Ondo Assets**, and **$2,000** selected. Click **Analyze transaction**.
4. Read NVIDIA exposure: **42.03% → 51.69%, +9.66 pp**. Exact values before rounding: $4,202.80 → $6,202.80. SPYon already contributes $202.80 through NVIDIA's 5.07% fund weight.
5. Read Ondo allocation: **40% → 50%**. Then choose **Replace position**, retain the NVDAx source and $2,000 amount, and analyze again. NVIDIA remains **42.03%**, total value stays **$10,000**, and Ondo allocation becomes **60%**.
6. Open **Evidence & methodology**. Inspect the actual CMC data state, response/retrieval timestamps, RWA/token/issuer IDs and the dated partial SPY snapshot. In **Exposure explorer → By underlying asset**, expand NVDA to see its direct and indirect sources.

The Fund Top Holdings snapshot is dated **7 December 2026**. It supersedes the older 4 December values in the initial brief. Other undisclosed SPY holdings are 64.21%; two unmapped named constituents remain separately unresolved. Initial resolved portfolio coverage is 72.764%, not full coverage.

If CMC is unavailable, a visible **Demo fixture** label appears and prices remain unavailable. Mathematical scenarios still work from verified identities. The actual recorded API responses remain in `evidence/`; fixtures are never labelled live.
