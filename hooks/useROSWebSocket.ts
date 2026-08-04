// hooks/useROSWebSocket.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: number;
}

interface FleetStatus {
  online: number;
  working: number;
  charging: number;
  idle: number;
  fault: number;
  total: number;
}

interface MissionStats {
  completed: number;
  failed: number;
  pending: number;
}

interface RobotData {
  robot_id: string;
  name: string;
  model: string;
  ip_address: string;
  mac_address: string;
  ros_domain: string;
  status: string;
  position: {
    x: number;
    y: number;
    z: number;
    roll: number;
    pitch: number;
    yaw: number;
  };
  telemetry: {
    battery_percentage: number;
    battery_voltage: number;
    battery_current: number;
    speed: number;
    cpu_usage: number;
    memory_usage: number;
    disk_usage: number;
    temperature: number;
    motor_temperature: number;
    motor_rpm: number[];
    wifi_signal: number;
    network_latency: number;
    obstacle_distance: number;
    encoder_values: number[];
    imu_acceleration: number[];
    imu_gyro: number[];
    laser_status: boolean;
    ros_topics: string[];
    node_status: Record<string, string>;
  };
  capabilities: {
    camera: boolean;
    lidar: boolean;
    manipulator: boolean;
    gps: boolean;
    imu: boolean;
    max_speed: number;
    max_payload: number;
    battery_capacity: number;
  };
  current_task: string | null;
  current_mission_id: string | null;
  task_queue: string[];
  last_seen: number;
  software_version: string;
  serial_number: string;
  is_emergency_stopped: boolean;
}

interface AlertData {
  alert_id: string;
  type: string;
  message: string;
  robot_id: string | null;
  timestamp: number;
  acknowledged: boolean;
}

interface LogData {
  timestamp: number;
  time: string;
  event: string;
  robot_id: string;
  type: string;
  details: Record<string, any>;
}

interface MissionData {
  mission_id: string;
  name: string;
  description: string;
  task_type: string;
  priority: string;
  status: string;
  assigned_robot_id: string | null;
  progress: number;
  waypoints: any[];
  start_time: number | null;
  end_time: number | null;
  created_time: number;
  estimated_duration: number;
  actual_duration: number;
  error_message: string | null;
}

interface DashboardData {
  timestamp: number;
  fleet_status: FleetStatus;
  today_missions: MissionStats;
  average_battery: number;
  robots: RobotData[];
  alerts: AlertData[];
  recent_logs: LogData[];
}

export function useROSWebSocket(url: string = 'ws://localhost:8765') {
  const [isConnected, setIsConnected] = useState(false);
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [alerts, setAlerts] = useState<AlertData[]>([]);
  const [logs, setLogs] = useState<LogData[]>([]);
  const [missions, setMissions] = useState<MissionData[]>([]);
  const [robots, setRobots] = useState<RobotData[]>([]);
  const [fleetStatus, setFleetStatus] = useState<FleetStatus>({
    online: 0,
    working: 0,
    charging: 0,
    idle: 0,
    fault: 0,
    total: 0,
  });
  const [missionStats, setMissionStats] = useState<MissionStats>({
    completed: 0,
    failed: 0,
    pending: 0,
  });
  const [averageBattery, setAverageBattery] = useState(0);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 10;

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('Connected to ROS2 WebSocket bridge');
        setIsConnected(true);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          
          switch (message.type) {
            case 'dashboard_update':
              const dashData = message.data as DashboardData;
              setDashboardData(dashData);
              setFleetStatus(dashData.fleet_status);
              setMissionStats(dashData.today_missions);
              setAverageBattery(dashData.average_battery);
              setRobots(dashData.robots || []);
              setAlerts(dashData.alerts || []);
              setLogs(dashData.recent_logs || []);
              break;
              
            case 'alert':
              setAlerts(prev => {
                const newAlerts = [...prev, message.data];
                return newAlerts.slice(-100); // Keep last 100 alerts
              });
              break;
              
            case 'log':
              setLogs(prev => {
                const newLogs = [...prev, message.data];
                return newLogs.slice(-1000); // Keep last 1000 logs
              });
              break;
              
            case 'missions_update':
              setMissions(message.data.missions || []);
              break;
              
            default:
              console.log('Unknown message type:', message.type);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      ws.onclose = (event) => {
        console.log('WebSocket connection closed:', event.code, event.reason);
        setIsConnected(false);
        
        // Attempt reconnection
        if (reconnectAttemptsRef.current < maxReconnectAttempts) {
          const delay = Math.min(1000 * Math.pow(2, reconnectAttemptsRef.current), 30000);
          reconnectTimeoutRef.current = setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
    }
  }, [url]);

  useEffect(() => {
    connect();

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connect]);

  const sendCommand = useCallback((command: any) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(command));
      return true;
    }
    console.warn('WebSocket not connected, cannot send command');
    return false;
  }, []);

  return {
    isConnected,
    dashboardData,
    fleetStatus,
    missionStats,
    averageBattery,
    robots,
    alerts,
    logs,
    missions,
    sendCommand,
  };
}