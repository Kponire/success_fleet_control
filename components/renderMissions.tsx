// components/renderMissions.tsx
"use client";

import {
  Box,
  Text,
  Paper,
  Progress,
  Button,
  Badge,
  Table,
  Group,
  ActionIcon,
  Modal,
  Select,
  Stack,
  Skeleton,
  Tooltip,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  FiPlay,
  FiStopCircle,
  FiPause,
  FiPlus,
  FiRefreshCw,
} from "react-icons/fi";
import { useState } from "react";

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
}

interface MissionsProps {
  missions: MissionData[];
  robots: RobotData[];
  onSendCommand: (command: any) => boolean;
}

const renderMissions = ({ missions, robots, onSendCommand }: MissionsProps) => {
  const [opened, { open, close }] = useDisclosure(false);
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [selectedRobot, setSelectedRobot] = useState<string | null>(null);

  const missionTemplates = [
    { value: "move_to_point", label: "Move to Point A" },
    { value: "inspect_room", label: "Inspect Room" },
    { value: "patrol_building", label: "Patrol Building" },
    { value: "deliver_item", label: "Deliver Item" },
    { value: "follow_route", label: "Follow Route" },
    { value: "dock", label: "Dock" },
    { value: "recharge", label: "Recharge" },
    { value: "emergency_stop", label: "Emergency Stop" },
    { value: "scan_area", label: "Scan Area" },
    { value: "return_home", label: "Return Home" },
  ];

  const handleCreateMission = () => {
    if (!selectedTemplate) return;

    const command = {
      action: "create",
      template: selectedTemplate,
      priority: "medium",
      robot_id: selectedRobot,
    };

    if (onSendCommand(command)) {
      close();
      setSelectedTemplate(null);
      setSelectedRobot(null);
    }
  };

  const handleMissionAction = (missionId: string, action: string) => {
    onSendCommand({
      action,
      mission_id: missionId,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "executing":
        return "blue";
      case "completed":
        return "green";
      case "failed":
        return "red";
      case "pending":
        return "gray";
      case "accepted":
        return "cyan";
      case "paused":
        return "yellow";
      case "cancelled":
        return "dark";
      default:
        return "gray";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "red";
      case "high":
        return "orange";
      case "medium":
        return "yellow";
      case "low":
        return "gray";
      default:
        return "gray";
    }
  };

  const formatTime = (timestamp: number | null) => {
    if (!timestamp) return "Not started";
    return new Date(timestamp * 1000).toLocaleString();
  };

  const getRobotName = (robotId: string | null) => {
    if (!robotId) return "Unassigned";
    const robot = robots.find((r) => r.id === robotId);
    return robot ? robot.name : robotId;
  };

  return (
    <Box p="md">
      <Group justify="space-between" mb="md">
        <div>
          <Text size="xl" fw={700}>
            Mission Management
          </Text>
          <Text size="sm" c="dimmed">
            {missions.length} total missions
          </Text>
        </div>
        <Button leftSection={<FiPlus size={16} />} onClick={open}>
          Create Mission
        </Button>
      </Group>

      <Modal
        opened={opened}
        onClose={close}
        title="Create New Mission"
        size="lg"
      >
        <Stack>
          <Select
            label="Mission Type"
            placeholder="Select mission template"
            data={missionTemplates}
            value={selectedTemplate}
            onChange={setSelectedTemplate}
            searchable
          />
          <Select
            label="Assign Robot (Optional)"
            placeholder="Select robot or leave empty for auto-assign"
            data={[
              { value: "", label: "Auto-assign" },
              ...robots.map((r) => ({
                value: r.id,
                label: `${r.name} (${r.id}) - ${r.status}`,
              })),
            ]}
            value={selectedRobot}
            onChange={setSelectedRobot}
            clearable
            searchable
          />
          <Button onClick={handleCreateMission} disabled={!selectedTemplate}>
            Create Mission
          </Button>
        </Stack>
      </Modal>

      {missions.length === 0 ? (
        <Paper p="xl" withBorder style={{ textAlign: "center" }}>
          <Text c="dimmed" size="lg">
            No missions available
          </Text>
          <Text c="dimmed" size="sm" mt="xs">
            Create a new mission to get started
          </Text>
        </Paper>
      ) : (
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Mission</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Robot</Table.Th>
              <Table.Th>Priority</Table.Th>
              <Table.Th>Progress</Table.Th>
              <Table.Th>Start Time</Table.Th>
              <Table.Th>Actions</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {missions.map((mission) => (
              <Table.Tr key={mission.mission_id}>
                <Table.Td>
                  <Text size="sm" fw={500}>
                    {mission.name}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {mission.mission_id} - {mission.task_type}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge color={getStatusColor(mission.status)}>
                    {mission.status}
                  </Badge>
                  {mission.error_message && (
                    <Tooltip label={mission.error_message}>
                      <Badge color="red" size="xs" ml="xs">
                        !
                      </Badge>
                    </Tooltip>
                  )}
                </Table.Td>
                <Table.Td>
                  <Text size="sm">
                    {getRobotName(mission.assigned_robot_id)}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Badge
                    color={getPriorityColor(mission.priority)}
                    variant="light"
                  >
                    {mission.priority}
                  </Badge>
                </Table.Td>
                <Table.Td style={{ minWidth: "150px" }}>
                  <Group gap="xs">
                    <Progress
                      value={mission.progress}
                      size="sm"
                      style={{ width: "100px" }}
                      color={
                        mission.status === "completed"
                          ? "green"
                          : mission.status === "failed"
                            ? "red"
                            : "blue"
                      }
                    />
                    <Text size="xs">{mission.progress.toFixed(0)}%</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Text size="sm">{formatTime(mission.start_time)}</Text>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs">
                    {mission.status === "paused" ||
                    mission.status === "pending" ? (
                      <ActionIcon
                        variant="light"
                        color="blue"
                        size="sm"
                        onClick={() =>
                          handleMissionAction(mission.mission_id, "resume")
                        }
                        title="Resume"
                      >
                        <FiPlay size={14} />
                      </ActionIcon>
                    ) : mission.status === "executing" ? (
                      <ActionIcon
                        variant="light"
                        color="yellow"
                        size="sm"
                        onClick={() =>
                          handleMissionAction(mission.mission_id, "pause")
                        }
                        title="Pause"
                      >
                        <FiPause size={14} />
                      </ActionIcon>
                    ) : null}

                    {(mission.status === "executing" ||
                      mission.status === "paused") && (
                      <ActionIcon
                        variant="light"
                        color="red"
                        size="sm"
                        onClick={() =>
                          handleMissionAction(mission.mission_id, "cancel")
                        }
                        title="Cancel"
                      >
                        <FiStopCircle size={14} />
                      </ActionIcon>
                    )}

                    {mission.status === "failed" && (
                      <ActionIcon
                        variant="light"
                        color="green"
                        size="sm"
                        onClick={() =>
                          handleMissionAction(mission.mission_id, "resume")
                        }
                        title="Retry"
                      >
                        <FiRefreshCw size={14} />
                      </ActionIcon>
                    )}
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}
    </Box>
  );
};

export default renderMissions;
