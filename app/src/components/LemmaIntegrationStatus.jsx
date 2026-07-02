import { Badge, Card, List, Text, Title } from '@mantine/core';

export default function LemmaIntegrationStatus() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Lemma Integration Status</Title>

      <Text c="dimmed" mt="xs" mb="md">
        HirePilot is built with a Lemma-ready data model, guarded sync path,
        and native function execution support.
      </Text>

      <Text fw={700} mb="xs">
        Core tables
      </Text>

      <List spacing="xs" mb="md">
        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          candidate_profiles table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          job_missions table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          job_requirements table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          evidence_matches table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          mock_answers table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          workflow_events table schema
        </List.Item>
      </List>

      <Text fw={700} mb="xs">
        Expanded V2.2 tables
      </Text>

      <List spacing="xs" mb="md">
        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          risk_factors table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          battle_plan_items table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          weakness_memory table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          practice_plan_items table schema
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="green">
            Ready
          </Badge>
          mission_snapshots table schema
        </List.Item>
      </List>

      <Text fw={700} mb="xs">
        Sync status
      </Text>

      <List spacing="xs">
        <List.Item>
          <Badge mr="xs" color="blue">
            Fallback
          </Badge>
          localStorage persistence keeps the mission workflow stable during local
          development and demo testing.
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="yellow">
            Localhost Guard
          </Badge>
          Direct Lemma Cloud calls are disabled from localhost because browser
          CORS can block local development requests. The hosted app uses guarded
          Lemma sync and native function execution.
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="yellow">
            Deferred
          </Badge>
          workflow_events, mission_snapshots, and mock_answers are kept in app
          state and deferred from frontend sync for hosted stability.
        </List.Item>

        <List.Item>
          <Badge mr="xs" color="yellow">
            Mock Answers
          </Badge>
          The mock_answers table schema exists, but V2.6 rich latest-attempt
          payloads are deferred from frontend sync while still visible in Mock
          Answer Feedback, State Inspector, Weakness Memory, and Practice Plan.
        </List.Item>
      </List>
    </Card>
  );
}