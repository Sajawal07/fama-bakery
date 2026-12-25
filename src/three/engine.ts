/** Entry point of the separately loaded 3D bundle. See loadEngine.ts. */
import { createBakeryScene } from "./createBakeryScene";

globalThis.bakeryEngine = { createBakeryScene };
