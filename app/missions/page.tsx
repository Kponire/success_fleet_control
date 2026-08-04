// app/missions/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderMissions from "@/components/renderMissions";

export default function MissionsPage() {
  const { missions, robots, handleSendCommand } = useROS();
  return renderMissions({
    missions,
    robots,
    onSendCommand: handleSendCommand,
  });
}
