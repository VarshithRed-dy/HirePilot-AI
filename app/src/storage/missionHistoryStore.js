import { buildMissionSummary } from '../utils/missionSummary';

const MISSIONS_KEY = 'hirepilot.missions.v3';
const MISSION_INDEX_KEY = 'hirepilot.missionIndex.v3';

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getMissionId(missionState) {
  const mission = missionState?.mission ?? missionState ?? {};

  return (
    mission?.external_mission_id ||
    mission?.externalMissionId ||
    mission?.id ||
    missionState?.external_mission_id ||
    missionState?.externalMissionId ||
    missionState?.id ||
    'mission_unknown'
  );
}

export function listMissionIndex() {
  const index = readJson(MISSION_INDEX_KEY, []);

  return Array.isArray(index)
    ? index.sort(
        (a, b) =>
          new Date(b.updatedAt || b.last_updated_at || 0) -
          new Date(a.updatedAt || a.last_updated_at || 0)
      )
    : [];
}

export function listMissions() {
  const missionsById = readJson(MISSIONS_KEY, {});

  return listMissionIndex()
    .map((entry) => missionsById[entry.missionId])
    .filter(Boolean);
}

export function getMissionById(missionId) {
  const missionsById = readJson(MISSIONS_KEY, {});
  return missionsById[missionId] || null;
}

export function saveMissionToHistory(missionState, options = {}) {
  if (!missionState) {
    return null;
  }

  const missionId = getMissionId(missionState);
  const now = new Date().toISOString();

  const missionsById = readJson(MISSIONS_KEY, {});
  const existingMission = missionsById[missionId] || {};

  const nextMission = {
    ...existingMission,
    ...missionState,
    id: missionId,
    external_mission_id:
      missionState?.external_mission_id ||
      missionState?.mission?.external_mission_id ||
      missionState?.mission?.id ||
      existingMission.external_mission_id ||
      missionId,

    updatedAt:
      options.updatedAt ||
      missionState.updatedAt ||
      missionState.last_updated_at ||
      missionState?.mission?.updatedAt ||
      now,

    last_updated_at:
      options.updatedAt ||
      missionState.last_updated_at ||
      missionState.updatedAt ||
      missionState?.mission?.updatedAt ||
      now,

    lastSyncedAt:
      options.lastSyncedAt ||
      missionState.lastSyncedAt ||
      missionState.last_synced_at ||
      existingMission.lastSyncedAt ||
      null,

    last_synced_at:
      options.lastSyncedAt ||
      missionState.last_synced_at ||
      missionState.lastSyncedAt ||
      existingMission.last_synced_at ||
      null,

    lastSyncSummary:
      options.lastSyncSummary ||
      missionState.lastSyncSummary ||
      missionState.last_sync_summary ||
      existingMission.lastSyncSummary ||
      null,

    last_sync_summary:
      options.lastSyncSummary ||
      missionState.last_sync_summary ||
      missionState.lastSyncSummary ||
      existingMission.last_sync_summary ||
      null,

    sync_status:
      options.syncStatus ||
      missionState.sync_status ||
      missionState?.mission?.sync_status ||
      existingMission.sync_status ||
      'not_synced',
  };

  missionsById[missionId] = nextMission;
  writeJson(MISSIONS_KEY, missionsById);

  const summary = buildMissionSummary(nextMission);
  const index = listMissionIndex();

  const nextIndex = [
    summary,
    ...index.filter((entry) => entry.missionId !== missionId),
  ].sort(
    (a, b) =>
      new Date(b.updatedAt || b.last_updated_at || 0) -
      new Date(a.updatedAt || a.last_updated_at || 0)
  );

  writeJson(MISSION_INDEX_KEY, nextIndex);

  return nextMission;
}

export function removeMissionFromHistory(missionId) {
  const missionsById = readJson(MISSIONS_KEY, {});
  delete missionsById[missionId];
  writeJson(MISSIONS_KEY, missionsById);

  const nextIndex = listMissionIndex().filter(
    (entry) => entry.missionId !== missionId
  );

  writeJson(MISSION_INDEX_KEY, nextIndex);
}

export function clearMissionHistory() {
  localStorage.removeItem(MISSIONS_KEY);
  localStorage.removeItem(MISSION_INDEX_KEY);
}