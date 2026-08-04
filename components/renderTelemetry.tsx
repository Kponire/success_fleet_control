import { MappedRobot } from "@/context/ROSContext";
import {
  Box,
  Text,
  Paper,
  Divider,
  Badge,
  Stack,
  Group,
  SimpleGrid,
} from "@mantine/core";

const renderTelemetry = (robots: MappedRobot[]) => {
  return (
    <Box p="md">
      <Group justify="space-between" mb="md">
        <Text size="xl" fw={700}>
          Live Telemetry
        </Text>
        <Badge color="green" variant="filled">
          Live
        </Badge>
      </Group>

      <SimpleGrid cols={{ base: 1, sm: 2, md: 4 }} spacing="md">
        {robots.map((robot) => (
          <Paper key={robot.id} p="md" withBorder>
            <Text size="sm" fw={600} mb="xs">
              {robot.name}
            </Text>
            <Divider mb="xs" />
            <Stack gap="xs">
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  Battery
                </Text>
                <Text size="xs" fw={500}>
                  {robot.battery}%
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  CPU
                </Text>
                <Text size="xs" fw={500}>
                  {robot.cpu}%
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  Memory
                </Text>
                <Text size="xs" fw={500}>
                  {robot.memory}%
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  Temperature
                </Text>
                <Text size="xs" fw={500}>
                  {robot.temperature}°C
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  Speed
                </Text>
                <Text size="xs" fw={500}>
                  {robot.speed} m/s
                </Text>
              </Group>
              <Group justify="space-between">
                <Text size="xs" c="dimmed">
                  Signal
                </Text>
                <Text size="xs" fw={500}>
                  {robot.signal}%
                </Text>
              </Group>
            </Stack>
          </Paper>
        ))}
      </SimpleGrid>
    </Box>
  );
};

export default renderTelemetry;
