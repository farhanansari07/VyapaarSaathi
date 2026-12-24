# VyapaarSaathi

Marathi / Hindi / Hinglish voice-first navigator that helps a first-time Pune micro food-business owner formalise step by step: Udyam, FSSAI, Maharashtra Shops & Establishment, GST. Prototype for EY Techathon 7.0 (AI for every business).

**Team:** Farhan Ansari (leader), Swaraj Ambawade, Yash Bhalodiya

## Run locally
Open `index.html` in Chrome or Edge. No build or install. If the microphone does not work from a file, serve the folder (`python -m http.server 8000`, then open http://localhost:8000). Typing always works. Browser speech recognition may send audio to the browser vendor.

## Deploy on GitHub Pages
1. Create a repository and push the contents of this folder, so `index.html` is at the root.
2. Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

## Files
| Path | Contents |
| --- | --- |
| `index.html` | Page markup |
| `css/styles.css` | Styles |
| `js/rules.js` | Rule engine, fees, citations |
| `js/parser.js` | Utterance parsing and safe refusal |
| `js/app.js` | UI wiring and built-in test panel |
| `data/*.json` | Readable mirror of rules and citations (not loaded by the app) |
| `tests/rules.test.js` | 13 boundary cases |

## Rules and sources
- FSSAI: Registration up to ₹1.5 crore, State licence above that up to ₹50 crore, Central above ₹50 crore, effective 1 April 2026; basic fee ₹100/year. [FAQ](https://fssai.gov.in/upload/advisories/2026/03/69c6a23234827order_27032026.pdf), [press release](https://fssai.gov.in/docs/latest/press/Press%20Release_FSSAI%20Reforms_130326.pdf)
- Shops Act: intimation below 20 workers, registration at 20 or more, effective 1 October 2025. [Ordinance VIII of 2025](https://bombayhighcourt.gov.in/bhc/libweb/legislation/ordins/2025/2025.08.pdf)
- Udyam: free. [Portal](https://udyamregistration.gov.in/)
- GST: verify or escalate. [Help](https://www.gst.gov.in/help/registration)

The in-app links are in `js/rules.js`.

## Modify a rule
1. Check the official source.
2. Edit `js/rules.js` (values, wording, source, checked date).
3. Search `index.html` and `js/app.js` for the old number; some explanatory text repeats it.
4. Mirror the change in `data/`.
5. Update the tests in both `tests/rules.test.js` and `runTests()` in `js/app.js`.

## Test
`node tests/rules.test.js` should end with `13/13 passing`.

## Limitations
- Keyword parsing, not full language understanding; confirm the extracted facts.
- GST is simplified: above ₹20 lakh shows "likely required, verify". The goods-only ₹40 lakh exemption is not modelled.
- Shops fees and portal steps, and State/Central FSSAI fees, are unverified.
- Re-check the FSSAI annual-fee suspension wording against the regulation before relying on it.
- Maharashtra food businesses only.

**Not legal or tax advice.** Nothing is filed or submitted; outputs are drafts.
