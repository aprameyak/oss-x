import type { Severity } from "./types";

export function whyLine(input: {
  criticalCount: number;
  topSeverity: Severity | null;
  medianFirstResponseDays: number;
  openBacklog: number;
  daysSincePush: number;
  outdatedMajors: number;
}): string {
  if (input.criticalCount > 0) {
    return input.criticalCount === 1
      ? "1 critical advisory"
      : `${input.criticalCount} critical advisories`;
  }
  if (input.topSeverity === "high") {
    return "high severity deps";
  }
  if (input.medianFirstResponseDays > 7) {
    return `first response ~${Math.round(input.medianFirstResponseDays)}d`;
  }
  if (input.openBacklog > 50) {
    return `${input.openBacklog} open issues/prs`;
  }
  if (input.daysSincePush > 90) {
    return `no push in ${input.daysSincePush}d`;
  }
  if (input.outdatedMajors > 0) {
    return `${input.outdatedMajors} major bump${input.outdatedMajors === 1 ? "" : "s"} behind`;
  }
  return "quiet";
}
