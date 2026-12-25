import { products, type Product } from "@/config/bakery.config";
import { asset, srcSet } from "./asset";

export const productById = (id: string): Product => {
  const product = products.find((p) => p.id === id);
  if (!product) throw new Error(`No product with id "${id}" in bakery.config.ts`);
  return product;
};

/** Photos are shot on single-colour sets. These are the set colours, so cards and panels can continue them. */
const surfaceById: Record<string, string> = {
  "chocolate-brownies": "#cc9d70",
  "chocolate-chip-cookies": "#e8dac0",
  cupcakes: "#c9b294",
  "chicken-patties": "#4b2e23",
  "chicken-bread": "#dfcfb2",
  "mini-pizza": "#b28255",
  "tea-cake": "#573a2d",
  donuts: "#e6d5b6",
};
const surfaceByTone: Record<Product["tone"], string> = {
  caramel: "#c4956a",
  cream: "#e6d8bd",
  latte: "#c9b294",
  cocoa: "#4d3025",
};

export const surfaceOf = (product: Product) => surfaceById[product.id] ?? surfaceByTone[product.tone];
export const isDark = (product: Product) => product.tone === "cocoa";

const WIDTHS = [480, 800, 1200, 1600];
export const photoOf = (product: Product) => ({
  src: asset(`images/products/${product.id}-800.webp`),
  srcSet: srcSet(`images/products/${product.id}`, WIDTHS),
  alt: product.imageAlt,
});
