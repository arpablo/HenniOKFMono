/** A picture that esbuild builds into the code as a data address (`scripts/build.mjs`). */
declare module "*.jpg" {
  const address: string;
  export default address;
}
