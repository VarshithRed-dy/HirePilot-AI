import {
    ActionIcon,
    Card,
    Group,
    Progress,
    Table,
    Text,
    Tooltip,
  } from '@mantine/core';
  import { IconArrowRight } from '@tabler/icons-react';
  import { useNavigate } from 'react-router-dom';
  import MissionStatusBadge from './MissionStatusBadge';
  import SyncStatusBadge from './SyncStatusBadge';
  
  function formatDate(value) {
    if (!value) return '—';
  
    try {
      return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(value));
    } catch {
      return '—';
    }
  }
  
  export default function MissionHistoryTable({ missions }) {
    const navigate = useNavigate();
  
    if (missions.length === 0) {
      return (
        <Card withBorder radius="md" padding="lg">
          <Text fw={600}>No missions yet</Text>
          <Text size="sm" c="dimmed" mt={4}>
            Create a Job Mission to start tracking Evidence Fit and Interview Risk.
          </Text>
        </Card>
      );
    }
  
    return (
      <Card withBorder radius="md" padding="md">
        <Table verticalSpacing="sm">
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Mission</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Evidence Fit</Table.Th>
              <Table.Th>Interview Risk</Table.Th>
              <Table.Th>Top Weakness</Table.Th>
              <Table.Th>Sync</Table.Th>
              <Table.Th>Updated</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
  
          <Table.Tbody>
            {missions.map((mission) => (
              <Table.Tr key={mission.missionId}>
                <Table.Td>
                  <Text fw={600}>{mission.roleTitle}</Text>
                  <Text size="xs" c="dimmed">
                    {mission.company}
                  </Text>
                </Table.Td>
  
                <Table.Td>
                  <MissionStatusBadge status={mission.status} />
                </Table.Td>
  
                <Table.Td>
                  <Text size="sm" fw={600}>
                    {mission.evidenceFitScore}/100
                  </Text>
                  <Progress value={mission.evidenceFitScore} size="xs" mt={4} />
                </Table.Td>
  
                <Table.Td>
                  <Text size="sm" fw={600}>
                    {mission.interviewRiskScore}/100
                  </Text>
                  <Text size="xs" c="dimmed">
                    {mission.riskLevel}
                  </Text>
                </Table.Td>
  
                <Table.Td>
                  <Tooltip label={mission.topWeakness}>
                    <Text size="sm" lineClamp={1} maw={220}>
                      {mission.topWeakness}
                    </Text>
                  </Tooltip>
                </Table.Td>
  
                <Table.Td>
                  <SyncStatusBadge
                    lastSyncedAt={mission.lastSyncedAt}
                    lastSyncSummary={mission.lastSyncSummary}
                  />
                </Table.Td>
  
                <Table.Td>
                  <Text size="sm">{formatDate(mission.updatedAt)}</Text>
                </Table.Td>
  
                <Table.Td>
                  <Group justify="end">
                    <ActionIcon
                      variant="light"
                      onClick={() => navigate(`/missions/${mission.missionId}`)}
                      aria-label="Open mission"
                    >
                      <IconArrowRight size={16} />
                    </ActionIcon>
                  </Group>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      </Card>
    );
  }