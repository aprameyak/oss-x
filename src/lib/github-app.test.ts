import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createAppJwt, githubAppConfigured } from "./github-app";

assert.equal(githubAppConfigured({}), false);
assert.equal(
  githubAppConfigured({
    GITHUB_APP_ID: "1",
    GITHUB_APP_PRIVATE_KEY: "x",
    GITHUB_APP_INSTALLATION_ID: "2",
  }),
  true,
);

const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs1", format: "pem" }).toString();
const jwt = createAppJwt("12345", pem, 1_700_000_000);
const parts = jwt.split(".");
assert.equal(parts.length, 3);
const payload = JSON.parse(
  Buffer.from(parts[1]!, "base64url").toString("utf8"),
) as { iss: string; iat: number; exp: number };
assert.equal(payload.iss, "12345");
assert.equal(payload.iat, 1_700_000_000 - 60);
assert.equal(payload.exp, 1_700_000_000 + 600);

console.log("github-app ok");
