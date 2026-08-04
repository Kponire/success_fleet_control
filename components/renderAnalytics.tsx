// components/renderAnalytics.tsx
"use client";

import {
  Box,
  Text,
  Paper,
  Grid,
  SimpleGrid,
  Progress,
  Group,
  Stack,
  Badge,
  Skeleton,
} from "@mantine/core";
import {
  FiBarChart2,
  FiMap,
  FiTrendingUp,
  FiTrendingDown,
} from "react-icons/fi";
import { useMemo } from "react";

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
  fullData?: any;
}

interface MissionData {
  mission_id: string;
  name: string;
  status: string;
  progress: number;
  estimated_duration: number;
  actual_duration: number;
}

interface AnalyticsProps {
  robots: RobotData[];
  missions: MissionData[];
}

const renderAnalytics = ({ robots, missions }: AnalyticsProps) => {
  // Calculate analytics from real data
  const analytics = useMemo(() => {
    if (robots.length === 0) return null;

    // Mission Success Rate
    const completedMissions = missions.filter(
      (m) => m.status === "completed",
    ).length;
    const failedMissions = missions.filter((m) => m.status === "failed").length;
    const totalMissions = completedMissions + failedMissions;
    const successRate =
      totalMissions > 0 ? (completedMissions / totalMissions) * 100 : 100;

    // Robot Utilization
    const workingRobots = robots.filter((r) => r.status === "working").length;
    const utilization = (workingRobots / robots.length) * 100;

    // Average Battery Life
    const avgBattery =
      robots.reduce((sum, r) => sum + r.battery, 0) / robots.length;

    // Estimate remaining time based on average battery drain
    const batteryDrainRate = 0.001; // % per second (from simulator)
    const avgRemainingTime = avgBattery / (batteryDrainRate * 3600); // hours

    // Total Distance Travelled (estimated from positions)
    const totalDistance = robots.reduce((sum, robot) => {
      if (robot.fullData?.position) {
        const { x, y } = robot.fullData.position;
        return sum + Math.sqrt(x * x + y * y) * 100; // Convert to meters
      }
      return sum;
    }, 0);

    // Energy Consumption
    const energyConsumption = robots.reduce((sum, robot) => {
      return sum + (100 - robot.battery);
    }, 0);

    // Average CPU Usage
    const avgCPU = robots.reduce((sum, r) => sum + r.cpu, 0) / robots.length;

    // Average Temperature
    const avgTemp =
      robots.reduce((sum, r) => sum + r.temperature, 0) / robots.length;

    // Fleet Health Score (0-100)
    const healthScore = Math.max(
      0,
      100 -
        robots.filter((r) => r.status === "error").length * 20 -
        robots.filter((r) => r.status === "offline").length * 30 -
        Math.max(0, 60 - avgBattery) * 0.5,
    );

    return {
      successRate,
      utilization,
      avgBattery,
      avgRemainingTime,
      totalDistance,
      energyConsumption,
      avgCPU,
      avgTemp,
      healthScore,
      completedMissions,
      failedMissions,
      totalMissions,
      workingRobots,
      totalRobots: robots.length,
    };
  }, [robots, missions]);

  return (
    <Box p="md">
      <Group justify="space-between" mb="md">
        <div>
          <Text size="xl" fw={700}>
            Fleet Analytics
          </Text>
          <Text size="sm" c="dimmed">
            Real-time performance metrics
          </Text>
        </div>
        {analytics && (
          <Badge
            size="lg"
            color={
              analytics.healthScore > 80
                ? "green"
                : analytics.healthScore > 50
                  ? "yellow"
                  : "red"
            }
          >
            Health Score: {analytics.healthScore.toFixed(0)}%
          </Badge>
        )}
      </Group>

      {!analytics ? (
        <Paper p="xl" withBorder style={{ textAlign: "center" }}>
          <FiBarChart2 size={48} style={{ opacity: 0.3 }} />
          <Text mt="md" c="dimmed">
            Waiting for data...
          </Text>
          <Text size="xs" c="dimmed">
            Connect to ROS2 to see analytics
          </Text>
        </Paper>
      ) : (
        <>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md" mb="xl">
            <Paper p="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed">
                  Mission Success Rate
                </Text>
                {analytics.successRate > 90 ? (
                  <FiTrendingUp size={20} style={{ color: "#51cf66" }} />
                ) : (
                  <FiTrendingDown size={20} style={{ color: "#ff6b6b" }} />
                )}
              </Group>
              <Text
                size="xl"
                fw={700}
                style={{
                  color: analytics.successRate > 90 ? "#51cf66" : "#ff6b6b",
                }}
              >
                {analytics.successRate.toFixed(1)}%
              </Text>
              <Text size="xs" c="dimmed">
                {analytics.completedMissions}/{analytics.totalMissions} missions
                completed
              </Text>
              <Progress
                value={analytics.successRate}
                color={analytics.successRate > 90 ? "green" : "red"}
                size="sm"
                mt="xs"
              />
            </Paper>

            <Paper p="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed">
                  Robot Utilization
                </Text>
                <FiBarChart2 size={20} style={{ color: "#339af0" }} />
              </Group>
              <Text size="xl" fw={700}>
                {analytics.utilization.toFixed(1)}%
              </Text>
              <Text size="xs" c="dimmed">
                {analytics.workingRobots}/{analytics.totalRobots} robots working
              </Text>
              <Progress
                value={analytics.utilization}
                color="blue"
                size="sm"
                mt="xs"
              />
            </Paper>

            <Paper p="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed">
                  Avg Battery Life
                </Text>
                <FiBarChart2 size={20} style={{ color: "#fcc419" }} />
              </Group>
              <Text size="xl" fw={700}>
                {analytics.avgRemainingTime.toFixed(1)} hrs
              </Text>
              <Text size="xs" c="dimmed">
                Fleet average: {analytics.avgBattery.toFixed(1)}%
              </Text>
              <Progress
                value={analytics.avgBattery}
                color={analytics.avgBattery > 50 ? "green" : "yellow"}
                size="sm"
                mt="xs"
              />
            </Paper>

            <Paper p="md" withBorder>
              <Group justify="space-between" mb="xs">
                <Text size="sm" c="dimmed">
                  Distance Travelled
                </Text>
                <FiMap size={20} style={{ color: "#7950f2" }} />
              </Group>
              <Text size="xl" fw={700}>
                {analytics.totalDistance > 1000
                  ? `${(analytics.totalDistance / 1000).toFixed(1)} km`
                  : `${analytics.totalDistance.toFixed(0)} m`}
              </Text>
              <Text size="xs" c="dimmed">
                Total fleet distance
              </Text>
            </Paper>
          </SimpleGrid>

          <Grid>
            <Grid.Col span={{ base: 12, md: 6 }}>
              <Paper p="md" withBorder style={{ height: "400px" }}>
                <Text size="lg" fw={600} mb="md">
                  Robot Performance Metrics
                </Text>
                <Stack gap="md">
                  <Box>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">Avg CPU Usage</Text>
                      <Text size="sm" fw={500}>
                        {analytics.avgCPU.toFixed(1)}%
                      </Text>
                    </Group>
                    <Progress value={analytics.avgCPU} color="blue" size="lg" />
                  </Box>

                  <Box>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">Avg Temperature</Text>
                      <Text size="sm" fw={500}>
                        {analytics.avgTemp.toFixed(1)}°C
                      </Text>
                    </Group>
                    <Progress
                      value={(analytics.avgTemp / 80) * 100}
                      color={analytics.avgTemp > 60 ? "red" : "orange"}
                      size="lg"
                    />
                  </Box>

                  <Box>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">Energy Consumption</Text>
                      <Text size="sm" fw={500}>
                        {analytics.energyConsumption.toFixed(1)}% drained
                      </Text>
                    </Group>
                    <Progress
                      value={
                        (analytics.energyConsumption /
                          (analytics.totalRobots * 100)) *
                        100
                      }
                      color="yellow"
                      size="lg"
                    />
                  </Box>

                  <Box>
                    <Group justify="space-between" mb="xs">
                      <Text size="sm">Fleet Health</Text>
                      <Text size="sm" fw={500}>
                        {analytics.healthScore.toFixed(0)}%
                      </Text>
                    </Group>
                    <Progress
                      value={analytics.healthScore}
                      color={
                        analytics.healthScore > 80
                          ? "green"
                          : analytics.healthScore > 50
                            ? "yellow"
                            : "red"
                      }
                      size="lg"
                    />
                  </Box>

                  <Box mt="md">
                    <Text size="sm" fw={600} mb="xs">
                      Robot Status Distribution
                    </Text>
                    <Group gap="xs">
                      <Badge color="blue">
                        Working: {analytics.workingRobots}
                      </Badge>
                      <Badge color="yellow">
                        Charging:{" "}
                        {robots.filter((r) => r.status === "charging").length}
                      </Badge>
                      <Badge color="gray">
                        Idle: {robots.filter((r) => r.status === "idle").length}
                      </Badge>
                      <Badge color="red">
                        Error:{" "}
                        {robots.filter((r) => r.status === "error").length}
                      </Badge>
                    </Group>
                  </Box>
                </Stack>
              </Paper>
            </Grid.Col>

            <Grid.Col span={{ base: 12, md: 6 }}>
              <Paper p="md" withBorder style={{ height: "400px" }}>
                <Text size="lg" fw={600} mb="md">
                  Mission Overview
                </Text>

                <Box mb="md">
                  <Group justify="space-between" mb="xs">
                    <Text size="sm">Completed Missions</Text>
                    <Text size="sm" fw={500} style={{ color: "#51cf66" }}>
                      {analytics.completedMissions}
                    </Text>
                  </Group>
                  <Progress
                    value={
                      analytics.totalMissions > 0
                        ? (analytics.completedMissions / missions.length) * 100
                        : 0
                    }
                    color="green"
                    size="lg"
                  />
                </Box>

                <Box mb="md">
                  <Group justify="space-between" mb="xs">
                    <Text size="sm">Failed Missions</Text>
                    <Text size="sm" fw={500} style={{ color: "#ff6b6b" }}>
                      {analytics.failedMissions}
                    </Text>
                  </Group>
                  <Progress
                    value={
                      analytics.totalMissions > 0
                        ? (analytics.failedMissions / missions.length) * 100
                        : 0
                    }
                    color="red"
                    size="lg"
                  />
                </Box>

                <Box mb="md">
                  <Group justify="space-between" mb="xs">
                    <Text size="sm">Active Missions</Text>
                    <Text size="sm" fw={500}>
                      {missions.filter((m) => m.status === "executing").length}
                    </Text>
                  </Group>
                  <Progress
                    value={
                      missions.length > 0
                        ? (missions.filter((m) => m.status === "executing")
                            .length /
                            missions.length) *
                          100
                        : 0
                    }
                    color="blue"
                    size="lg"
                  />
                </Box>

                <Box mt="xl">
                  <Text size="sm" fw={600} mb="xs">
                    Battery Distribution
                  </Text>
                  <Group justify="space-between" mb="xs">
                    <Text size="xs">High (75-100%)</Text>
                    <Text size="xs">
                      {robots.filter((r) => r.battery > 75).length} robots
                    </Text>
                  </Group>
                  <Group justify="space-between" mb="xs">
                    <Text size="xs">Medium (50-75%)</Text>
                    <Text size="xs">
                      {
                        robots.filter((r) => r.battery > 50 && r.battery <= 75)
                          .length
                      }{" "}
                      robots
                    </Text>
                  </Group>
                  <Group justify="space-between" mb="xs">
                    <Text size="xs">Low (25-50%)</Text>
                    <Text size="xs">
                      {
                        robots.filter((r) => r.battery > 25 && r.battery <= 50)
                          .length
                      }{" "}
                      robots
                    </Text>
                  </Group>
                  <Group justify="space-between">
                    <Text size="xs">Critical (0-25%)</Text>
                    <Text size="xs" style={{ color: "#ff6b6b" }}>
                      {robots.filter((r) => r.battery <= 25).length} robots
                    </Text>
                  </Group>
                </Box>
              </Paper>
            </Grid.Col>
          </Grid>

          <Paper p="md" withBorder mt="md">
            <Text size="lg" fw={600} mb="md">
              Fleet Summary
            </Text>
            <SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
              <Box>
                <Text size="xs" c="dimmed">
                  Total Robots
                </Text>
                <Text size="lg" fw={700}>
                  {analytics.totalRobots}
                </Text>
              </Box>
              <Box>
                <Text size="xs" c="dimmed">
                  Active Missions
                </Text>
                <Text size="lg" fw={700}>
                  {missions.filter((m) => m.status === "executing").length}
                </Text>
              </Box>
              <Box>
                <Text size="xs" c="dimmed">
                  Avg CPU
                </Text>
                <Text size="lg" fw={700}>
                  {analytics.avgCPU.toFixed(1)}%
                </Text>
              </Box>
              <Box>
                <Text size="xs" c="dimmed">
                  Avg Temperature
                </Text>
                <Text size="lg" fw={700}>
                  {analytics.avgTemp.toFixed(1)}°C
                </Text>
              </Box>
            </SimpleGrid>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default renderAnalytics;
