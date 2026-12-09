import { createClient } from "@sanity/client";
import { createImageUrlBuilder } from "@sanity/image-url";

type SanityRuntimeEnv = {
  VITE_SANITY_PROJECT_ID?: string;
  NEXT_PUBLIC_SANITY_PROJECT_ID?: string;
  VITE_SANITY_DATASET?: string;
  NEXT_PUBLIC_SANITY_DATASET?: string;
  VITE_SANITY_API_VERSION?: string;
  NEXT_PUBLIC_SANITY_API_VERSION?: string;
};

const runtimeEnv: SanityRuntimeEnv =
  typeof import.meta !== "undefined" && typeof import.meta.env !== "undefined"
    ? import.meta.env
    : {};

export const projectId = runtimeEnv.VITE_SANITY_PROJECT_ID ?? runtimeEnv.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "demo-project";
const dataset = runtimeEnv.VITE_SANITY_DATASET ?? runtimeEnv.NEXT_PUBLIC_SANITY_DATASET ?? "production";
const apiVersion = runtimeEnv.VITE_SANITY_API_VERSION ?? runtimeEnv.NEXT_PUBLIC_SANITY_API_VERSION ?? "2024-01-01";

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
});

export const builder = createImageUrlBuilder(client);

export function urlFor(source: any) {
  return builder.image(source);
}
