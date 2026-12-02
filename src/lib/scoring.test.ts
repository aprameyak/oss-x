import assert from "node:assert/strict";
import {
  debtScore,
  freshnessScore,
  loadFlag,
  loadScore,
  urgencyScore,
} from "./scoring";

assert.equal(freshnessScore(0), 100);
assert.equal(freshnessScore(14), 100);
assert.equal(freshnessScore(180), 0);
assert.equal(freshnessScore(200), 0);
assert.equal(freshnessScore(97), 50);

assert.equal(
  debtScore({
    vulns: [{ severity: "critical", count: 1 }],
    outdatedMajors: 0,
  }),
  10,
);
assert.equal(
  debtScore({
    vulns: [
      { severity: "high", count: 2 },
      { severity: "low", count: 3 },
    ],
    outdatedMajors: 1,
  }),
  16,
);
assert.equal(
  debtScore({
    vulns: [{ severity: "critical", count: 20 }],
    outdatedMajors: 50,
  }),
  100,
);

assert.equal(
  loadFlag({ medianFirstResponseDays: 8, openBacklog: 10 }),
  "high",
);
assert.equal(
  loadFlag({ medianFirstResponseDays: 2, openBacklog: 51 }),
  "high",
);
assert.equal(
  loadFlag({ medianFirstResponseDays: 2, openBacklog: 10 }),
  "low",
);

const load = loadScore({
  medianFirstResponseDays: 10,
  openBacklog: 40,
  activeContributors90d: 2,
});
assert.ok(load > 0 && load <= 100);

assert.equal(urgencyScore(100, 0, 100), 45);
assert.equal(urgencyScore(0, 100, 0), 55);
assert.equal(urgencyScore(0, 0, 100), 0);

console.log("scoring ok");
