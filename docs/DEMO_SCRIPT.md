# ExposureGuard AI — English demo script, approximately 2–3 minutes

**0:00 — Show the opening.**

“Different tokens do not necessarily mean different financial exposure. ExposureGuard AI reveals hidden dependencies across tokenized real-world assets before users make their next trade. Traditional portfolio tools already analyze overlapping holdings. We apply that idea to tokenized identities, issuer allocation and pre-trade decisions.”

**0:20 — Review the Starter portfolio.**

“This is a hypothetical ten-thousand-dollar portfolio: three thousand in NVIDIA xStock, two thousand in Tesla xStock, and five thousand in PAX Gold. CoinMarketCap verifies the token, underlying and issuer relationships. The two stocks are different assets, but share one issuer.

Positions use explicit USD notional or a quantity multiplied by a current individual token quote. No wallet or real holdings are claimed.”

**0:45 — Analyze the default $2,000 NVDAon new-capital purchase.**

“Now add two thousand dollars of NVIDIA's Ondo token. Our backend recalculates the complete portfolio. NVIDIA exposure rises from thirty percent to about forty-one point six seven percent, an increase of eleven point six seven percentage points.

Reference assets stay at three, while known issuers increase from two to three. The existing Backed issuer allocation falls from fifty to about forty-one point six seven percent. Adding an issuer did not add a different underlying stock.”

**1:15 — Review the provider disclosure; select Generate insights.**

“DeepSeek Flash receives only this relevant hypothetical portfolio, deterministic metrics and source evidence. It explains the trade-off; it does not calculate the authoritative numbers or decide what to buy.

Optional investigation lets Flash select a small set of read-only tools. The execution record shows actual completed calls. There is no shell, arbitrary URL, wallet, other-session access or trading capability.”

**1:45 — Open a finding's evidence and trusted metrics.**

“Each important figure resolves a backend metric ID. Citations must belong to this snapshot and be relevant to the calculation. Here are the source fields, timestamps and formula behind a finding.

Valid citations establish lineage, not proof of every interpretation. If a model returns invalid references or malformed output, we reject it and try only one bounded repair. AI failure leaves the deterministic analysis available.”

**2:10 — Select an issuer node on the exposure map.**

“This issuer connects both NVIDIA and Tesla positions. Underlying and issuer diversification are distinct. Asset-category and known concentration measures add context, while unsupported chain/platform data remain unknown.

The original ETF example also remains available. Its SPY look-through is deliberately partial: undisclosed and unmapped holdings retain unresolved value. ExposureGuard estimates reference exposure, not legal ownership, default probability or every investment risk.”

**2:35 — Close.**

“Before adding another token, see what exposure you are actually adding.”

## Recording assets

The existing recording predates the compact commercial workspace. Current screenshots are in docs/screenshots/final-*.png and commercial-ai-*.png; the capture script has been updated for the new components and disclosure controls. Run it again when preparing a new video upload.

The production AI walkthrough is docs/demo-recording/exposureguard-ai-walkthrough.mp4 (129.72 seconds, also saved as WebM). It shows an actual CMC/DeepSeek browser workflow without provider mocks. The original deterministic walkthrough remains in docs/demo-recording/exposure-guard-walkthrough.* (143.8 seconds). The AI capture script is scripts/capture-ai-demo.mjs; run with --record for paced recording, otherwise it captures screenshots and live evidence quickly. Recordings are local and ignored by Git; no video URL is fabricated. The scripts produce silent video; add/review narration using this script before publishing.

```
node scripts/capture-ai-demo.mjs --record
ffmpeg -i docs/demo-recording/exposureguard-ai-walkthrough.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart docs/demo-recording/exposureguard-ai-walkthrough.mp4
```
