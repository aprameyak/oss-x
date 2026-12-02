import assert from "node:assert/strict";
import { dependabotToVulnCounts, mergeVulnCounts } from "./dependabot";

const counts = dependabotToVulnCounts([
  { state: "open", security_advisory: { severity: "critical" } },
  { state: "open", security_advisory: { severity: "high" } },
  { state: "dismissed", security_advisory: { severity: "critical" } },
]);
assert.deepEqual(counts, [
  { severity: "critical", count: 1 },
  { severity: "high", count: 1 },
]);

assert.deepEqual(
  mergeVulnCounts(
    [{ severity: "critical", count: 1 }],
    [{ severity: "critical", count: 2 }, { severity: "low", count: 1 }],
  ),
  [
    { severity: "critical", count: 3 },
    { severity: "low", count: 1 },
  ],
);

console.log("dependabot ok");
