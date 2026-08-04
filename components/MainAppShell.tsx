// components/MainAppShell.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDisclosure } from "@mantine/hooks";
import {
  AppShell,
  Burger,
  Group,
  Text,
  Badge,
  Stack,
  NavLink,
} from "@mantine/core";
import {
  FiHome,
  FiMap,
  FiActivity,
  FiRadio,
  FiTarget,
  FiList,
  FiSettings,
  FiAlertTriangle,
  FiBarChart2,
  FiPlus,
  FiClock,
} from "react-icons/fi";
import { useROS } from "@/context/ROSContext";

const navigationItems = [
  { label: "Dashboard", icon: FiHome, href: "/" },
  { label: "Fleet Map", icon: FiMap, href: "/map" },
  { label: "Robot Details", icon: FiActivity, href: "/robot-details" },
  { label: "Live Telemetry", icon: FiRadio, href: "/telemetry" },
  { label: "Mission Management", icon: FiTarget, href: "/missions" },
  { label: "Task Queue", icon: FiList, href: "/tasks" },
  { label: "Remote Control", icon: FiSettings, href: "/control" },
  { label: "Robot Logs", icon: FiClock, href: "/logs" },
  { label: "Alerts", icon: FiAlertTriangle, href: "/alerts" },
  { label: "Fleet Analytics", icon: FiBarChart2, href: "/analytics" },
  { label: "Robot Registration", icon: FiPlus, href: "/registration" },
];

export default function MainAppShell({ children }: { children: React.ReactNode }) {
  const [opened, { toggle }] = useDisclosure();
  const pathname = usePathname();
  const { isConnected } = useROS();

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{
        width: 250,
        breakpoint: "sm",
        collapsed: { desktop: false, mobile: !opened },
      }}
      padding={0}
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <Group>
            <Burger
              opened={opened}
              onClick={toggle}
              hiddenFrom="sm"
              size="sm"
            />
            <FiRadio size={24} style={{ color: "#339af0" }} />
            <Text size="lg" fw={700}>
              FleetControl
            </Text>
          </Group>
          <Group>
            <Badge color={isConnected ? "green" : "red"} variant="dot">
              {isConnected ? "System Online" : "System Offline"}
            </Badge>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="xs">
        <Stack gap={0}>
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <NavLink
                key={item.href}
                component={Link}
                href={item.href}
                label={item.label}
                leftSection={<Icon size={18} />}
                active={isActive}
                style={{ borderRadius: "4px" }}
              />
            );
          })}
        </Stack>
      </AppShell.Navbar>

      <AppShell.Main style={{ minHeight: "100vh" }}>{children}</AppShell.Main>
    </AppShell>
  );
}