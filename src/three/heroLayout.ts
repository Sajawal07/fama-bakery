/**
 * Shared composition for the hero.
 *
 * The live WebGL scene and the still-image fallback both read this file, so the
 * cake and every floating piece sit in the same place whichever one is showing.
 * No Three.js imports here: the fallback must stay tiny.
 */
import data from "./heroLayout.json";

export type Vec3 = [number, number, number];

export interface Placement {
  pos: Vec3;
  /** Degrees. */
  rot: Vec3;
  scale: number;
}

export interface Floater extends Placement {
  id: string;
  asset: string;
  /** Standing on the plinth instead of floating. */
  rest?: boolean;
  bob?: number;
  speed?: number;
  /** How far it drifts up as the hero scrolls away. */
  lift?: number;
}

export interface HeroFrame {
  compact: boolean;
  /** World units visible from top to bottom of the hero. */
  viewHeight: number;
  /** Where the cake sits, as a fraction of the hero box. */
  anchorX: number;
  anchorY: number;
}

export const CAMERA = data.camera;
export const SLICE = data.slice as unknown as Record<"wide" | "compact", Placement>;
export const FLOATERS: Record<"wide" | "compact", Floater[]> = {
  wide: data.wide as unknown as Floater[],
  compact: data.compact as unknown as Floater[],
};

/** Cake, stand and name plaque, bottom to top, in world units. */
const CAKE_BOTTOM = -0.72;
const CAKE_TOP = 1.82;
const DEG = Math.PI / 180;

/** The words sit beside the cake from this width up. Matches `min-[56rem]` in Hero.tsx. */
export const WIDE_FROM = 896;

/** What the text leaves free, in pixels from the hero's top left corner. */
export interface ClearSpace {
  /** Right edge of the headline and intro. */
  left: number;
  /** Below the intro, above the buttons. Only used when everything is stacked. */
  top: number;
  bottom: number;
}

/** Fits the cake into the space the words leave, whatever the screen or font size. */
export function heroFrame(width: number, height: number, clear: ClearSpace): HeroFrame {
  if (width >= WIDE_FROM) {
    const viewHeight = Math.max(3.72, 5.7 / (width / height));
    const cakeRadius = (1.06 * height) / viewHeight;
    const anchorX = Math.min(0.745, Math.max(0.68, (clear.left + 22 + cakeRadius) / width));
    return { compact: false, viewHeight, anchorX, anchorY: 0.51 };
  }
  const { top, bottom } = clear;
  const band = Math.max(180, bottom - top);
  const unit = Math.min(width / 2.86, band / (CAKE_TOP - CAKE_BOTTOM));
  const middle = (CAKE_TOP + CAKE_BOTTOM) / 2;
  const anchorPx = (top + bottom) / 2 + (middle - CAMERA.targetY) * unit;
  return { compact: true, viewHeight: height / unit, anchorX: 0.5, anchorY: anchorPx / height };
}

export const cameraDistance = (viewHeight: number) => viewHeight / 2 / Math.tan((CAMERA.fov / 2) * DEG);

/** Projects a world position to hero pixels with the same lens the WebGL camera uses. */
export function project([x, y, z]: Vec3, frame: HeroFrame, width: number, height: number) {
  const e = CAMERA.elevation * DEG;
  const d = cameraDistance(frame.viewHeight);
  const dy = y - CAMERA.targetY;
  const depth = d - (z * Math.cos(e) + dy * Math.sin(e));
  const unit = (height / frame.viewHeight) * (d / depth);
  return {
    left: frame.anchorX * width + x * unit,
    top: frame.anchorY * height - (dy * Math.cos(e) - z * Math.sin(e)) * unit,
    unit,
  };
}
