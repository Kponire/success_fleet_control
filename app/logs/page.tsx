// app/logs/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderLogs from "@/components/renderLogs";

export default function LogsPage() {
  const { logs } = useROS();
  return renderLogs({ logs });
}
