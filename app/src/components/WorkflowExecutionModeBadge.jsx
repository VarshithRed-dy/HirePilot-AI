import { Badge, Group, Text } from '@mantine/core';
import {
  IconCloud,
  IconDeviceDesktop,
  IconGitBranch,
} from '@tabler/icons-react';

function getModeConfig(mode) {
  if (mode === 'lemma_workflow') {
    return {
      label: 'Lemma Workflow',
      icon: <IconGitBranch size={14} />,
    };
  }

  if (mode === 'lemma_function') {
    return {
      label: 'Lemma Function',
      icon: <IconCloud size={14} />,
    };
  }

  return {
    label: 'Local Fallback',
    icon: <IconDeviceDesktop size={14} />,
  };
}

export default function WorkflowExecutionModeBadge({ mode }) {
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