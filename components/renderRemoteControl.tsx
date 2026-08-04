// components/renderRemoteControl.tsx
"use client";

import {
  Box,
  Text,
  Paper,
  Grid,
  Select,
  Button,
  Group,
  Divider,
  Badge,
  Stack,
  Alert,
} from "@mantine/core";
import {
  FiArrowUp,
  FiArrowLeft,
  FiStopCircle,
  FiArrowRight,
  FiArrowDown,
  FiAlertTriangle,
  FiPlay,
  FiBattery,
  FiNavigation,
} from "react-icons/fi";
import { useState } from "react";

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

interface RemoteControlProps {
  robots: RobotData[];
  onSendCommand: (command: any) => boolean;
}

const renderRemoteControl = ({ robots, onSendCommand }: RemoteControlProps) => {
  const [selectedRobotId, setSelectedRobotId] = useState<string | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [movementSpeed, setMovementSpeed] = useState(0.5);

  const selectedRobot = robots.find((r) => r.id === selectedRobotId);
  const isEmergencyStopped = selectedRobot?.fullData?.is_emergency_stopped;

  const handleMovement = (direction: string) => {
    if (!selectedRobotId) return;

    setIsMoving(true);
    onSendCommand({
      action: "move",
      robot_id: selectedRobotId,
      direction,
      speed: movementSpeed,
    });

    // Auto-stop after 500ms for safety
    setTimeout(() => {
      onSendCommand({
        action: "stop",
        robot_id: selectedRobotId,
      });
      setIsMoving(false);
    }, 500);
  };

  const handleEmergencyStop = () => {
    if (!selectedRobotId) return;
    onSendCommand({
      action: "emergency_stop",
      robot_id: selectedRobotId,
    });
  };

  const handleResume = () => {
    if (!selectedRobotId) return;
    onSendCommand({
      action: "resume",
      robot_id: selectedRobotId,
    });
  };

  const handleDock = () => {
    if (!selectedRobotId) return;
    onSendCommand({
      action: "dock",
      robot_id: selectedRobotId,
    });
  };

  return (
    <Box p="md">
      <Text size="xl" fw={700} mb="md">
        Remote Control
      </Text>

      <Grid>
        <Grid.Col span={{ base: 12, md: 4 }}>
          <Select
            label="Select Robot"
            placeholder="Choose robot to control"
            data={robots.map((r) => ({
              value: r.id,
              label: `${r.name} (${r.id}) - ${r.status}`,
            }))}
            value={selectedRobotId}
            onChange={setSelectedRobotId}
            searchable
            mb="md"
          />
        </Grid.Col>
      </Grid>

      {!selectedRobot ? (
        <Paper p="xl" withBorder style={{ textAlign: "center" }}>
          <FiNavigation size={48} style={{ opacity: 0.3 }} />
          <Text mt="md" c="dimmed">
            Select a robot to control
          </Text>
        </Paper>
      ) : (
        <>
          {/* Robot Status Card */}
          <Paper p="md" withBorder mb="md">
            <Group justify="space-between">
              <div>
                <Text size="lg" fw={600}>
                  {selectedRobot.name}
                </Text>
                <Text size="sm" c="dimmed">
                  {selectedRobot.id}
                </Text>
              </div>
              <Group>
                <Badge color={isEmergencyStopped ? "red" : "green"}>
                  {isEmergencyStopped ? "EMERGENCY STOP" : selectedRobot.status}
                </Badge>
                <Group gap="xs">
                  <FiBattery size={16} />
                  <Text size="sm">{selectedRobot.battery.toFixed(1)}%</Text>
                </Group>
              </Group>
            </Group>
          </Paper>

          {isEmergencyStopped && (
            <Alert color="red" mb="md" title="Emergency Stop Active">
              The robot is currently in emergency stop mode. Press Resume to
              continue operations.
            </Alert>
          )}

          <Paper p="xl" withBorder>
            <Text size="sm" fw={600} mb="md" ta="center">
              Movement Controls
            </Text>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <Button
                size="lg"
                style={{ width: "80px" }}
                onClick={() => handleMovement("forward")}
                disabled={isEmergencyStopped}
              >
                <FiArrowUp size={24} />
              </Button>
              <Group>
                <Button
                  size="lg"
                  style={{ width: "80px" }}
                  onClick={() => handleMovement("left")}
                  disabled={isEmergencyStopped}
                >
                  <FiArrowLeft size={24} />
                </Button>
                <Button
                  size="lg"
                  color="red"
                  style={{ width: "80px" }}
                  onClick={() =>
                    onSendCommand({ action: "stop", robot_id: selectedRobotId })
                  }
                  disabled={isEmergencyStopped}
                >
                  <FiStopCircle size={24} />
                </Button>
                <Button
                  size="lg"
                  style={{ width: "80px" }}
                  onClick={() => handleMovement("right")}
                  disabled={isEmergencyStopped}
                >
                  <FiArrowRight size={24} />
                </Button>
              </Group>
              <Button
                size="lg"
                style={{ width: "80px" }}
                onClick={() => handleMovement("backward")}
                disabled={isEmergencyStopped}
              >
                <FiArrowDown size={24} />
              </Button>
            </div>

            <Divider my="xl" label="Quick Actions" labelPosition="center" />

            <Stack>
              <Group justify="center">
                <Button
                  color="red"
                  size="md"
                  leftSection={<FiAlertTriangle size={16} />}
                  onClick={handleEmergencyStop}
                  disabled={isEmergencyStopped}
                >
                  Emergency Stop
                </Button>
                <Button
                  color="yellow"
                  size="md"
                  onClick={handleDock}
                  disabled={isEmergencyStopped}
                >
                  Dock
                </Button>
                <Button
                  color="green"
                  size="md"
                  leftSection={<FiPlay size={16} />}
                  onClick={handleResume}
                  disabled={!isEmergencyStopped}
                >
                  Resume
                </Button>
              </Group>
            </Stack>

            <Divider my="xl" label="Current Status" labelPosition="center" />

            <Grid>
              <Grid.Col span={6}>
                <Paper p="sm" withBorder>
                  <Text size="xs" c="dimmed">
                    Position
                  </Text>
                  <Text size="sm" fw={500}>
                    {selectedRobot.location}
                  </Text>
                </Paper>
              </Grid.Col>
              <Grid.Col span={6}>
                <Paper p="sm" withBorder>
                  <Text size="xs" c="dimmed">
                    Speed
                  </Text>
                  <Text size="sm" fw={500}>
                    {selectedRobot.speed.toFixed(2)} m/s
                  </Text>
                </Paper>
              </Grid.Col>
              <Grid.Col span={6}>
                <Paper p="sm" withBorder>
                  <Text size="xs" c="dimmed">
                    Current Task
                  </Text>
                  <Text size="sm" fw={500}>
                    {selectedRobot.task || "None"}
                  </Text>
                </Paper>
              </Grid.Col>
              <Grid.Col span={6}>
                <Paper p="sm" withBorder>
                  <Text size="xs" c="dimmed">
                    WiFi Signal
                  </Text>
                  <Text size="sm" fw={500}>
                    {selectedRobot.signal.toFixed(1)}%
                  </Text>
                </Paper>
              </Grid.Col>
            </Grid>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default renderRemoteControl;
