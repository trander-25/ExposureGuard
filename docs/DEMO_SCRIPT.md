# Exposure Guard — current release demo

This script describes the current four-position release. Record the real app with configured providers. The recording is silent; review narration and actual numbers before publishing. Prices and available tokens change.

Before recording, open the primary production URL, allow the market service to start, and confirm a recent CMC response. Use Reset to restore the initial allocation, then explicitly select **NVIDIA Tokenized bStocks (NVDAB)** and enter **$5,000**. A returning session can retain another wrapper. Saved quantities revalue as quotes change, so reset immediately before the worked example. Do not hide an actual delayed-data warning in the recording.

## Walkthrough and English narration

1. **Portfolio overview (0:00–0:25).** “Exposure Guard shows the financial assets behind tokenized holdings. This hypothetical $10,000 portfolio starts with $4,000 PAX Gold, $3,000 Tether Gold, $2,000 NVIDIA xStock and $1,000 Circle bStocks. Prices and token relationships come from CoinMarketCap. Different gold tokens still mean 70% gold exposure.”
2. **Change the exposure dimension (0:25–0:40).** “Underlying assets, issuers and asset classes answer different questions. Token count alone does not establish diversification.”
3. **Simulate $5,000 NVIDIA bStocks (0:40–1:10).** “This adds new capital without changing saved holdings. Gold and NVIDIA tie at 46.7%; bStocks issuer exposure becomes 40%. The largest underlying allocation falls from 70% to 46.7%. Lower concentration does not establish investment safety.”
4. **Automatic interpretation (1:10–1:30).** Click Simulate investment. “DeepSeek interprets the already calculated comparison automatically. Sources identify the actual snapshot and relevant evidence. If AI is unavailable, the calculated comparison and deterministic insight remain usable.” Show the actual result or its honest error state; never substitute canned output.
5. **Gold and zero (1:30–1:50).** Select XAUt with $5,000: gold becomes 80%. Set amount to zero: every exposure remains unchanged. “A different wrapper can increase the same underlying exposure.”
6. **Edit and explore (1:50–2:15).** Edit a quantity and Undo. Open Explore, filter Circle/bStocks and choose Simulate. “Holdings store quantities; fresh individual token quotes revalue them. Explore uses real token identities to populate a candidate.”
7. **Evidence and methodology (2:15–2:35).** Open Data & API, then Methodology. Use the section navigation. “These pages show the implemented endpoints, response timestamps, formulas and gaps. Fund reference exposure does not imply full constituent coverage, and issuer metadata does not verify reserves or legal ownership.”
8. **Close.** “See what exposure you are adding before your next investment.”

The capture script runs a shorter paced version of these interactions. Timing is approximate and includes actual provider latency.

## Generate local assets

```powershell
npm run build
npm start -- --port 3001
# In another terminal:
npm run capture:demo
node scripts/capture-release-demo.mjs
ffmpeg -y -i docs/demo-recording/exposure-guard-release.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart docs/demo-recording/exposure-guard-release.mp4
```

Current screenshots: [release captures](screenshots/release/).
Current video: local ignored files `docs/demo-recording/exposure-guard-release.webm` and `.mp4`; recording evidence is in `evidence/release-demo-recording.json`.
The video uses actual CMC and DeepSeek calls, no replayed provider data or fabricated frames. No uploaded video URL is claimed. Earlier recordings and screenshot sets describe historical builds.
