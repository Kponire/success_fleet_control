import {
  Box,
  Text,
  Paper,
  Grid,
  SimpleGrid,
  Badge,
  Stack,
  Group,
} from "@mantine/core";
import { FiAlertTriangle } from "react-icons/fi";

const renderAlerts = ({ alerts }: { alerts: any[] }) => {
  return (
    <Box p="md">
      <Text size="xl" fw={700} mb="md">
        Active Alerts
      </Text>

      <Stack>
        {alerts.map((alert) => (
          <Paper
            key={alert.id}
            p="md"
            withBorder
            style={{
              borderLeft: `4px solid ${alert.type === "critical" ? "#ff6b6b" : alert.type === "warning" ? "#fcc419" : "#339af0"}`,
            }}
          >
            <Group justify="space-between">
              <Group>
                <FiAlertTriangle
                  size={20}
                  style={{
                    color:
                      alert.type === "critical"
                        ? "#ff6b6b"
                        : alert.type === "warning"
                          ? "#fcc419"
                          : "#339af0",
                  }}
                />
                <div>
                  <Text size="sm" fw={500}>
                    {alert.message}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {alert.time}
                  </Text>
                </div>
              </Group>
              <Badge
                color={
                  alert.type === "critical"
                    ? "red"
                    : alert.type === "warning"
                      ? "yellow"
                      : "blue"
                }
              >
                {alert.type}
              </Badge>
            </Group>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
};

export default renderAlerts;
