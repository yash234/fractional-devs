import { spawnSync } from "node:child_process";
import { target } from "./target.ts";
if (!/^[a-z0-9-]*$/.test(target.projectId) || target.projectId === "localcheck" || target.dataset !== "review")
  throw Error("Unexpected project or dataset");
const sanity = (args, inspect = false) => {
  const result = spawnSync("sanity", args, {
    stdio: inspect ? "pipe" : "inherit",
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (result.error) throw result.error;
  if (result.status !== 0 && !inspect) process.exit(result.status ?? 1);
  return result;
};
console.log("Checking the configured Sanity project");
const check = () =>
  sanity(["datasets", "list", "--project", target.projectId, "--json"], true);
let datasets = check();
if (datasets.status !== 0 && !process.env.SANITY_AUTH_TOKEN) {
  sanity(["login"]);
  datasets = check();
}
if (datasets.status !== 0)
  throw Error("Cannot read Fractional Devs datasets. Confirm account access.");
const list = JSON.parse(datasets.stdout);
const entries = Array.isArray(list) ? list : list.datasets;
if (!entries?.some((d) => d.name === target.dataset && d.aclMode === "public"))
  throw Error("Expected public review dataset");
sanity(["schemas", "validate"]);
if (!process.argv.includes("--check"))
  sanity(["schemas", "deploy", "--workspace", "default"]);
