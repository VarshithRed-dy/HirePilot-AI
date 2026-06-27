import { useEffect, useMemo, useState } from 'react';
import { Button, Group, Stack, Text, Title } from '@mantine/core';
import { useNavigate } from 'react-router-dom';

import DashboardSummaryCards from '../components/DashboardSummaryCards';
import MissionDashboardFilters from '../components/MissionDashboardFilters';
import MissionHistoryTable from '../components/MissionHistoryTable';
import { loadState } from '../storage/localStore';
import { DEMO_MISSION_STORAGE_KEY } from '../storage/storageKeys';
import {
  listMissionIndex,
  saveMissionToHistory,
} from '../storage/missionHistoryStore';

function applyFilter(missions, filter, search) {
  const query = search.trim().toLowerCase();

  return missions.filter((mission) => {
    const roleTitle = mission.roleTitle || mission.role || '';
    const company = mission.company || mission.companyName || '';

    const matchesSearch =
      !query ||
      roleTitle.toLowerCase().includes(query) ||
      company.toLowerCase().includes(query);

    if (!matchesSearch) {
      return false;
    }

    if (filter === 'high_risk') {
      return Number(mission.interviewRiskScore ?? mission.riskScore ?? 0) >= 45;
    }

    if (filter === 'practice_needed') {
      return (
        mission.status === 'practice_needed' ||
        mission.status === 'practice_plan_updated' ||
        mission.status === 'battle_plan_ready' ||
        mission.decision === 'Practice Before Applying' ||
        mission.decision === 'Apply'
      );
    }

    if (filter === 'ready') {
      return (
        mission.status === 'ready_to_apply' ||
        mission.decision === 'Ready to Apply'
      );
    }

    if (filter === 'synced') {
      return Boolean(
        mission.lastSyncedAt ||
          mission.last_synced_at ||
          mission.sync_status === 'synced'
      );
    }

    return true;
  });
}

export default function Dashboard() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const existingIndex = listMissionIndex();

    if (existingIndex.length > 0) {
      return;
    }

    const existingMissionState = loadState(DEMO_MISSION_STORAGE_KEY, null);

    if (existingMissionState && typeof existingMissionState === 'object') {
      saveMissionToHistory(existingMissionState);
      setRefreshKey((value) => value + 1);
    }
  }, []);

  const missions = useMemo(() => listMissionIndex(), [refreshKey]);

  const filteredMissions = useMemo(
    () => applyFilter(missions, filter, search),
    [missions, filter, search]
  );

  return (
    <Stack gap="lg">
      <Group justify="space-between" align="flex-start">
        <div>
          <Title order={1}>Job Mission Dashboard</Title>
          <Text c="dimmed" mt={4}>
            Track Evidence Fit, Interview Risk, weakness memory, and Lemma sync
            status across job missions.
          </Text>
        </div>

        <Button onClick={() => navigate('/missions/new')}>
          Create Job Mission
        </Button>
      </Group>

      <DashboardSummaryCards missions={missions} />

      <MissionDashboardFilters
        filter={filter}
        setFilter={setFilter}
        search={search}
        setSearch={setSearch}
      />

      <MissionHistoryTable missions={filteredMissions} />
    </Stack>
  );
}