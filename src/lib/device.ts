export type HeroMode = "live" | "still";

interface HintedNavigator extends Navigator {
  deviceMemory?: number;
  connection?: { saveData?: boolean; effectiveType?: string };
}

/** True only when WebGL2 runs on real graphics hardware, not a software renderer. */
function hasGraphicsHardware(): boolean {
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer);
  } catch {
    return false;
  }
}

/* For testing, add ?hero=3d, ?hero=3d-settled (skips the entrance) or ?hero=still to the address. */
const forced = () => new URLSearchParams(window.location.search).get("hero") ?? "";
export const isSettled = () => forced() === "3d-settled";

/** Decides between the live 3D cake and the pre-rendered one. */
export function pickHeroMode(): HeroMode {
  if (forced().startsWith("3d")) return "live";
  if (forced() === "still") return "still";

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "still";
  const nav = navigator as HintedNavigator;
  if (nav.connection?.saveData || /(^|-)2g$/.test(nav.connection?.effectiveType ?? "")) return "still";
  if ((nav.deviceMemory ?? 8) < 2 || (nav.hardwareConcurrency ?? 8) < 2) return "still";
  return hasGraphicsHardware() ? "live" : "still";
}
