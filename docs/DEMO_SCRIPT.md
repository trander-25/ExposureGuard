# English demo script — approximately 2–3 minutes

**0:00 — The problem. Show the opening and load the example.**

“Different tokens. Same hidden risk. Exposure Guard helps you see what your next tokenized real-world-asset trade changes underneath the wrapper.

Portfolio overlap is an established problem. FINRA asks investors to look inside ETFs for holdings they already own, and traditional tools such as Morningstar Stock Intersection already analyze overlap. Tokenized assets add another dimension: different token issuers can reference the same stock.”

**0:25 — The portfolio. Point to its three positions.**

“This is a hypothetical ten-thousand-dollar portfolio: four thousand in NVIDIA xStock, four thousand in Ondo's tokenized SPY ETF, and two thousand in PAX Gold. We enter USD values because tokens can have different unit and share mechanics.

The NVIDIA token is not the only source of NVIDIA exposure. Our dated SPY fund snapshot includes a 5.07 percent NVIDIA holding. That adds two hundred and two dollars eighty of indirect exposure.”

**0:55 — Add capital. Analyze the default $2,000 NVDAon purchase.**

“What if I add two thousand dollars of NVDAon? It is a different token from a different issuer. But CoinMarketCap maps both NVIDIA tokens to the same underlying RWA identity.

Estimated NVIDIA exposure rises from 42.03 percent to 51.69 percent: an increase of 9.66 percentage points. Ondo issuer allocation also rises, from forty to fifty percent. The token list grew, but it did not introduce a new underlying asset.”

**1:25 — Replace position. Analyze $2,000 from NVDAx into NVDAon.**

“Now replace two thousand dollars of NVDAx instead of adding capital. Total value stays ten thousand dollars. NVIDIA exposure stays the same. Ondo allocation rises to sixty percent. Asset diversification and issuer diversification are different dimensions.”

**1:45 — Open explorer and evidence.**

“Every estimate has a contribution breakdown. Here are the direct NVIDIA position and the indirect SPYon contribution.

CMC's RWA map and latest-quotes endpoints supplied actual underlying, token and issuer IDs, plus reference prices. The repository includes successful request code, sanitized responses, timestamps and reported credits. No key reaches the browser.”

**2:05 — Limitations and close.**

“We show the gaps as well. SPY uses a partial snapshot dated December seventh. Undisclosed holdings and unverified mappings remain unresolved. Unreviewed derivative wrappers are not treated as ordinary stock exposure. A local fallback is visibly labelled demo.

Exposure Guard estimates reference exposure; it does not establish ownership, score every risk, recommend investments or execute trades. Before adding another token, understand whether you are adding another underlying exposure.”

## Recording assets

`scripts/capture-demo.mjs` captures actual Chrome screenshots and a silent workflow recording using the local application's real backend. Local WebM and MP4 files are under `docs/demo-recording/exposure-guard-walkthrough.*`. These are visual walkthroughs, not narrated 2–3 minute presentations. Record narration with this script and review the final video before publishing. No video URL is fabricated.

The captured MP4 is **143.8 seconds (2:24)**, verified with ffprobe. Default capture pauses at each product state for narration; `npm run capture:demo -- --quick` skips presentation holds for fast screenshot checks. To convert a new WebM capture to MP4 when ffmpeg is installed:

```
ffmpeg -i docs/demo-recording/exposure-guard-walkthrough.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart docs/demo-recording/exposure-guard-walkthrough.mp4
```
