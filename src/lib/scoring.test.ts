import assert from "node:assert/strict";
import {
  debtScore,
  freshnessScore,
  loadFlag,
  loadScore,
  urgencyScore,
} from "./scoring";

assert.equal(freshnessScore(0), 100);
assert.equal(freshnessScore(180), 0);
assert.ok(freshnessScore(90) > 0 && freshnessScore(90) < 100);

assert.ok(
  debtScore({
    vulns: [{ severity: "critical", count: 1 }],
    outdatedMajors: 0,
  }) >= 10,
);

assert.equal(
  loadFlag({ medianFirstResponseDays: 8, openBacklog: 10 }),
  "high",
);
assert.equal(
  loadFlag({ medianFirstResponseDays: 2, openBacklog: 10 }),
  "low",
);

const u = urgencyScore(80, 40, 20);
assert.ok(u > 50);

const load = loadScore({
  medianFirstResponseDays: 10,
  openBacklog: 40,
  activeContributors90d: 2,
});
assert.ok(load > 0);

console.log("scoring ok");
