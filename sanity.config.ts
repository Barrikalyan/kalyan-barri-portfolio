import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./sanity/schemaTypes";

type SanityRuntimeEnv = {
  VITE_SANITY_PROJECT_ID?: string;
  NEXT_PUBLIC_SANITY_PROJECT_ID?: string;
  VITE_SANITY_DATASET?: string;
  NEXT_PUBLIC_SANITY_DATASET?: string;
};

const runtimeEnv: SanityRuntimeEnv =
  typeof import.meta !== "undefined" && typeof import.meta.env !== "undefined"
    ? import.meta.env
    : {};

export default defineConfig({
  name: "portfolio-studio",
  title: "Portfolio Studio",
  projectId: runtimeEnv.VITE_SANITY_PROJECT_ID ?? runtimeEnv.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "demo-project",
  dataset: runtimeEnv.VITE_SANITY_DATASET ?? runtimeEnv.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
});