# Review Exposure Guard in two minutes

Exposure Guard shows the assets and issuers behind tokenized holdings, then previews how new capital changes their concentration. The project is submitted to the Real World Assets (RWA) track of Build with CMC: API Hackathon.

## Project links

- [Live application](https://exposure-guard-flame.vercel.app/)
- [Demo video](https://www.youtube.com/watch?v=IfY7aHAR28g)
- [DoraHacks submission](https://dorahacks.io/build/53880)
- [X/Twitter post](https://x.com/Ramboo2525/status/2130715360404050226)

## Follow the worked example

1. Open the live application. If the backend is starting, the workspace continues automatically when genuine quotes arrive.
2. Click **Reset** to initialize the hypothetical $10,000 allocation from current individual token prices: $4,000 PAX Gold, $3,000 Tether Gold, $2,000 NVIDIA xStock and $1,000 Circle bStocks.
3. Review **Underlying asset**, **Issuer** and **Asset class**. Two gold tokens share one gold reference and together represent 70% gold.
4. Select **NVIDIA Tokenized bStocks (NVDAB)** and enter **$5,000**. The preview brings NVIDIA from 20% to 46.67%, gold from 70% to 46.67%, and bStocks issuer exposure from 10% to 40%. Saved holdings stay unchanged.
5. Click **Simulate investment** for automatic DeepSeek interpretation of the verified comparison. Open **View sources & insight details** to inspect its evidence.
6. Open **Explore** to search real tokens. Use **Add asset** or a holding's edit action to manage your own quantities.
7. Open **Data & API** for actual endpoints, response timestamps and evidence. Open **Methodology** for formulas and coverage limits.

Saved quantities revalue as quotes refresh, so reset immediately before reproducing the initial figures. A returning session can select another NVIDIA wrapper; choose NVDAB explicitly.

## Verify the data and calculations

CoinMarketCap supplies RWA identities, issuer relationships and individual token quotes through GET `/v5/real-world-assets/map` and GET `/v5/real-world-assets/quotes/latest`. The backend authenticates and validates responses; portfolio calculations use those verified inputs.

The initial amounts are hypothetical allocations. Token identities and market prices are real. A $5,000 gold addition produces 80% gold; a zero investment leaves exposure unchanged. Missing or expired prices remain unavailable, with no substitute sample feed. AI failure leaves deterministic results usable when valid CMC data is present.

[Actual API evidence and reproduction](API_INTEGRATION.md#judge-verification) · [Financial methodology](METHODOLOGY.md) · [Recorded engineering checks](HACKATHON-REVIEW.md) · [Completed submission record](HACKATHON-SUBMISSION.md).
