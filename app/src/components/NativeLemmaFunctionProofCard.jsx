import { Badge, Card, Group, Stack, Text } from '@mantine/core';
import { IconCheck, IconCloudCode } from '@tabler/icons-react';

import { getDisplayExecutionMode } from '../utils/executionModeUtils';

function getProofMessage(executionMode) {
  if (executionMode === 'lemma_function') {
    return 'Latest hosted attempt ran through the native Lemma function path.';
  }

  if (executionMode === 'lemma_workflow') {
    return 'Latest hosted attempt ran through the native Lemma workflow path.';
  }

  if (executionMode === 'local_fallback') {
    return 'Latest hosted attempt used guarded local fallback. The native Lemma function remains CLI verified.';
  }

  return 'Submit a mock answer to run the evaluation path. The deployed Lemma function is ready and CLI verified.';
}

export default function NativeLemmaFunctionProofCard({ missionState = {} }) {
  const executionMode = getDisplayExecutionMode(missionState);

  return (
    <Card withBorder radius="lg" p="lg">
      <Stack gap="sm">
        <Group justify="space-between" align="flex-start">
          <div>
            <Group gap="xs">
              <IconCloudCode size={20} />
              <Text fw={700}>Native Lemma Function</Text>
            </Group>

            <Text size="sm" c="dimmed" mt={4}>
              Function: <strong>hirepilot_evaluate_mock_answer</strong>
            </Text>
          </div>

          <Badge variant="light" leftSection={<IconCheck size={14} />}>
            CLI Verified
          </Badge>
        </Group>

        <Text size="sm" c="dimmed">
          {getProofMessage(executionMode)}
        </Text>

        <Stack gap={4}>
          <Text size="sm">
            <strong>Weak Docker Answer</strong> → Weak / 42 / High risk
          </Text>

          <Text size="sm">
            <strong>Strong Docker Answer</strong> → Strong / 88 / Low risk
          </Text>
        </Stack>
      </Stack>
    </Card>
  );
}