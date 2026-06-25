import { AppShell, Group, NavLink, Text, Title } from "@mantine/core";
import { Link, useLocation } from "react-router-dom";

export default function AppShellLayout({ children }) {
  const location = useLocation();

  const links = [
    { label: "Dashboard", to: "/dashboard" },
    { label: "Candidate Profile", to: "/profile" },
    { label: "Create Mission", to: "/create-mission" },
  ];

  return (
    <AppShell header={{ height: 64 }} navbar={{ width: 260, breakpoint: "sm" }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md">
          <Title order={3}>HirePilot AI</Title>
          <Text c="dimmed">Job Mission workflow for interview readiness</Text>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        {links.map((link) => (
          <NavLink
            key={link.to}
            component={Link}
            to={link.to}
            label={link.label}
            active={location.pathname === link.to}
          />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}