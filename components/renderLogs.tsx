import { Box, Text, Paper, Timeline } from "@mantine/core";
import { FiAlertTriangle, FiClock } from "react-icons/fi";

const renderLogs = ({ logs }: { logs: any[] }) => {
  return (
    <Box p="md">
      <Text size="xl" fw={700} mb="md">
        Robot Logs
      </Text>

      <Paper p="md" withBorder>
        <Timeline active={logs.length - 1} bulletSize={24} lineWidth={2}>
          {logs.map((log, index) => (
            <Timeline.Item
              key={index}
              bullet={
                log.type === "error" ? (
                  <FiAlertTriangle size={12} />
                ) : log.type === "warning" ? (
                  <FiAlertTriangle size={12} />
                ) : (
                  <FiClock size={12} />
                )
              }
              title={log.event}
              color={
                log.type === "error"
                  ? "red"
                  : log.type === "warning"
                    ? "yellow"
                    : "blue"
              }
            >
              <Text c="dimmed" size="sm">
                {log.robot}
              </Text>
              <Text size="xs" mt={4}>
                {log.time}
              </Text>
            </Timeline.Item>
          ))}
        </Timeline>
      </Paper>
    </Box>
  );
};

export default renderLogs;
