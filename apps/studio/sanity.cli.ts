import { defineCliConfig } from "sanity/cli";
export default defineCliConfig({
  api: { projectId: process.env.SANITY_STUDIO_PROJECT_ID, dataset: "review" },
  typegen: {
    path: "../../packages/content/query.ts",
    schema: "./schema.json",
    generates: "../../packages/content/sanity.generated.ts",
  },
});
