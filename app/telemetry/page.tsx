// app/map/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderTelemetry from "@/components/renderTelemetry";

export default function TelemetryPage() {
  const { robots } = useROS();
  return renderTelemetry(robots);
}
