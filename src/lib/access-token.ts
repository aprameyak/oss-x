import { cookies } from "next/headers";
import {
  INSTALLATION_COOKIE,
  fetchInstallationToken,
  githubAppConfigured,
  parseInstallationId,
} from "./github-app";

export async function resolveAccessToken(
  sessionToken?: string | null,
): Promise<string | undefined> {
  if (sessionToken) return sessionToken;

  const jar = await cookies();
  const cookieId = parseInstallationId(jar.get(INSTALLATION_COOKIE)?.value);
  if (!githubAppConfigured(process.env, cookieId)) return undefined;

  try {
    return await fetchInstallationToken(process.env, cookieId);
  } catch {
    return undefined;
  }
}
