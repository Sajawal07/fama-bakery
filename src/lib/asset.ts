/** Path to a file in /public that works from any sub-folder the site is hosted in. */
export const asset = (path: string) => `${import.meta.env.BASE_URL}${path}`;

/** Every responsive photo is exported at these widths. */
export const srcSet = (base: string, widths: number[]) =>
  widths.map((w) => `${asset(`${base}-${w}.webp`)} ${w}w`).join(", ");
