import {
  Box,
  Text,
  Paper,
  Grid,
  Badge,
  TextInput,
  NumberInput,
  Group,
  Button,
} from "@mantine/core";

const renderRegistration = () => {
  return (
    <Box p="md">
      <Text size="xl" fw={700} mb="md">
        Robot Registration
      </Text>

      <Paper p="md" withBorder>
        <Grid>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <TextInput label="Robot ID" placeholder="Enter robot ID" mb="md" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <TextInput
              label="Robot Name"
              placeholder="Enter robot name"
              mb="md"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <TextInput label="Model" placeholder="Enter model number" mb="md" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <TextInput label="IP Address" placeholder="192.168.1.100" mb="md" />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <TextInput
              label="MAC Address"
              placeholder="00:00:00:00:00:00"
              mb="md"
            />
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <TextInput
              label="ROS Domain"
              placeholder="Enter ROS domain"
              mb="md"
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Text size="sm" fw={600} mb="xs">
              Capabilities
            </Text>
            <Group mb="md">
              <Badge variant="light" style={{ cursor: "pointer" }}>
                Camera
              </Badge>
              <Badge variant="light" style={{ cursor: "pointer" }}>
                Lidar
              </Badge>
              <Badge variant="light" style={{ cursor: "pointer" }}>
                Manipulator
              </Badge>
              <Badge variant="light" style={{ cursor: "pointer" }}>
                GPS
              </Badge>
              <Badge variant="light" style={{ cursor: "pointer" }}>
                IMU
              </Badge>
            </Group>
          </Grid.Col>
          <Grid.Col span={{ base: 12, md: 6 }}>
            <NumberInput
              label="Battery Capacity (mAh)"
              placeholder="5000"
              mb="md"
            />
          </Grid.Col>
          <Grid.Col span={12}>
            <Button>Register Robot</Button>
          </Grid.Col>
        </Grid>
      </Paper>
    </Box>
  );
};

export default renderRegistration;
