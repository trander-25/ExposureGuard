# Exposure Guard demo walkthrough

Watch the [published demo video](https://www.youtube.com/watch?v=IfY7aHAR28g) for an English-narrated walkthrough with English subtitles. It records the local production app using actual CoinMarketCap and DeepSeek responses. The initial portfolio is a hypothetical allocation valued with real token quotes.

## Project links

- [Live application](https://exposure-guard-flame.vercel.app/)
- [Demo video](https://www.youtube.com/watch?v=IfY7aHAR28g)
- [DoraHacks submission](https://dorahacks.io/build/53880)
- [X/Twitter post](https://x.com/Ramboo2525/status/2130715360404050226)

The project is submitted to the **Real World Assets (RWA)** track of **Build with CMC: API Hackathon**.

## Demo sequence

The approximately 90-second walkthrough explains the product through these actions:

| Time | Screen or action | Explanation |
|---|---|---|
| 0:00–0:08 | Portfolio overview | Different token names can hide the same underlying exposure |
| 0:08–0:20 | Gold holdings and dimension tabs | PAX Gold and Tether Gold together represent 70% gold; underlying, issuer and class views answer different questions |
| 0:20–0:30 | Select NVDAB, enter $5,000 and simulate | Preview new capital without changing saved holdings |
| 0:30–0:41 | Before/after comparison | NVIDIA rises from 20% to 46.7%, tying gold while the largest allocation falls |
| 0:41–0:51 | Actual DeepSeek interpretation | AI explains the verified market snapshot and calculated comparison |
| 0:51–0:59 | Search gold in Explore | Real token results identify underlying assets and issuers |
| 0:59–1:06 | Open a holding's quantity editor and cancel | Edit or preserve browser-saved holdings |
| 1:06–1:20 | Data & API | Inspect CMC map and latest quotes endpoints, timestamps and actual response evidence |
| 1:20–1:28 | Return to Portfolio | Concentration measures exposure; it does not establish investment safety or execute trades |

Timing is approximate. Quotes can change while saved quantities stay the same, so the portfolio value can move during the walkthrough.

## Reproduce the worked example

1. Open the live application or run the local setup in [README](../README.md#run-locally).
2. Allow the market service to start, then click **Reset** for the hypothetical $10,000 allocation.
3. Select **NVIDIA Tokenized bStocks (NVDAB)** explicitly and enter **$5,000**. Returning sessions can select another NVIDIA wrapper.
4. Review NVIDIA at 46.67%, gold at 46.67%, and bStocks issuer exposure at 40% in the initial example.
5. Click **Simulate investment** for automatic DeepSeek interpretation. Its sources refer to the same verified comparison.
6. Open Explore, the quantity editor, Data & API and Methodology to inspect the rest of the workflow.

For additional financial checks, selecting XAUt with $5,000 raises gold to 80%; entering zero leaves exposure unchanged. AI failure preserves the deterministic comparison when valid CMC data is present. Genuine delayed-data and unavailable states remain visible.

## Recording scope

The published walkthrough uses actual provider responses, with no replayed market data or fabricated AI report. Raw recordings and production work files stay outside Git. Earlier [recording evidence](../evidence/release-demo-recording.json) documents a historical capture, while the public video above is the submission demo.

[Judge guide](JUDGE_GUIDE.md) · [Completed submission record](HACKATHON-SUBMISSION.md) · [Current public screenshots](screenshots/deployment/).
