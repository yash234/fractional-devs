import { target } from "./target";
import { defineCliConfig } from "sanity/cli";
export default defineCliConfig({
  api: target,
  typegen: {
    path: "../../packages/content/query.ts",
    schema: "./schema.json",
    generates: "../../packages/content/sanity.generated.ts",
  },
});
