import assert from "node:assert/strict";
import { filterWatched, parseWatchlist, toggleWatch } from "./watchlist";

assert.deepEqual(parseWatchlist(null), []);
assert.deepEqual(parseWatchlist('["a","b"]'), ["a", "b"]);
assert.deepEqual(parseWatchlist("nope"), []);

assert.deepEqual(toggleWatch(["a"], "b"), ["a", "b"]);
assert.deepEqual(toggleWatch(["a", "b"], "a"), ["b"]);

const repos = [{ id: "1" }, { id: "2" }, { id: "3" }];
assert.deepEqual(filterWatched(repos, ["2"], true), [{ id: "2" }]);
assert.deepEqual(filterWatched(repos, ["2"], false), repos);
assert.deepEqual(filterWatched(repos, [], true), repos);

console.log("watchlist ok");
