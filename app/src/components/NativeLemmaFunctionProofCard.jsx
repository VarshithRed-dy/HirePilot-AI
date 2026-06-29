import { Badge, Card, Code, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';

export default function NativeLemmaFunctionProofCard({
  functionName = 'hirepilot_evaluate_mock_answer',
  executionMode = 'local_fallback',
}) {
  const isLocalFallback = executionMode === 'local_fallback';

  return (
    <Card withBorder radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start">
          <div>
            <Group gap="xs">
              <Title order={4}>Native Lemma Function</Title>

              <Badge variant="light">
                CLI Verified
              </Badge>
            </Group>

            <Text c="dimmed" size="sm" mt={4}>
              The native Lemma function was validated directly through the Lemma
              CLI with weak and strong Docker Compose answers.
            </Text>
          </div>

          <Badge variant="light">
            V2.6 Proof
          </Badge>
        </Group>

        <Stack gap="xs">
          <Text size="sm">
            Function:{' '}
            <Code>
              {functionName}
            </Code>
          </Text>

          <Text size="sm" c="dimmed">
            This function evaluates mock interview answers and returns score,
            verdict, risk level, missing concepts, weakness tags, and practice
            recommendations.
          </Text>
        </Stack>

        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <Card withBorder radius="md" p="md">
            <Stack gap={4}>
              <Group justify="space-between">
                <Text fw={700}>Weak Docker Answer</Text>
                <Badge variant="light">
                  High Risk
                </Badge>
              </Group>

              <Text size="sm" c="dimmed">
                “Docker Compose helps run backend, frontend, and database
                together.”
              </Text>

              <Text fw={700}>
                Weak / 42 / High risk
              </Text>

              <Text size="xs" c="dimmed">
                Missing internal Docker network, service discovery, db hostname,
                localhost vs container hostname, and startup dependency details.
              </Text>
            </Stack>
          </Card>

          <Card withBorder radius="md" p="md">
            <Stack gap={4}>
              <Group justify="space-between">
                <Text fw={700}>Strong Docker Answer</Text>
                <Badge variant="light">
                  Low Risk
                </Badge>
              </Group>

              <Text size="sm" c="dimmed">
                Covers internal network, service-name communication, db hostname,
                localhost behavior, health checks, and startup dependencies.
              </Text>

              <Text fw={700}>
                Strong / 88 / Low risk
              </Text>

              <Text size="xs" c="dimmed">
                Confirms that the native Lemma function can distinguish weak and
                strong interview explanations.
              </Text>
            </Stack>
          </Card>
        </SimpleGrid>

        {isLocalFallback && (
          <Text size="sm" c="dimmed">
            Hosted UI is currently using guarded local fallback when browser
            auth, CORS, or runtime constraints prevent direct function execution.
            The native Lemma function proof remains valid through CLI execution.
          </Text>
        )}
      </Stack>
    </Card>
  );
}