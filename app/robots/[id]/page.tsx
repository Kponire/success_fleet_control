// app/robots/[id]/page.tsx
"use client";

import { useParams, useRouter } from "next/navigation";
import { useROS } from "@/context/ROSContext";
import renderRobotDetails from "@/components/renderRobotDetails";
import { Button, Container, Text, Paper, Box } from "@mantine/core";
import { FiArrowLeft } from "react-icons/fi";

export default function RobotDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { robots, getStatusColor, sendCommand } = useROS();

  const robotId = params?.id as string;
  const selectedRobot = robots.find((r) => r.id === robotId);

  if (!selectedRobot) {
    return (
      <Container p="md">
        <Button
          leftSection={<FiArrowLeft />}
          variant="subtle"
          onClick={() => router.push("/")}
          mb="md"
        >
          Back to Dashboard
        </Button>
        <Paper p="xl" withBorder style={{ textAlign: "center" }}>
          <Text size="lg" fw={500}>
            Robot with ID "{robotId}" was not found or is connecting...
          </Text>
        </Paper>
      </Container>
    );
  }

  return (
    <Box>
      <Button
        leftSection={<FiArrowLeft />}
        variant="subtle"
        onClick={() => router.push("/")}
        ml="md"
        mt="md"
      >
        Back to Dashboard
      </Button>
      {renderRobotDetails({
        selectedRobot,
        getStatusColor,
        onSendCommand: sendCommand,
      })}
    </Box>
  );
}
