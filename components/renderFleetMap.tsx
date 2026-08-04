"use client";

import {
  Box,
  Text,
  Paper,
  Badge,
  Stack,
  Group,
  Tooltip,
  SimpleGrid,
  Switch,
  ActionIcon,
  Divider,
  Grid,
} from "@mantine/core";
import {
  FiMap,
  FiZoomIn,
  FiZoomOut,
  FiCrosshair,
  FiCpu,
  FiWifi,
  FiAlertTriangle,
  FiEye,
  FiLayers,
} from "react-icons/fi";
import { useState, useMemo, useCallback } from "react";

interface RobotPosition {
  x: number;
  y: number;
  z?: number;
  roll?: number;
  pitch?: number;
  yaw?: number;
}

interface RobotTelemetry {
  timestamp?: number;
  battery_percentage?: number;
  battery_voltage?: number;
  battery_current?: number;
  speed?: number;
  cpu_usage?: number;
  memory_usage?: number;
  temperature?: number;
  wifi_signal?: number;
  network_latency?: number;
  obstacle_distance?: number;
  laser_status?: boolean;
  ros_topics?: string[];
  node_status?: Record<string, string>;
  imu_acceleration?: number[];
  imu_gyro?: number[];
}

interface FullRobotData {
  robot_id: string;
  name: string;
  model?: string;
  ip_address?: string;
  mac_address?: string;
  ros_domain?: string;
  status: string;
  position: RobotPosition;
  telemetry: RobotTelemetry;
  capabilities?: Record<string, boolean | number>;
  task_queue?: string[];
  software_version?: string;
  serial_number?: string;
  is_emergency_stopped?: boolean;
}

interface RobotData {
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
  fullData?: FullRobotData;
}

interface FleetMapProps {
  robots: RobotData[];
}

