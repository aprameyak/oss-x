export type LockedPackage = {
  name: string;
  version: string;
  ecosystem: "npm" | "PyPI";
};

type NpmLock = {
  packages?: Record<string, { version?: string }>;
  dependencies?: Record<string, { version?: string }>;
};

export function parsePackageLock(text: string): LockedPackage[] {
  let data: NpmLock;
  try {
    data = JSON.parse(text) as NpmLock;
  } catch {
    return [];
  }

  const out: LockedPackage[] = [];
  const seen = new Set<string>();

  if (data.packages) {
    for (const [key, meta] of Object.entries(data.packages)) {
      if (!key || key === "") continue;
      const name = key.startsWith("node_modules/")
        ? key.slice("node_modules/".length)
        : key;
      if (!name || name.includes("node_modules/")) continue;
      const version = meta.version;
      if (!version) continue;
      const id = `npm:${name}@${version}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ name, version, ecosystem: "npm" });
    }
  } else if (data.dependencies) {
    for (const [name, meta] of Object.entries(data.dependencies)) {
      const version = meta.version?.replace(/^[^0-9]*/, "");
      if (!version) continue;
      const id = `npm:${name}@${version}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ name, version, ecosystem: "npm" });
    }
  }

  return out;
}

export function parseRequirementsTxt(text: string): LockedPackage[] {
  const out: LockedPackage[] = [];
  const seen = new Set<string>();

  for (const lineRaw of text.split(/\r?\n/)) {
    const line = lineRaw.trim();
    if (!line || line.startsWith("#") || line.startsWith("-")) continue;
    const match = line.match(
      /^([A-Za-z0-9_.-]+)\s*==\s*([0-9][A-Za-z0-9._+-]*)/,
    );
    if (!match) continue;
    const name = match[1];
    const version = match[2];
    const id = `PyPI:${name}@${version}`;
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({ name, version, ecosystem: "PyPI" });
  }

  return out;
}
