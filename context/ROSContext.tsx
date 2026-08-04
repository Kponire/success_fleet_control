// context/ROSContext.tsx
"use client";

import React, { createContext, useContext } from "react";
import { useROSWebSocket } from "@/hooks/useROSWebSocket";

export interface MappedRobot {
  id: string;
  name: string;
  status: string;
  battery: number;
  location: string;
  speed: number;
  task: string;
  cpu: number;
  memory: number;
  temperature: number;
  signal: number;
  fullData: any;
}

interface ROSContextType {
  isConnected: boolean;
  fleetStatus: any;
  missionStats: any;
  averageBattery: number;
  robots: MappedRobot[];
  alerts: any[];
  logs: any[];
  missions: any[];
  sendCommand: (command: any) => boolean;
  handleSendCommand: (command: any) => boolean;
  getStatusColor: (status: string) => string;
}

const ROSContext = createContext<ROSContextType | null>(null);

export const ROSProvider = ({ children }: { children: React.ReactNode }) => {
  const ros = useROSWebSocket(
    process.env.NEXT_PUBLIC_ROS_WS_URL || "ws://localhost:8765",
  );

  const mappedRobots: MappedRobot[] = ros.robots.map((robot) => ({
    id: robot.robot_id,
    name: robot.name,
    status: robot.status,
    battery: robot.telemetry?.battery_percentage || 0,
    location: `${robot.position?.x?.toFixed(1) || 0}, ${robot.position?.y?.toFixed(1) || 0}`,
    speed: robot.telemetry?.speed || 0,
    task: robot.current_task || robot.status,
    cpu: robot.telemetry?.cpu_usage || 0,
    memory: robot.telemetry?.memory_usage || 0,
    temperature: robot.telemetry?.temperature || 0,
    signal: robot.telemetry?.wifi_signal || 0,
    fullData: robot,
  }));

  const getStatusColor = (status: string) => {
    switch (status) {
      case "working":
        return "blue";
      case "charging":
        return "yellow";
      case "error":
        return "red";
      case "idle":
        return "gray";
      case "online":
        return "green";
      case "offline":
        return "dark";
      default:
        return "gray";
    }
  };

  const handleSendCommand = (command: any) => {
    if (!ros.isConnected) {
      console.warn("Not connected to ROS2");
      return false;
    }
    return ros.sendCommand(command);
  };

  return (
    <ROSContext.Provider
      value={{
        isConnected: ros.isConnected,
        fleetStatus: ros.fleetStatus,
        missionStats: ros.missionStats,
        averageBattery: ros.averageBattery,
        robots: mappedRobots,
        alerts: ros.alerts,
        logs: ros.logs,
        missions: ros.missions,
        sendCommand: ros.sendCommand,
        handleSendCommand,
        getStatusColor,
      }}
    >
      {children}
    </ROSContext.Provider>
  );
};

export const useROS = () => {
  const context = useContext(ROSContext);
  if (!context) {
    throw new Error("useROS must be used within a ROSProvider");
  }
  return context;
};
