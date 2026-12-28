import type { ReactNode } from "react";
import { PlaceLayout } from "../../../components/place-layout";

/** Every page of a folder, in the layout it or a folder above may have. */
export default function FolderLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <PlaceLayout />
      {children}
    </>
  );
}
