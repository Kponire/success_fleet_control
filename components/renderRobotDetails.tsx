// components/renderRobotDetails.tsx
import {
  Box,
  Text,
  Paper,
  Badge,
  Group,
  SimpleGrid,
  Progress,
  Button,
  Stack,
} from "@mantine/core";
import {
  FiActivity,
  FiBattery,
  FiCpu,
  FiThermometer,
  FiWifi,
  FiNavigation,
  FiHardDrive,
  FiCamera,
  FiStopCircle,
  FiPlay,
} from "react-icons/fi";

interface RobotDetailsProps {
  selectedRobot: any;
  getStatusColor: (status: string) => string;
  onSendCommand: (command: any) => boolean;
}

const renderRobotDetails = ({
  selectedRobot,
  getStatusColor,
  onSendCommand,
}: RobotDetailsProps) => {
  if (!selectedRobot) {
    return (
      <Box p="md">
        <Paper p="xl" withBorder style={{ textAlign: "center" }}>
          <FiActivity size={48} style={{ opacity: 0.3 }} />
          <Text mt="md" c="dimmed">
            No robot selected or robot data unavailable.
          </Text>
        </Paper>
      </Box>
    );
  }

  console.log("Rendering details for robot:", selectedRobot);

  const fullData = selectedRobot.fullData || selectedRobot;

  const handleEmergencyStop = () => {
    onSendCommand({
      robot_id: selectedRobot.id,
      action: "emergency_stop",
    });
  };

  const handleResume = () => {
    onSendCommand({
      robot_id: selectedRobot.id,
      action: "resume",
    });
  };

  const handleDock = () => {
    onSendCommand({
      robot_id: selectedRobot.id,
      action: "dock",
    });
  };

  return (
    <Box p="md">
      <Text size="xl" fw={700} mb="md">
        Robot Details
      </Text>

      <Paper p="md" withBorder mb="md">
        <Group justify="space-between" mb="md">
          <div>
            <Text size="lg" fw={700}>
              {selectedRobot.name}
            </Text>
            <Text size="sm" c="dimmed">
              ID: {selectedRobot.id}
            </Text>
            {fullData?.model && (
              <Text size="sm" c="dimmed">
                Model: {fullData.model}
              </Text>
            )}
          </div>
          <div>
            <Badge size="lg" color={getStatusColor(selectedRobot.status)}>
              {selectedRobot.status}
            </Badge>
            {selectedRobot.is_emergency_stopped && (
              <Badge size="lg" color="red" ml="xs">
                EMERGENCY STOP
              </Badge>
            )}
          </div>
        </Group>

        <Group>
          <Button color="red" size="xs" onClick={handleEmergencyStop}>
            <FiStopCircle size={16} style={{ marginRight: "4px" }} />
            Emergency Stop
          </Button>
          <Button color="green" size="xs" onClick={handleResume}>
            <FiPlay size={16} style={{ marginRight: "4px" }} />
            Resume
          </Button>
          <Button color="yellow" size="xs" onClick={handleDock}>
            Dock
          </Button>
        </Group>
      </Paper>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="md">
        <Paper p="md" withBorder>
          <Group mb="xs">
            <FiBattery size={20} style={{ color: "#51cf66" }} />
            <Text size="sm" c="dimmed">
              Battery
            </Text>
          </Group>
          <Text size="xl" fw={700}>
            {selectedRobot.battery?.toFixed(1)}%
          </Text>
          <Progress
            value={selectedRobot.battery}
            color={selectedRobot.battery > 50 ? "green" : "yellow"}
            size="sm"
            mt="xs"
          />
        </Paper>

        <Paper p="md" withBorder>
          <Group mb="xs">
            <FiCpu size={20} style={{ color: "#339af0" }} />
            <Text size="sm" c="dimmed">
              CPU Usage
            </Text>
          </Group>
          <Text size="xl" fw={700}>
            {selectedRobot.cpu?.toFixed(1)}%
          </Text>
        </Paper>

        <Paper p="md" withBorder>
          <Group mb="xs">
            <FiThermometer size={20} style={{ color: "#ff6b6b" }} />
            <Text size="sm" c="dimmed">
              Temperature
            </Text>
          </Group>
          <Text size="xl" fw={700}>
            {selectedRobot.temperature?.toFixed(1)}°C
          </Text>
        </Paper>

        <Paper p="md" withBorder>
          <Group mb="xs">
            <FiHardDrive size={20} style={{ color: "#7950f2" }} />
            <Text size="sm" c="dimmed">
              Memory
            </Text>
          </Group>
          <Text size="xl" fw={700}>
            {selectedRobot.memory?.toFixed(1)}%
          </Text>
        </Paper>

        <Paper p="md" withBorder>
          <Group mb="xs">
            <FiWifi size={20} style={{ color: "#339af0" }} />
            <Text size="sm" c="dimmed">
              WiFi Signal
            </Text>
          </Group>
          <Text size="xl" fw={700}>
            {selectedRobot.signal?.toFixed(1)}%
          </Text>
        </Paper>

        <Paper p="md" withBorder>
          <Group mb="xs">
            <FiNavigation size={20} style={{ color: "#fcc419" }} />
            <Text size="sm" c="dimmed">
              Speed
            </Text>
          </Group>
          <Text size="xl" fw={700}>
            {selectedRobot.speed?.toFixed(2)} m/s
          </Text>
        </Paper>
      </SimpleGrid>

      {/* System Info */}
      {fullData && (
        <>
          <Paper p="md" withBorder mt="md">
            <Text size="lg" fw={600} mb="md">
              System Information
            </Text>
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  Serial Number
                </Text>
                <Text size="sm">{fullData.serial_number || "N/A"}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  Software Version
                </Text>
                <Text size="sm">{fullData.software_version || "N/A"}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  IP Address
                </Text>
                <Text size="sm">{fullData.ip_address || "N/A"}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  MAC Address
                </Text>
                <Text size="sm">{fullData.mac_address || "N/A"}</Text>
              </Group>
              <Group justify="space-between">
                <Text size="sm" c="dimmed">
                  ROS Domain
                </Text>
                <Text size="sm">{fullData.ros_domain || "N/A"}</Text>
              </Group>
            </Stack>
          </Paper>

          <Paper p="md" withBorder mt="md">
            <Text size="lg" fw={600} mb="md">
              Capabilities
            </Text>
            <Group>
              {fullData.capabilities?.camera && (
                <Badge color="blue">Camera</Badge>
              )}
              {fullData.capabilities?.lidar && (
                <Badge color="green">Lidar</Badge>
              )}
              {fullData.capabilities?.manipulator && (
                <Badge color="orange">Manipulator</Badge>
              )}
              {fullData.capabilities?.gps && <Badge color="violet">GPS</Badge>}
              {fullData.capabilities?.imu && <Badge color="cyan">IMU</Badge>}
            </Group>
          </Paper>

          <Paper p="md" withBorder mt="md">
            <Text size="lg" fw={600} mb="md">
              Camera Feed
            </Text>
            <div
              style={{
                width: "100%",
                height: "300px",
                background: "#1a1b1e",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1px solid #373a40",
              }}
            >
              <div style={{ textAlign: "center" }}>
                <FiCamera size={48} style={{ opacity: 0.3 }} />
                <Text c="dimmed" mt="sm">
                  Camera Feed Available
                </Text>
                <Text size="xs" c="dimmed">
                  Connect to {fullData.ros_domain}/camera/rgb topic
                </Text>
              </div>
            </div>
          </Paper>
        </>
      )}
    </Box>
  );
};

export default renderRobotDetails;
