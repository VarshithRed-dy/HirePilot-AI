import { Card, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { buildExpandedMissionRecords } from '../lemma/buildExpandedMissionRecords';
import {
  getDisplayExecutionMode,
  getExecutionModeLabel,
  wasNativeFunctionAttempted,
  wasNativeWorkflowAttempted,
} from '../utils/executionModeUtils';

const fallbackPracticePlan = [
  'Explain Docker Compose service discovery.',
  'Explain localhost vs service names inside containers.',
  'Explain docker run vs docker start.',
  'Explain Docker Compose health checks and startup dependencies.',
  'Give a 60-second explanation of Inventory System deployment.',
];

function formatDebugValue(value) {
  if (value === true) {
    return 'true';
  }

  if (value === false) {
    return 'false';
  }

  if (value === null || value === undefined || value === '') {
    return '—';
  }

  return String(value);
}

export default function LemmaStateInspector({
  missionState = {},
  candidateProfile = null,

  requirementsCount = 0,
  evidenceMatchesCount = 0,
  riskFactorsCount = 0,
  battlePlanCount = 0,
  mockAnswersCount = 0,
  workflowEventsCount = 0,
  weaknessMemoryCount = 0,
  practicePlanCount = 0,
}) {
  const mockAnswers = Array.isArray(missionState?.mockAnswers)
    ? missionState.mockAnswers
    : Array.isArray(missionState?.mock_answers)
      ? missionState.mock_answers
      : [];

  const workflowEvents = Array.isArray(missionState?.workflowEvents)
    ? missionState.workflowEvents
    : Array.isArray(missionState?.workflow_events)
      ? missionState.workflow_events
      : [];

  const latestAttemptId =
    missionState?.latestAttemptId || missionState?.latest_attempt_id;

  const latestAttemptNumber =
    missionState?.latestAttemptNumber || missionState?.latest_attempt_number;

  const displayExecutionMode = getDisplayExecutionMode(missionState);
  const displayExecutionLabel = getExecutionModeLabel(displayExecutionMode);

  const nativeFunctionAttempted = wasNativeFunctionAttempted(missionState);
  const nativeWorkflowAttempted = wasNativeWorkflowAttempted(missionState);

  const latestAttemptEventCount = latestAttemptId
    ? workflowEvents.filter(
        (event) =>
          event?.attemptId === latestAttemptId ||
          event?.attempt_id === latestAttemptId ||
          event?.metadata?.attemptId === latestAttemptId ||
          event?.metadata?.attempt_id === latestAttemptId
      ).length
    : 0;

  const expandedRecords = buildExpandedMissionRecords({
    ...missionState,
    ...(missionState?.mission ?? {}),
    candidateProfile,
    requirements:
      missionState?.requirements ??
      missionState?.jobRequirements ??
      missionState?.job_requirements ??
      [],
    evidenceMatches:
      missionState?.evidenceMatches ?? missionState?.evidence_matches ?? [],
    mockAnswers,
    workflowEvents,
    riskFactors: Array.isArray(missionState?.riskFactors)
      ? missionState.riskFactors
      : Array.isArray(missionState?.risk_factors)
        ? missionState.risk_factors
        : [],

    battlePlan: Array.isArray(missionState?.battlePlan)
      ? missionState.battlePlan
      : Array.isArray(missionState?.battle_plan)
        ? missionState.battle_plan
        : [],

    weaknessMemory: Array.isArray(missionState?.weaknessMemory)
      ? missionState.weaknessMemory
      : Array.isArray(missionState?.weakness_memory)
        ? missionState.weakness_memory
        : [],

    practicePlan: Array.isArray(missionState?.practicePlan)
      ? missionState.practicePlan
      : Array.isArray(missionState?.practice_plan)
        ? missionState.practice_plan
        : Array.isArray(missionState?.updatedPracticePlan)
          ? missionState.updatedPracticePlan
          : Array.isArray(missionState?.updated_practice_plan)
            ? missionState.updated_practice_plan
            : fallbackPracticePlan,
  });

  const counts = [
    {
      label: 'job_requirements',
      count: requirementsCount,
    },
    {
      label: 'evidence_matches',
      count: evidenceMatchesCount,
    },
    {
      label: 'risk_factors',
      count: expandedRecords.risk_factors?.length ?? riskFactorsCount,
    },
    {
      label: 'battle_plan_items',
      count: expandedRecords.battle_plan_items?.length ?? battlePlanCount,
    },
    {
      label: 'mock_answers',
      count: mockAnswers.length || mockAnswersCount,
    },
    {
      label: 'workflow_events',
      count: workflowEvents.length || workflowEventsCount,
    },
    {
      label: 'latest_attempt_events',
      count: latestAttemptEventCount,
    },
    {
      label: 'weakness_memory',
      count: expandedRecords.weakness_memory?.length ?? weaknessMemoryCount,
    },
    {
      label: 'practice_plan_items',
      count:
        expandedRecords.practice_plan_items?.length ?? practicePlanCount ?? 0,
    },
    {
      label: 'mission_snapshots',
      count: expandedRecords.mission_snapshots?.length ?? 0,
    },
  ];

  const debugFields = [
    {
      label: 'latestAttemptId',
      value: latestAttemptId,
    },
    {
      label: 'latestAttemptNumber',
      value: latestAttemptNumber,
    },
    {
      label: 'execution',
      value: displayExecutionLabel,
    },
    {
      label: 'mockAnswerExecutionMode',
      value: displayExecutionMode,
    },
    {
      label: 'nativeFunctionAttempted',
      value: nativeFunctionAttempted,
    },
    {
      label: 'nativeWorkflowAttempted',
      value: nativeWorkflowAttempted,
    },
  ];

  return (
    <Card withBorder radius="md" p="lg">
      <Stack gap="md">
        <div>
          <Title order={4}>State Inspector</Title>

          <Text c="dimmed" mt="xs">
            These are the mission artifacts generated by the app workflow. In
            the Lemma integration path, these map to Lemma tables. localStorage
            remains the fallback for stable local demos.
          </Text>
        </div>

        <SimpleGrid cols={{ base: 1, sm: 3 }}>
          {counts.map(({ label, count }) => (
            <Card key={label} withBorder>
              <Text size="xs" c="dimmed">
                {label}
              </Text>
              <Text fw={800} size="xl">
                {count}
              </Text>
            </Card>
          ))}
        </SimpleGrid>

        <div>
          <Text fw={700} size="sm" mb="xs">
            Latest Attempt Debug
          </Text>

          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
            {debugFields.map(({ label, value }) => (
              <Card key={label} withBorder>
                <Text size="xs" c="dimmed">
                  {label}
                </Text>
                <Text fw={700} size="sm">
                  {formatDebugValue(value)}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </div>
      </Stack>
    </Card>
  );
}