import type { Severity } from "./types";

export type { Severity };

const SEV_WEIGHT: Record<Severity, number> = {
  critical: 10,
  high: 5,
  moderate: 2,
  low: 1,
};

export function freshnessScore(daysSincePush: number): number {
  if (daysSincePush <= 14) return 100;
  if (daysSincePush >= 180) return 0;
  return Math.round(100 * (1 - (daysSincePush - 14) / (180 - 14)));
}

export function debtScore(input: {
  vulns: { severity: Severity; count: number }[];
  outdatedMajors: number;
}): number {
  const weighted = input.vulns.reduce(
    (sum, v) => sum + SEV_WEIGHT[v.severity] * v.count,
    0,
  );
  const raw = weighted + input.outdatedMajors * 3;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function loadScore(input: {
  medianFirstResponseDays: number;
  openBacklog: number;
  activeContributors90d: number;
}): number {
  const people = Math.max(1, input.activeContributors90d);
  const backlogPressure = input.openBacklog / people;
  const responsePart = Math.min(100, input.medianFirstResponseDays * 6);
  const backlogPart = Math.min(100, backlogPressure * 8);
  return Math.round(0.55 * responsePart + 0.45 * backlogPart);
}

export function urgencyScore(debt: number, load: number, freshness: number): number {
  return Math.round(0.45 * debt + 0.35 * load + 0.2 * (100 - freshness));
}

export function loadFlag(input: {
  medianFirstResponseDays: number;
  openBacklog: number;
}): "high" | "low" {
  if (input.medianFirstResponseDays > 7 || input.openBacklog > 50) return "high";
  return "low";
}
