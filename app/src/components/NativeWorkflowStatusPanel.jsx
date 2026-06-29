import { Alert, Card, Group, Stack, Text, Badge } from '@mantine/core';
import { IconInfoCircle, IconRoute } from '@tabler/icons-react';

export default function NativeWorkflowStatusPanel({ missionState = {} }) {
  const executionMode =
    missionState.mockAnswerExecutionMode ||
    missionState.mock_answer_execution_mode ||
    missionState.executionMode ||
    missionState.execution_mode ||
    'local_fallback';

  const latestAttemptId =
    missionState.latestAttemptId ||
    missionState.latest_attempt_id ||
    null;

  const latestAttemptNumber =
    missionState.latestAttemptNumber ||
    missionState.latest_attempt_number ||
    null;

  const nativeFunctionAttempted =
    missionState.nativeFunctionAttempted ||
    missionState.native_function_attempted ||
    false;

  const nativeWorkflowAttempted =
    missionState.nativeWorkflowAttempted ||
    missionState.native_workflow_attempted ||
    false;

  return (
    <Card withBorder radius="lg" p="lg">
      <Stack gap="sm">
        <Group justify="space-between">
          <div>
            <Text fw={700}>V2.6 Execution Path</Text>
            <Text size="sm" c="dimmed">
              Shows whether the latest mock-answer evaluation used local fallback,
              a Lemma function, or a Lemma workflow path.
            </Text>
          </div>

          <Badge variant="light" leftSection={<IconRoute size={14} />}>
            {executionMode}
          </Badge>
        </Group>

        <Group gap="xs">
          <Badge variant="light">
            Attempt #{latestAttemptNumber || 1}
          </Badge>

          {latestAttemptId && (
            <Badge variant="light">
              {latestAttemptId}
            </Badge>
          )}

          <Badge variant="light">
            Function attempted: {nativeFunctionAttempted ? 'Yes' : 'No'}
          </Badge>

          <Badge variant="light">
            Workflow attempted: {nativeWorkflowAttempted ? 'Yes' : 'No'}
          </Badge>
        </Group>

        {executionMode === 'local_fallback' && (
          <Alert variant="light" icon={<IconInfoCircle size={16} />}>
            Local deterministic fallback is active. This keeps the demo stable
            even if the native Lemma function/workflow path is unavailable.
          </Alert>
        )}
      </Stack>
    </Card>
  );
}