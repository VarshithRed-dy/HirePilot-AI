import { Badge, Group, Text } from '@mantine/core';
import {
  IconCloud,
  IconDeviceDesktop,
  IconGitBranch,
  IconClock,
} from '@tabler/icons-react';

import { getExecutionModeLabel } from '../utils/executionModeUtils';

function getModeConfig(mode) {
  if (mode === 'lemma_workflow') {
    return {
      label: getExecutionModeLabel(mode),
      icon: <IconGitBranch size={14} />,
    };
  }

  if (mode === 'lemma_function') {
    return {
      label: getExecutionModeLabel(mode),
      icon: <IconCloud size={14} />,
    };
  }

  if (mode === 'local_fallback') {
    return {
      label: getExecutionModeLabel(mode),
      icon: <IconDeviceDesktop size={14} />,
    };
  }

  return {
    label: getExecutionModeLabel('not_evaluated'),
    icon: <IconClock size={14} />,
  };
}

export default function WorkflowExecutionModeBadge({ mode = 'not_evaluated' }) {
  const config = getModeConfig(mode);

  return (
    <Group gap="xs">
      <Text size="xs" c="dimmed">
        Execution:
      </Text>

      <Badge variant="light" leftSection={config.icon}>
        {config.label}
      </Badge>
    </Group>
  );
}