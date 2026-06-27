import { Badge } from '@mantine/core';

export default function SyncStatusBadge({ lastSyncedAt, lastSyncSummary }) {
  if (!lastSyncedAt) {
    return (
      <Badge color="gray" variant="light">
        Not synced
      </Badge>
    );
  }

  if (lastSyncSummary?.ok === false) {
    return (
      <Badge color="red" variant="light">
        Sync issue
      </Badge>
    );
  }

  return (
    <Badge color="green" variant="light">
      Synced
    </Badge>
  );
}