import { Badge } from '@mantine/core';

const statusColor = {
  active: 'blue',
  created: 'blue',
  practice_needed: 'orange',
  practice_plan_updated: 'orange',
  ready_to_apply: 'green',
  applied: 'green',
  archived: 'gray',
};

export default function MissionStatusBadge({ status }) {
  const value = status || 'active';

  return (
    <Badge color={statusColor[value] || 'gray'} variant="light">
      {value.replaceAll('_', ' ')}
    </Badge>
  );
}