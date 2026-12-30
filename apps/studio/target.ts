const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) throw Error("Set SANITY_STUDIO_PROJECT_ID before starting Studio");
export const target = { projectId, dataset: "review" } as const;
