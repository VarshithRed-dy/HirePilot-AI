import { Badge, Card, Group, List, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { candidateProfile } from '../demo/candidateProfile';

export default function Profile() {
  return (
    <Stack gap="lg">
      <div>
        <Title order={2}>Candidate Profile</Title>
        <Text c="dimmed">
          This profile becomes the source of evidence for every Job Mission.
        </Text>
      </div>

      <Card withBorder radius="md" p="lg">
        <Title order={3}>{candidateProfile.name}</Title>
        <Text c="dimmed">{candidateProfile.education}</Text>

        <Text fw={700} mt="lg">Target Roles</Text>
        <Group mt="xs">
          {candidateProfile.targetRoles.map((role) => (
            <Badge key={role} variant="light">{role}</Badge>
          ))}
        </Group>

        <Text fw={700} mt="lg">Skills</Text>
        <Group mt="xs">
          {candidateProfile.skills.map((skill) => (
            <Badge key={skill} variant="outline">{skill}</Badge>
          ))}
        </Group>
      </Card>

      <SimpleGrid cols={{ base: 1, md: 2 }}>
        <Card withBorder radius="md" p="lg">
          <Title order={4}>Projects</Title>
          <Stack mt="md">
            {candidateProfile.projects.map((project) => (
              <div key={project.name}>
                <Text fw={700}>{project.name}</Text>
                <Text size="sm" c="dimmed">{project.summary}</Text>
              </div>
            ))}
          </Stack>
        </Card>

        <Card withBorder radius="md" p="lg">
          <Title order={4}>Known Weak Areas</Title>
          <List mt="md">
            {candidateProfile.knownWeakAreas.map((area) => (
              <List.Item key={area}>{area}</List.Item>
            ))}
          </List>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}
