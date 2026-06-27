import { Badge, Card, Group, Stack, Text, Title } from '@mantine/core';

export default function CandidateEvidenceLibraryPanel({ evidenceItems }) {
  return (
    <Card withBorder radius="md" padding="lg">
      <Stack gap="md">
        <div>
          <Title order={3}>Candidate Evidence Library</Title>
          <Text size="sm" c="dimmed" mt={4}>
            HirePilot matches extracted job requirements against this candidate evidence.
          </Text>
        </div>

        {(evidenceItems || []).map((item) => (
          <Card key={item.id} withBorder radius="md" padding="md">
            <Group justify="space-between" align="flex-start">
              <div>
                <Text fw={600}>{item.title}</Text>
                <Text size="sm" c="dimmed" mt={4}>
                  {item.summary}
                </Text>
              </div>

              <Badge
                color={
                  item.strength === 'Strong'
                    ? 'green'
                    : item.strength === 'Partial'
                      ? 'yellow'
                      : 'red'
                }
                variant="light"
              >
                {item.strength}
              </Badge>
            </Group>

            <Group gap="xs" mt="sm">
              {(item.skills || []).slice(0, 6).map((skill) => (
                <Badge key={skill} size="xs" variant="outline">
                  {skill}
                </Badge>
              ))}
            </Group>
          </Card>
        ))}
      </Stack>
    </Card>
  );
}