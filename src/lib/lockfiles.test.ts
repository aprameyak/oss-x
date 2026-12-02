import assert from "node:assert/strict";
import { parsePackageLock, parseRequirementsTxt } from "./lockfiles";

const lock = JSON.stringify({
  packages: {
    "": { version: "1.0.0" },
    "node_modules/lodash": { version: "4.17.21" },
    "node_modules/@scope/pkg": { version: "1.2.3" },
  },
});

const pkgs = parsePackageLock(lock);
assert.equal(pkgs.length, 2);
assert.ok(pkgs.some((p) => p.name === "lodash" && p.version === "4.17.21"));
assert.ok(pkgs.some((p) => p.name === "@scope/pkg"));

const req = parseRequirementsTxt(`
# comment
requests==2.31.0
flask==3.0.0
-e .
`);
assert.equal(req.length, 2);
assert.equal(req[0]?.ecosystem, "PyPI");

assert.deepEqual(parsePackageLock("not-json"), []);

console.log("lockfiles ok");
