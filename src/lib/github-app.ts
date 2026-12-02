import { createSign } from "node:crypto";

export function githubAppConfigured(
  env: Record<string, string | undefined> = process.env,
): boolean {
  return Boolean(
    env.GITHUB_APP_ID &&
      env.GITHUB_APP_PRIVATE_KEY &&
      env.GITHUB_APP_INSTALLATION_ID,
  );
}

function normalizePrivateKey(raw: string): string {
  return raw.includes("\\n") ? raw.replaceAll("\\n", "\n") : raw;
}

export function createAppJwt(
  appId: string,
  privateKeyPem: string,
  nowSec = Math.floor(Date.now() / 1000),
): string {
  const header = Buffer.from(
    JSON.stringify({ alg: "RS256", typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iat: nowSec - 60,
      exp: nowSec + 600,
      iss: appId,
    }),
  ).toString("base64url");
  const data = `${header}.${payload}`;
  const signer = createSign("RSA-SHA256");
  signer.update(data);
  const sig = signer
    .sign(normalizePrivateKey(privateKeyPem))
    .toString("base64url");
  return `${data}.${sig}`;
}

export async function fetchInstallationToken(
  env: Record<string, string | undefined> = process.env,
): Promise<string> {
  const appId = env.GITHUB_APP_ID?.trim();
  const key = env.GITHUB_APP_PRIVATE_KEY;
  const installationId = env.GITHUB_APP_INSTALLATION_ID?.trim();
  if (!appId || !key || !installationId) {
    throw new Error("GitHub App env incomplete");
  }

  const jwt = createAppJwt(appId, key);
  const res = await fetch(
    `https://api.github.com/app/installations/${installationId}/access_tokens`,
    {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${jwt}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "oss-x",
      },
      cache: "no-store",
    },
  );
  if (!res.ok) {
    throw new Error(`installation token failed: ${res.status}`);
  }
  const data = (await res.json()) as { token?: string };
  if (!data.token) throw new Error("installation token missing");
  return data.token;
}
