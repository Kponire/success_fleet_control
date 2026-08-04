// app/analytics/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderAnalytics from "@/components/renderAnalytics";

export default function AnalyticsPage() {
  const { robots, missions } = useROS();
  return renderAnalytics({ robots, missions });
}
