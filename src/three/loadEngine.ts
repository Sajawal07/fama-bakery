import type { createBakeryScene } from "./createBakeryScene";
import engineUrl from "./engine?worker&url";

declare global {
  // eslint-disable-next-line no-var
  var bakeryEngine: { createBakeryScene: typeof createBakeryScene } | undefined;
}

let pending: Promise<typeof createBakeryScene> | null = null;

/**
 * Loads Three.js and the hero scene on demand.
 *
 * Three.js is most of this site's JavaScript, and phones that show the still cake never need it.
 * The single-file build folds ordinary dynamic imports into index.html, so the 3D code is emitted
 * through Vite's worker pipeline, which always writes a separate file. It is then run on the page
 * like any other script. No worker is started.
 */
export function loadEngine(): Promise<typeof createBakeryScene> {
  pending ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    if (import.meta.env.DEV) script.type = "module";
    script.src = engineUrl;
    script.async = true;
    script.onload = () => {
      if (globalThis.bakeryEngine) resolve(globalThis.bakeryEngine.createBakeryScene);
      else reject(new Error("The 3D engine did not start"));
    };
    script.onerror = () => {
      pending = null;
      reject(new Error("The 3D engine could not be downloaded"));
    };
    document.head.append(script);
  });
  return pending;
}

/** Fetched alongside the engine rather than after it, so the cake appears sooner. */
export async function loadModel(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Model request failed: ${response.status}`);
  return response.arrayBuffer();
}
