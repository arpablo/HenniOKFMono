/**
 * A file of a bundle as the renderer embeds or links it. The application
 * builds it from its index (address, media type, size); the components never
 * turn an address into a file path.
 */
export type MediaView = {
  href: string;
  type: string | null;
  width: number | null;
  height: number | null;
  image: boolean;
};
