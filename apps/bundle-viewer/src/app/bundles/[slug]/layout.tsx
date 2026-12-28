import type { ReactNode } from "react";
import { PlaceLayout } from "../../../components/place-layout";

/** Every page of a bundle, in the layout it or its folder may have. */
export default function BundleLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PlaceLayout />
      {children}
    </>
  );
}