const renderFleetMap = ({ robots }: FleetMapProps) => {
  const [zoom, setZoom] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showLidar, setShowLidar] = useState(true);
  const [showNodeStatus, setShowNodeStatus] = useState(false);
  const [selectedRobotId, setSelectedRobotId] = useState<string | null>(null);

  // Parse x, y, yaw from fullData if available, fallback to location string
  const processedRobots = useMemo(() => {
    return robots.map((robot) => {
      let x = 0;
      let y = 0;
      let yaw = 0;

      if (robot.fullData?.position) {
        x = robot.fullData.position.x ?? 0;
        y = robot.fullData.position.y ?? 0;
        yaw = robot.fullData.position.yaw ?? 0;
      } else if (robot.location) {
        const [parsedX, parsedY] = robot.location.split(",").map(Number);
        x = isNaN(parsedX) ? 0 : parsedX;
        y = isNaN(parsedY) ? 0 : parsedY;
      }

      return {
        ...robot,
        parsedX: x,
        parsedY: y,
        parsedYaw: yaw,
      };
    });
  }, [robots]);

  // Dynamic bounds calculation with padding
  const mapBounds = useMemo(() => {
    if (processedRobots.length === 0)
      return { minX: -10, maxX: 10, minY: -10, maxY: 10 };

    const padding = 3;
    const xs = processedRobots.map((r) => r.parsedX);
    const ys = processedRobots.map((r) => r.parsedY);

    const minX = Math.min(...xs, -8);
    const maxX = Math.max(...xs, 8);
    const minY = Math.min(...ys, -8);
    const maxY = Math.max(...ys, 8);

    return {
      minX: minX - padding,
      maxX: maxX + padding,
      minY: minY - padding,
      maxY: maxY + padding,
    };
  }, [processedRobots]);

  const selectedRobot = useMemo(
    () => processedRobots.find((r) => r.id === selectedRobotId),
    [processedRobots, selectedRobotId],
  );

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "working":
      case "moving":
      case "navigating":
        return "#38d9a9";
      case "charging":
        return "#fcc419";
      case "error":
      case "emergency_stop":
        return "#ff6b6b";
      case "idle":
        return "#4dabf7";
      case "offline":
        return "#868e96";
      default:
        return "#4dabf7";
    }
  };

  const getMapPosition = useCallback(
    (x: number, y: number) => {
      const rangeX = mapBounds.maxX - mapBounds.minX;
      const rangeY = mapBounds.maxY - mapBounds.minY;

      const percentX = ((x - mapBounds.minX) / rangeX) * 100;
      const percentY = ((y - mapBounds.minY) / rangeY) * 100;

      return {
        left: `${Math.max(4, Math.min(96, percentX))}%`,
        top: `${Math.max(4, Math.min(96, 100 - percentY))}%`,
      };
    },
    [mapBounds],
  );

  // Convert map origin (0,0) to viewport coordinates
  const originPos = useMemo(() => getMapPosition(0, 0), [getMapPosition]);

  return (
    <Box
      p="sm"
      style={{ background: "#0e1013", borderRadius: "8px", color: "#e9ecef" }}
    >
      {/* Top Gazebo Simulation Toolbar */}
      <Group justify="space-between" mb="sm" wrap="nowrap">
        <Group gap="xs">
          <Badge
            variant="filled"
            color="dark"
            leftSection={<FiLayers size={12} />}
            style={{ textTransform: "none", fontFamily: "monospace" }}
          >
            Gazebo Sim Engine v2.1 (ROS 2)
          </Badge>
          <Badge variant="dot" color="green">
            Sim Time: Active
          </Badge>
        </Group>

        <Group gap="xs">
          <Switch
            label="LiDAR Visuals"
            checked={showLidar}
            onChange={(e) => setShowLidar(e.currentTarget.checked)}
            size="xs"
            color="teal"
          />
          <Switch
            label="Labels"
            checked={showLabels}
            onChange={(e) => setShowLabels(e.currentTarget.checked)}
            size="xs"
            color="blue"
          />
          <Switch
            label="ROS Nodes"
            checked={showNodeStatus}
            onChange={(e) => setShowNodeStatus(e.currentTarget.checked)}
            size="xs"
            color="indigo"
          />
        </Group>
      </Group>

      <Grid id="gazebo-viewport" gap="sm">
        {/* Main Canvas Viewport */}
        <Grid.Col span={{ base: 12, md: selectedRobot ? 8 : 12 }}>
          <Paper
            withBorder
            style={{
              height: "560px",
              position: "relative",
              background:
                "radial-gradient(circle at center, #181b20 0%, #0d0f12 100%)",
              overflow: "hidden",
              borderColor: "#2c2e33",
              borderRadius: "6px",
            }}
          >
            {/* Gazebo Grid Background */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: `
                  linear-gradient(rgba(255, 255, 255, 0.04) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(255, 255, 255, 0.04) 1px, transparent 1px)
                `,
                backgroundSize: `${40 * zoom}px ${40 * zoom}px`,
                backgroundPosition: "center center",
              }}
            />

            {/* ROS Coordinate System Axes at World Origin (0,0) */}
            <div
              style={{
                position: "absolute",
                left: originPos.left,
                top: originPos.top,
                pointerEvents: "none",
                zIndex: 2,
              }}
            >
              {/* +X Axis (Red) */}
              <div
                style={{
                  position: "absolute",
                  width: "40px",
                  height: "2px",
                  background: "#ff4d4f",
                  top: 0,
                  left: 0,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: "44px",
                  top: "-8px",
                  fontSize: "10px",
                  color: "#ff4d4f",
                  fontWeight: "bold",
                }}
              >
                +X
              </span>

              {/* +Y Axis (Green) */}
              <div
                style={{
                  position: "absolute",
                  width: "2px",
                  height: "40px",
                  background: "#52c41a",
                  bottom: 0,
                  left: 0,
                }}
              />
              <span
                style={{
                  position: "absolute",
                  left: "-6px",
                  top: "-52px",
                  fontSize: "10px",
                  color: "#52c41a",
                  fontWeight: "bold",
                }}
              >
                +Y
              </span>

              {/* Origin Circle */}
              <div
                style={{
                  position: "absolute",
                  width: "6px",
                  height: "6px",
                  borderRadius: "50%",
                  background: "#ffffff",
                  transform: "translate(-50%, -50%)",
                }}
              />
            </div>

            {/* Empty State */}
            {processedRobots.length === 0 && (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                }}
              >
                <FiMap size={48} style={{ opacity: 0.2, color: "#909296" }} />
                <Text c="dimmed" mt="sm" size="sm">
                  No active AMRs connected in simulation
                </Text>
                <Text size="xs" c="dimmed">
                  Listening on ROS 2 topics: /odom, /scan, /cmd_vel...
                </Text>
              </div>
            )}

            {/* Render AMRs in Gazebo canvas */}
            {processedRobots.map((robot) => {
              const mapPos = getMapPosition(robot.parsedX, robot.parsedY);
              const color = getStatusColor(robot.status);
              const isSelected = selectedRobotId === robot.id;
              const obstacleDist =
                robot.fullData?.telemetry?.obstacle_distance ?? 10;
              const laserActive =
                robot.fullData?.telemetry?.laser_status ?? true;

              return (
                <Tooltip
                  key={robot.id}
                  label={
                    <Box style={{ fontFamily: "monospace" }}>
                      <Text size="xs" fw={700}>
                        {robot.name} ({robot.id})
                      </Text>
                      <Text size="xs">Status: {robot.status}</Text>
                      <Text size="xs">
                        Pose: ({robot.parsedX.toFixed(2)},{" "}
                        {robot.parsedY.toFixed(2)}, {robot.parsedYaw.toFixed(1)}
                        °)
                      </Text>
                      <Text size="xs">Speed: {robot.speed.toFixed(3)} m/s</Text>
                      <Text size="xs">Batt: {robot.battery.toFixed(1)}%</Text>
                    </Box>
                  }
                  multiline
                  withArrow
                >
                  <div
                    onClick={() =>
                      setSelectedRobotId(
                        robot.id === selectedRobotId ? null : robot.id,
                      )
                    }
                    style={{
                      position: "absolute",
                      left: mapPos.left,
                      top: mapPos.top,
                      transform: "translate(-50%, -50%)",
                      zIndex: isSelected ? 30 : 10,
                      cursor: "pointer",
                      transition: "top 0.3s ease, left 0.3s ease",
                    }}
                  >
                    {/* Simulated 2D LiDAR Field View Cone */}
                    {showLidar && laserActive && (
                      <div
                        style={{
                          position: "absolute",
                          width: `${Math.min(obstacleDist * 6, 90) * zoom}px`,
                          height: `${Math.min(obstacleDist * 6, 90) * zoom}px`,
                          borderRadius: "50%",
                          background: `radial-gradient(circle, ${color}25 0%, rgba(0,0,0,0) 70%)`,
                          border: `1px stroke ${color}40`,
                          transform: `translate(-50%, -50%) rotate(${robot.parsedYaw}deg)`,
                          clipPath: "polygon(50% 50%, 0% 0%, 100% 0%)",
                          pointerEvents: "none",
                        }}
                      />
                    )}

                    {/* AMR Chassis Body */}
                    <div
                      style={{
                        position: "relative",
                        width: `${28 * zoom}px`,
                        height: `${36 * zoom}px`,
                        background: "#1e222d",
                        borderRadius: "6px",
                        border: isSelected
                          ? `2px solid #5c7cfa`
                          : `2px solid ${color}`,
                        boxShadow: isSelected
                          ? `0 0 15px #5c7cfa`
                          : `0 0 10px ${color}60`,
                        transform: `rotate(${robot.parsedYaw}deg)`,
                        transition: "transform 0.2s ease-out",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "2px",
                      }}
                    >
                      {/* Wheels */}
                      <div
                        style={{
                          position: "absolute",
                          left: "-4px",
                          top: "20%",
                          width: "3px",
                          height: "60%",
                          background: "#adb5bd",
                          borderRadius: "2px",
                        }}
                      />
                      <div
                        style={{
                          position: "absolute",
                          right: "-4px",
                          top: "20%",
                          width: "3px",
                          height: "60%",
                          background: "#adb5bd",
                          borderRadius: "2px",
                        }}
                      />

                      {/* Direction Nose */}
                      <div
                        style={{
                          width: 0,
                          height: 0,
                          borderLeft: "5px solid transparent",
                          borderRight: "5px solid transparent",
                          borderBottom: `8px solid ${color}`,
                          marginTop: "2px",
                        }}
                      />

                      {/* LiDAR Dome */}
                      <div
                        style={{
                          width: `${8 * zoom}px`,
                          height: `${8 * zoom}px`,
                          borderRadius: "50%",
                          background: color,
                          boxShadow: `0 0 6px ${color}`,
                        }}
                      />

                      <div style={{ fontSize: "8px", opacity: 0.5 }}>AMR</div>
                    </div>

                    {/* Label */}
                    {showLabels && (
                      <div
                        style={{
                          position: "absolute",
                          top: `${24 * zoom}px`,
                          left: "50%",
                          transform: "translateX(-50%)",
                          whiteSpace: "nowrap",
                          color: "#ffffff",
                          background: "rgba(10, 12, 16, 0.85)",
                          border: "1px solid #2c2e33",
                          padding: "1px 6px",
                          borderRadius: "3px",
                          fontSize: "10px",
                          fontFamily: "monospace",
                          pointerEvents: "none",
                        }}
                      >
                        {robot.name}
                      </div>
                    )}

                    {/* ROS Node Indicators */}
                    {showNodeStatus &&
                      robot.fullData?.telemetry?.node_status && (
                        <div
                          style={{
                            position: "absolute",
                            top: `-${22 * zoom}px`,
                            left: "50%",
                            transform: "translateX(-50%)",
                            display: "flex",
                            gap: "2px",
                          }}
                        >
                          {Object.entries(
                            robot.fullData.telemetry.node_status,
                          ).map(([node, status]) => (
                            <div
                              key={node}
                              title={`${node}: ${status}`}
                              style={{
                                width: "6px",
                                height: "6px",
                                borderRadius: "50%",
                                background:
                                  status === "running" ? "#40c057" : "#fa5252",
                              }}
                            />
                          ))}
                        </div>
                      )}
                  </div>
                </Tooltip>
              );
            })}

            {/* Canvas Bottom-Left Info */}
            <div
              style={{
                position: "absolute",
                bottom: "12px",
                left: "12px",
                background: "rgba(15, 17, 21, 0.85)",
                padding: "6px 12px",
                borderRadius: "4px",
                border: "1px solid #2c2e33",
                fontFamily: "monospace",
                pointerEvents: "none",
              }}
            >
              <Text size="xs" c="dimmed">
                World Bounds: [{mapBounds.minX.toFixed(1)},{" "}
                {mapBounds.maxX.toFixed(1)}] m
              </Text>
              <Text size="xs" c="dimmed">
                Grid Spacing: 1.0m | Zoom: {(zoom * 100).toFixed(0)}%
              </Text>
            </div>

            {/* Canvas Zoom Controls */}
            <div style={{ position: "absolute", top: "12px", right: "12px" }}>
              <Stack gap="xs">
                <ActionIcon
                  size="sm"
                  variant="filled"
                  color="dark"
                  onClick={() => setZoom((z) => Math.min(2.5, z + 0.2))}
                >
                  <FiZoomIn size={14} />
                </ActionIcon>
                <ActionIcon
                  size="sm"
                  variant="filled"
                  color="dark"
                  onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
                >
                  <FiZoomOut size={14} />
                </ActionIcon>
                <ActionIcon
                  size="sm"
                  variant="filled"
                  color="dark"
                  onClick={() => {
                    setZoom(1);
                    setSelectedRobotId(null);
                  }}
                >
                  <FiCrosshair size={14} />
                </ActionIcon>
              </Stack>
            </div>
          </Paper>
        </Grid.Col>

        {/* Selected Robot Inspector Panel */}
        {selectedRobot && (
          <Grid.Col span={{ base: 12, md: 4 }}>
            <Paper
              p="sm"
              withBorder
              style={{
                height: "560px",
                background: "#14161b",
                borderColor: "#2c2e33",
                overflowY: "auto",
                fontFamily: "monospace",
              }}
            >
              <Group justify="space-between" mb="xs">
                <Group gap="xs">
                  <FiEye size={16} color="#4dabf7" />
                  <Text size="sm" fw={700}>
                    {selectedRobot.name} Inspector
                  </Text>
                </Group>
                <Badge color={getStatusColor(selectedRobot.status)} size="xs">
                  {selectedRobot.status.toUpperCase()}
                </Badge>
              </Group>

              <Divider color="#2c2e33" my="xs" />

              {selectedRobot.fullData?.is_emergency_stopped && (
                <Paper
                  p="xs"
                  mb="xs"
                  style={{
                    background: "rgba(250, 82, 82, 0.15)",
                    border: "1px solid #fa5252",
                  }}
                >
                  <Group gap="xs">
                    <FiAlertTriangle color="#fa5252" />
                    <Text size="xs" color="#fa5252" fw={700}>
                      HARDWARE EMERGENCY STOP ACTIVE
                    </Text>
                  </Group>
                </Paper>
              )}

              <Stack gap="xs">
                <Box>
                  <Text size="xs" c="dimmed" fw={600}>
                    KINEMATICS & POSE
                  </Text>
                  <SimpleGrid cols={2} mt="5px">
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Text size="xs" c="dimmed">
                        Position (X, Y)
                      </Text>
                      <Text size="xs" fw={600}>
                        {selectedRobot.parsedX.toFixed(3)},{" "}
                        {selectedRobot.parsedY.toFixed(3)} m
                      </Text>
                    </Paper>
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Text size="xs" c="dimmed">
                        Yaw Heading
                      </Text>
                      <Text size="xs" fw={600}>
                        {selectedRobot.parsedYaw.toFixed(2)}°
                      </Text>
                    </Paper>
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Text size="xs" c="dimmed">
                        Linear Velocity
                      </Text>
                      <Text size="xs" fw={600}>
                        {selectedRobot.speed.toFixed(3)} m/s
                      </Text>
                    </Paper>
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Text size="xs" c="dimmed">
                        LiDAR Clearance
                      </Text>
                      <Text size="xs" fw={600}>
                        {(
                          selectedRobot.fullData?.telemetry
                            ?.obstacle_distance ?? 0
                        ).toFixed(2)}{" "}
                        m
                      </Text>
                    </Paper>
                  </SimpleGrid>
                </Box>

                <Box mt="xs">
                  <Text size="xs" c="dimmed" fw={600}>
                    SYSTEM TELEMETRY
                  </Text>
                  <SimpleGrid cols={2} mt="5px">
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Group gap="xs">
                        <FiCpu size={12} color="#74c0fc" />
                        <Text size="xs">
                          CPU: {selectedRobot.cpu.toFixed(1)}%
                        </Text>
                      </Group>
                    </Paper>
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Group gap="xs">
                        <FiWifi size={12} color="#63e6be" />
                        <Text size="xs">
                          Wi-Fi: {selectedRobot.signal.toFixed(0)}%
                        </Text>
                      </Group>
                    </Paper>
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Text size="xs">
                        RAM: {selectedRobot.memory.toFixed(1)}%
                      </Text>
                    </Paper>
                    <Paper p="xs" style={{ background: "#1a1d24" }}>
                      <Text size="xs">
                        Temp: {selectedRobot.temperature.toFixed(1)}°C
                      </Text>
                    </Paper>
                  </SimpleGrid>
                </Box>

                {selectedRobot.fullData?.ros_domain && (
                  <Box mt="xs">
                    <Text size="xs" c="dimmed" fw={600}>
                      ROS 2 DOMAIN & TOPICS
                    </Text>
                    <Group gap="xs" mt="5px">
                      <Badge variant="outline" color="indigo" size="xs">
                        Domain: {selectedRobot.fullData.ros_domain}
                      </Badge>
                      <Badge variant="outline" color="gray" size="xs">
                        IP: {selectedRobot.fullData.ip_address}
                      </Badge>
                    </Group>
                    <Box
                      mt="xs"
                      p="xs"
                      style={{ background: "#0d0f12", borderRadius: "4px" }}
                    >
                      <Text size="xs" c="dimmed" mb="2px">
                        Subscribed Topics (
                        {selectedRobot.fullData.telemetry?.ros_topics?.length ||
                          0}
                        ):
                      </Text>
                      <Stack gap="2px">
                        {selectedRobot.fullData.telemetry?.ros_topics?.map(
                          (topic) => (
                            <Text
                              key={topic}
                              size="xs"
                              style={{ fontSize: "10px", color: "#a6a7ab" }}
                            >
                              • {topic}
                            </Text>
                          ),
                        )}
                      </Stack>
                    </Box>
                  </Box>
                )}

                {selectedRobot.fullData?.telemetry?.node_status && (
                  <Box mt="xs">
                    <Text size="xs" c="dimmed" fw={600}>
                      ROS NODE EXECUTIVE
                    </Text>
                    <SimpleGrid cols={1} mt="5px">
                      {Object.entries(
                        selectedRobot.fullData.telemetry.node_status,
                      ).map(([nodeName, status]) => (
                        <Group
                          key={nodeName}
                          justify="space-between"
                          p="4px 8px"
                          style={{ background: "#1a1d24", borderRadius: "4px" }}
                        >
                          <Text size="xs">{nodeName}</Text>
                          <Badge
                            color={status === "running" ? "green" : "red"}
                            size="xs"
                            variant="dot"
                          >
                            {status}
                          </Badge>
                        </Group>
                      ))}
                    </SimpleGrid>
                  </Box>
                )}
              </Stack>
            </Paper>
          </Grid.Col>
        )}
      </Grid>

      {/* Footer Badges */}
      <SimpleGrid cols={{ base: 2, sm: 4 }} spacing="xs" mt="sm">
        <Paper
          p="xs"
          withBorder
          style={{ background: "#14161b", borderColor: "#2c2e33" }}
        >
          <Text size="xs" c="dimmed">
            Active Navigation
          </Text>
          <Text size="sm" fw={700} c="green">
            {
              processedRobots.filter(
                (r) => r.status === "working" || r.status === "moving",
              ).length
            }{" "}
            AMRs
          </Text>
        </Paper>
        <Paper
          p="xs"
          withBorder
          style={{ background: "#14161b", borderColor: "#2c2e33" }}
        >
          <Text size="xs" c="dimmed">
            Stationary / Idle
          </Text>
          <Text size="sm" fw={700} c="blue">
            {processedRobots.filter((r) => r.status === "idle").length} AMRs
          </Text>
        </Paper>
        <Paper
          p="xs"
          withBorder
          style={{ background: "#14161b", borderColor: "#2c2e33" }}
        >
          <Text size="xs" c="dimmed">
            Charging
          </Text>
          <Text size="sm" fw={700} c="yellow">
            {processedRobots.filter((r) => r.status === "charging").length} AMRs
          </Text>
        </Paper>
        <Paper
          p="xs"
          withBorder
          style={{ background: "#14161b", borderColor: "#2c2e33" }}
        >
          <Text size="xs" c="dimmed">
            Errors / Stops
          </Text>
          <Text size="sm" fw={700} c="red">
            {processedRobots.filter((r) => r.status === "error").length} AMRs
          </Text>
        </Paper>
      </SimpleGrid>
    </Box>
  );
};

export default renderFleetMap;
