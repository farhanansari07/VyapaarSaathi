// Run: node tests/rules.test.js   (no packages needed)
const assert = require("node:assert");
const { fssaiTier, shopsPath, gstPath } = require("../js/rules.js");
const { parseUtterance } = require("../js/parser.js");
const sample = { turnover: 600000, interstate: false, ecom: false };
const cases = [
  ["Exactly ₹1.5 crore → Registration", () => fssaiTier(15000000).key === "registration"],
  ["₹1.5 crore + ₹1 → State licence", () => fssaiTier(15000001).key === "state"],
  ["Exactly ₹50 crore → State licence", () => fssaiTier(500000000).key === "state"],
  ["Above ₹50 crore → Central licence", () => fssaiTier(500000001).key === "central"],
  ["Stale ₹12 lakh guard (₹6,00,000 and ₹12,00,001)", () => fssaiTier(600000).key === "registration" && fssaiTier(1200001).key === "registration"],
  ["Missing turnover → no tier guessed", () => fssaiTier(null).key === "unknown"],
  ["19 workers → intimation", () => shopsPath(19).key === "intimation"],
  ["20 workers → registration", () => shopsPath(20).key === "registration"],
  ["10 workers → still intimation", () => shopsPath(10).key === "intimation"],
  ["Sample persona GST → not yet", () => gstPath(sample).key === "notyet"],
  ["E-commerce below threshold → escalate", () => gstPath({ ...sample, ecom: true }).key === "escalate"],
  ["Non-Maharashtra / non-food → refusal", () => !!parseUtterance("Mala Delhi madhe kapdyancha business suru karaycha aahe").refusal],
  ["Hinglish extraction", () => {
    const p = parseUtterance("I run a bakery from a rented shop in Pune, 12 workers, turnover 2 crore, selling online");
    return p.type === "bakery" && p.employees === 12 && p.turnover === 20000000 && p.ecom === true;
  }]
];
let passed = 0;
for (const [name, check] of cases) {
  try { assert.ok(check()); passed++; console.log("PASS  " + name); }
  catch (e) { console.log("FAIL  " + name); }
}
console.log(`\n${passed}/${cases.length} passing`);
process.exit(passed === cases.length ? 0 : 1);
