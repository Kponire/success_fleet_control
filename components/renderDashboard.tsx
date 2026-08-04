// components/renderDashboard.tsx
import {
  Box,
  Text,
  Paper,
  Grid,
  Badge,
  Group,
  SimpleGrid,
  RingProgress,
  Table,
  Progress,
  Skeleton,
} from "@mantine/core";
import { FiActivity, FiAlertTriangle, FiBattery, FiPlay } from "react-icons/fi";

export interface RobotData {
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

interface DashboardProps {
  fleetStatus: FleetStatus;
  todayMissions: MissionStats;
  averageBattery: number;
  robots: RobotData[];
  onSelectRobot: (id: string) => void;
  getStatusColor: (status: string) => string;
}

const renderDashboard = ({
  fleetStatus,
  todayMissions,
  averageBattery,
  robots,
  onSelectRobot,
  getStatusColor,
}: DashboardProps) => {
  const totalMissions =
    todayMissions.completed + todayMissions.failed + todayMissions.pending;
  const completionRate =
    totalMissions > 0 ? (todayMissions.completed / totalMissions) * 100 : 0;

  return (
    <Box p="md">
      <Group justify="space-between" mb="md">
        <Text size="xl" fw={700}>
          Fleet Overview
        </Text>
        <Text size="sm" c="dimmed">
          {robots.length > 0
            ? `Last updated: ${new Date().toLocaleTimeString()}`
            : "Connecting to ROS2..."}
        </Text>
      </Group>

      {/* Metrics Cards */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="md" mb="xl">
        <Paper p="md" withBorder>
          <Group justify="space-between" mb="xs">
            <Text size="sm" c="dimmed">
              Robots Online
            </Text>
            <FiActivity size={20} style={{ color: "#51cf66" }} />
          </Group>
          {robots.length > 0 ? (
            <>
              <Text size="xl" fw={700}>
                {fleetStatus.online}
              </Text>
              <Text size="xs" c="dimmed">
                of {fleetStatus.total} total
              </Text>
            </>
          ) : (
            <Skeleton height={40} mt="sm" />
          )}
        </Paper>

        <Paper p="md" withBorder>
          <Group justify="space-between" mb="xs">
            <Text size="sm" c="dimmed">
              Working
            </Text>
            <FiPlay size={20} style={{ color: "#339af0" }} />
          </Group>
          {robots.length > 0 ? (
            <Text size="xl" fw={700}>
              {fleetStatus.working}
            </Text>
          ) : (
            <Skeleton height={40} mt="sm" />
          )}
        </Paper>

        <Paper p="md" withBorder>
          <Group justify="space-between" mb="xs">
            <Text size="sm" c="dimmed">
              Charging
            </Text>
            <FiBattery size={20} style={{ color: "#fcc419" }} />
          </Group>
          {robots.length > 0 ? (
            <Text size="xl" fw={700}>
              {fleetStatus.charging}
            </Text>
          ) : (
            <Skeleton height={40} mt="sm" />
          )}
        </Paper>

        <Paper p="md" withBorder>
          <Group justify="space-between" mb="xs">
            <Text size="sm" c="dimmed">
              Faults
            </Text>
            <FiAlertTriangle size={20} style={{ color: "#ff6b6b" }} />
          </Group>
          {robots.length > 0 ? (
            <Text
              size="xl"
              fw={700}
              style={{ color: fleetStatus.fault > 0 ? "#ff6b6b" : undefined }}
            >
              {fleetStatus.fault}
            </Text>
          ) : (
            <Skeleton height={40} mt="sm" />
          )}
        </Paper>
      </SimpleGrid>

      {/* Mission & Battery Overview */}
      <Grid mb="xl">
        <Grid.Col span={{ base: 12, md: 6 }}>
          <Paper p="md" withBorder style={{ height: "100%" }}>
            <Text size="lg" fw={600} mb="md">
              Today's Missions
            </Text>
            {robots.length > 0 ? (
              <>
                <Group justify="space-between" mb="xs">
                  <Text size="sm">Completed</Text>
                  <Text size="sm" fw={600} style={{ color: "#51cf66" }}>
                    {todayMissions.completed}
                  </Text>
                </Group>
                <Progress value={completionRate} color="green" mb="xs" />
                <Group justify="space-between" mb="xs">
                  <Text size="sm">Failed</Text>
                  <Text size="sm" fw={600} style={{ color: "#ff6b6b" }}>
                    {todayMissions.failed}
                  </Text>
                </Group>
                <Group justify="space-between" mb="xs">
                  <Text size="sm">Pending</Text>
                  <Text size="sm" fw={600}>
                    {todayMissions.pending}
                  </Text>
                </Group>
              </>
            ) : (
              <>
                <Skeleton height={8} mb="sm" />
                <Skeleton height={8} mb="sm" />
                <Skeleton height={8} mb="sm" />
              </>
            )}
          </Paper>
        </Grid.Col>

        <Grid.Col span={{ base: 12, md: 6 }}>
          <Paper p="md" withBorder style={{ height: "100%" }}>
            <Text size="lg" fw={600} mb="md">
              Average Battery
            </Text>
            <Group justify="center" align="center" style={{ height: "150px" }}>
              {robots.length > 0 ? (
                <RingProgress
                  size={120}
                  thickness={12}
                  roundCaps
                  sections={[
                    {
                      value: averageBattery,
                      color:
                        averageBattery > 50
                          ? "green"
                          : averageBattery > 25
                            ? "yellow"
                            : "red",
                    },
                  ]}
                  label={
                    <Text c="blue" fw={700} ta="center" size="xl">
                      {averageBattery.toFixed(1)}%
                    </Text>
                  }
                />
              ) : (
                <Skeleton circle height={120} />
              )}
            </Group>
          </Paper>
        </Grid.Col>
      </Grid>

      {/* Robot Table */}
      <Paper p="md" withBorder>
        <Text size="lg" fw={600} mb="md">
          Quick Fleet Status
        </Text>
        {robots.length > 0 ? (
          <Table striped highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Robot</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Battery</Table.Th>
                <Table.Th>Location</Table.Th>
                <Table.Th>Task</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {robots.map((robot) => (
                <Table.Tr
                  key={robot.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => onSelectRobot(robot.id)}
                >
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {robot.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {robot.id}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge color={getStatusColor(robot.status)} variant="light">
                      {robot.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Group gap="xs">
                      <FiBattery size={14} />
                      <Text size="sm">{robot.battery.toFixed(1)}%</Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{robot.location}</Text>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm">{robot.task || "No task"}</Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        ) : (
          <>
            <Skeleton height={30} mb="sm" />
            <Skeleton height={30} mb="sm" />
            <Skeleton height={30} mb="sm" />
          </>
        )}
      </Paper>
    </Box>
  );
};

export default renderDashboard;
