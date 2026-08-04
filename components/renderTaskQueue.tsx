// components/renderTaskQueue.tsx
"use client";

import {
  Box,
  Text,
  Paper,
  Grid,
  Button,
  Badge,
  Stack,
  Group,
  ActionIcon,
  Modal,
  TextInput,
  Select,
  Skeleton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  FiArrowUp,
  FiArrowDown,
  FiRefreshCw,
  FiStopCircle,
  FiPlus,
  FiTrash2,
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

interface TaskQueueProps {
  robots: RobotData[];
  onSendCommand: (command: any) => boolean;
}

const renderTaskQueue = ({ robots, onSendCommand }: TaskQueueProps) => {
  const [opened, { open, close }] = useDisclosure(false);
  const [newTask, setNewTask] = useState("");
  const [selectedRobotForTask, setSelectedRobotForTask] = useState<
    string | null
  >(null);

  const handleAddTask = () => {
    if (!selectedRobotForTask || !newTask) return;

    onSendCommand({
      action: "add_task",
      robot_id: selectedRobotForTask,
      task: newTask,
    });

    setNewTask("");
    setSelectedRobotForTask(null);
    close();
  };

  const handleReorderTask = (
    robotId: string,
    taskIndex: number,
    direction: "up" | "down",
  ) => {
    onSendCommand({
      action: "reorder_task",
      robot_id: robotId,
      task_index: taskIndex,
      direction,
    });
  };

  const handleCancelTask = (robotId: string, taskIndex: number) => {
    onSendCommand({
      action: "cancel_task",
      robot_id: robotId,
      task_index: taskIndex,
    });
  };

  const handleRetryTask = (robotId: string, taskIndex: number) => {
    onSendCommand({
      action: "retry_task",
      robot_id: robotId,
      task_index: taskIndex,
    });
  };

  const handleClearTasks = (robotId: string) => {
    onSendCommand({
      action: "clear_tasks",
      robot_id: robotId,
    });
  };

  return (
    <Box p="md">
      <Group justify="space-between" mb="md">
        <div>
          <Text size="xl" fw={700}>
            Task Queue
          </Text>
          <Text size="sm" c="dimmed">
            Managing tasks for {robots.length} robots
          </Text>
        </div>
        <Button leftSection={<FiPlus size={16} />} onClick={open}>
          Add Task
        </Button>
      </Group>

      <Modal opened={opened} onClose={close} title="Add New Task" size="md">
        <Stack>
          <Select
            label="Assign to Robot"
            placeholder="Select robot"
            data={robots.map((r) => ({
              value: r.id,
              label: `${r.name} (${r.id})`,
            }))}
            value={selectedRobotForTask}
            onChange={setSelectedRobotForTask}
            searchable
          />
          <TextInput
            label="Task Description"
            placeholder="Enter task description"
            value={newTask}
            onChange={(e) => setNewTask(e.currentTarget.value)}
          />
          <Button
            onClick={handleAddTask}
            disabled={!selectedRobotForTask || !newTask}
          >
            Add Task
          </Button>
        </Stack>
      </Modal>

      {robots.length === 0 ? (
        <Paper p="xl" withBorder style={{ textAlign: "center" }}>
          <Text c="dimmed" size="lg">
            No robots available
          </Text>
          <Text c="dimmed" size="sm" mt="xs">
            Connect to ROS2 to see robot task queues
          </Text>
        </Paper>
      ) : (
        <Grid>
          {robots.map((robot) => (
            <Grid.Col key={robot.id} span={{ base: 12, md: 6 }}>
              <Paper p="md" withBorder style={{ height: "100%" }}>
                <Group justify="space-between" mb="sm">
                  <div>
                    <Text size="lg" fw={600}>
                      {robot.name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {robot.id} - {robot.status}
                    </Text>
                  </div>
                  <Group gap="xs">
                    <Badge color={robot.status === "working" ? "blue" : "gray"}>
                      {robot.task || "Idle"}
                    </Badge>
                    <ActionIcon
                      variant="light"
                      color="red"
                      size="sm"
                      onClick={() => handleClearTasks(robot.id)}
                      title="Clear all tasks"
                    >
                      <FiTrash2 size={14} />
                    </ActionIcon>
                  </Group>
                </Group>

                <Stack gap="sm">
                  {robot.fullData?.task_queue &&
                  robot.fullData.task_queue.length > 0 ? (
                    robot.fullData.task_queue.map(
                      (task: string, index: number) => (
                        <Paper key={index} p="sm" withBorder>
                          <Group justify="space-between">
                            <Group gap="xs">
                              <Badge
                                size="sm"
                                variant={index === 0 ? "filled" : "light"}
                                color={index === 0 ? "blue" : "gray"}
                              >
                                {index + 1}
                              </Badge>
                              <Text size="sm">{task}</Text>
                            </Group>
                            <Group gap="xs">
                              {index > 0 && (
                                <ActionIcon
                                  variant="light"
                                  color="blue"
                                  size="sm"
                                  onClick={() =>
                                    handleReorderTask(robot.id, index, "up")
                                  }
                                  title="Move up"
                                >
                                  <FiArrowUp size={14} />
                                </ActionIcon>
                              )}
                              {index < robot.fullData.task_queue.length - 1 && (
                                <ActionIcon
                                  variant="light"
                                  color="blue"
                                  size="sm"
                                  onClick={() =>
                                    handleReorderTask(robot.id, index, "down")
                                  }
                                  title="Move down"
                                >
                                  <FiArrowDown size={14} />
                                </ActionIcon>
                              )}
                              <ActionIcon
                                variant="light"
                                color="red"
                                size="sm"
                                onClick={() =>
                                  handleCancelTask(robot.id, index)
                                }
                                title="Cancel task"
                              >
                                <FiStopCircle size={14} />
                              </ActionIcon>
                              <ActionIcon
                                variant="light"
                                color="green"
                                size="sm"
                                onClick={() => handleRetryTask(robot.id, index)}
                                title="Retry task"
                              >
                                <FiRefreshCw size={14} />
                              </ActionIcon>
                            </Group>
                          </Group>
                        </Paper>
                      ),
                    )
                  ) : (
                    <Paper p="md" withBorder style={{ textAlign: "center" }}>
                      <Text size="sm" c="dimmed">
                        No tasks in queue
                      </Text>
                    </Paper>
                  )}
                </Stack>
              </Paper>
            </Grid.Col>
          ))}
        </Grid>
      )}
    </Box>
  );
};

export default renderTaskQueue;
