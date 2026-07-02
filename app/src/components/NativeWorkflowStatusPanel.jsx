import { Alert, Card, Group, Stack, Text, Badge } from '@mantine/core';
import { IconInfoCircle, IconRoute } from '@tabler/icons-react';

import {
  getDisplayExecutionMode,
  getExecutionModeLabel,
  getExecutionStatusLabel,
  wasNativeFunctionAttempted,
  wasNativeWorkflowAttempted,
} from '../utils/executionModeUtils';

export default function NativeWorkflowStatusPanel({ missionState = {} }) {
  const executionMode = getDisplayExecutionMode(missionState);
  const executionLabel = getExecutionModeLabel(executionMode);
  const statusLabel = getExecutionStatusLabel(executionMode);

  const latestAttemptId =
    missionState.latestAttemptId ||
    missionState.latest_attempt_id ||
    null;

  const latestAttemptNumber =
    missionState.latestAttemptNumber ||
    missionState.latest_attempt_number ||
    null;

  const nativeFunctionAttempted = wasNativeFunctionAttempted(missionState);
  const nativeWorkflowAttempted = wasNativeWorkflowAttempted(missionState);

  return (
    <Card withBorder radius="lg" p="lg">
      <Stack gap="sm">
        <Group justify="space-between">
          <div>
            <Text fw={700}>V2.6 Execution Path</Text>
            <Text size="sm" c="dimmed">
              Shows whether the latest mock-answer evaluation is waiting,
              used a Lemma function, a Lemma workflow, or guarded fallback.
            </Text>
          </div>

          <Badge variant="light" leftSection={<IconRoute size={14} />}>
            {executionLabel}
          </Badge>
        </Group>

        <Text size="sm" c="dimmed">
          Status: {statusLabel}
        </Text>

        <Group gap="xs">
          {executionMode !== 'not_evaluated' && latestAttemptNumber && (
            <Badge variant="light">
              Attempt #{latestAttemptNumber}
            </Badge>
          )}

          {executionMode !== 'not_evaluated' && latestAttemptId && (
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

        {executionMode === 'not_evaluated' && (
          <Alert variant="light" icon={<IconInfoCircle size={16} />}>
            Submit a mock answer to run the evaluation path.
          </Alert>
        )}

        {executionMode === 'lemma_function' && (
          <Alert variant="light" icon={<IconInfoCircle size={16} />}>
            The latest mock-answer attempt ran through the native Lemma
            function path.
          </Alert>
        )}

        {executionMode === 'lemma_workflow' && (
          <Alert variant="light" icon={<IconInfoCircle size={16} />}>
            The latest mock-answer attempt ran through the native Lemma
            workflow path.
          </Alert>
        )}

        {executionMode === 'local_fallback' && (
          <Alert variant="light" icon={<IconInfoCircle size={16} />}>
            Local deterministic fallback handled the latest attempt. The native
            Lemma function remains CLI verified.
          </Alert>
        )}
      </Stack>
    </Card>
  );
}