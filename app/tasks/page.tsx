// app/tasks/page.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderTaskQueue from "@/components/renderTaskQueue";

export default function TasksPage() {
  const { robots, handleSendCommand } = useROS();
  return renderTaskQueue({ robots, onSendCommand: handleSendCommand });
}
