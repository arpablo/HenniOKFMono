"use client";

import { useEffect, useRef } from "react";
import { VISIT_PATH, type VisitPage } from "../lib/visit-page";

/**
 * Reports that a page was opened, once each time it appears. The report
 * comes from the browser and not from the rendering on the server, because
 * the server also renders for a health check, for a program without a
 * browser and for a link that is only fetched ahead.
 */
export function CountVisit({ page }: { page: VisitPage }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    fetch(VISIT_PATH, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ page }),
      keepalive: true,
    }).catch(() => {
      // A visit that is not counted is no fault for the reader.
    });
  }, [page]);
  return null;
}
