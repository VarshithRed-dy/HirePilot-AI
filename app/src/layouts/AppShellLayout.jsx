import { AppShell, Badge, Group, NavLink, Text } from '@mantine/core';
import { Link, Outlet, useLocation } from 'react-router-dom';

export default function AppShellLayout() {
  const location = useLocation();

  return (
    <AppShell
      header={{ height: 64 }}
      navbar={{ width: 260, breakpoint: 'sm' }}
      padding="md"
    >
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <div>
            <Text fw={800}>HirePilot AI</Text>
            <Text size="xs" c="dimmed">
              Job Mission workflow for interview readiness
            </Text>
          </div>

          <Group gap="xs">
            <Badge variant="light">Workflow Demo Mode</Badge>
            <Badge variant="outline">Lemma Sync Enabled</Badge>
          </Group>
        </Group>
      </AppShell.Header>

      <AppShell.Navbar p="md">
        <NavLink
          component={Link}
          to="/dashboard"
          label="Dashboard"
          active={location.pathname === '/dashboard'}
        />

        <NavLink
          component={Link}
          to="/profile"
          label="Candidate Profile"
          active={location.pathname === '/profile'}
        />

        <NavLink
          component={Link}
          to="/missions/new"
          label="Create Job Mission"
          active={location.pathname === '/missions/new'}
        />

        <NavLink
          component={Link}
          to="/missions/demo-mission"
          label="Demo Mission"
          active={location.pathname.startsWith('/missions/demo-mission')}
        />
      </AppShell.Navbar>

      <AppShell.Main>
        <Outlet />
      </AppShell.Main>
    </AppShell>
  );
}
