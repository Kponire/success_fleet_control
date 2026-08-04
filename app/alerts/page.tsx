// app/alerts/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderAlerts from "@/components/renderAlerts";

export default function AlertsPage() {
  const { alerts } = useROS();
  return renderAlerts({ alerts });
}
