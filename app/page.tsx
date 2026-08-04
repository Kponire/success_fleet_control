// app/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderDashboard from "@/components/renderDashboard";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();
  const { fleetStatus, missionStats, averageBattery, robots, getStatusColor } =
    useROS();

  return renderDashboard({
    fleetStatus,
    todayMissions: missionStats,
    averageBattery,
    robots,
    onSelectRobot: (id: string) => router.push(`/robots/${id}`),
    getStatusColor,
  });
}
