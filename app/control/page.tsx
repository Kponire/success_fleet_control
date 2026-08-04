// app/map/control.tsx
"use client";

import { useROS } from "@/context/ROSContext";
import renderRemoteControl from "@/components/renderRemoteControl";

export default function ControlPage() {
  const { robots, handleSendCommand } = useROS();
  return renderRemoteControl({ robots, onSendCommand: handleSendCommand });
}
