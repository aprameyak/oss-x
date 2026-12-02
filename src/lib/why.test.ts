import assert from "node:assert/strict";
import { whyLine } from "./why";

assert.match(
  whyLine({
    criticalCount: 2,
    topSeverity: "critical",
    medianFirstResponseDays: 1,
    openBacklog: 0,
    daysSincePush: 3,
    outdatedMajors: 0,
  }),
  /critical/,
);

assert.equal(
  whyLine({
    criticalCount: 0,
    topSeverity: null,
    medianFirstResponseDays: 2,
    openBacklog: 1,
    daysSincePush: 5,
    outdatedMajors: 0,
  }),
  "quiet",
);

console.log("why ok");
