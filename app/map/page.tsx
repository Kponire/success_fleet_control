// app/map/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderFleetMap from "@/components/renderFleetMap";

export default function MapPage() {
  const { robots } = useROS();
  return renderFleetMap({ robots });
}