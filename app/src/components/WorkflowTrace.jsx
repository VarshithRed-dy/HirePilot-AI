import { Badge, Card, Group, List, Stack, Text, Title } from '@mantine/core';

function cleanValue(value) {
  const text = String(value ?? '').trim();

  if (!text) {
    return '';
  }

  const invalidValues = new Set([
    '-',
    '—',
    '–',
    'null',
    'undefined',
    'n/a',
    'na',
  ]);

  if (invalidValues.has(text.toLowerCase())) {
    return '';
  }

  return text;
}

function formatEventType(value = '') {
  const cleaned = cleanValue(value) || 'workflow_event';

  return cleaned
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function firstCleanValue(...values) {
  for (const value of values) {
    const cleaned = cleanValue(value);

    if (cleaned) {
      return cleaned;
    }
  }

  return '';
}

function getWorkflowEventType(event = {}) {
  return (
    firstCleanValue(
      event.step,
      event.type,
      event.eventType,
      event.event_type,
      event.name,
      event.workflowStep,
      event.workflow_step
    ) || 'workflow_event'
  );
}

function getWorkflowEventLabel(event = {}) {
  return (
    firstCleanValue(
      event.label,
      event.title,
      event.eventLabel,
      event.event_label,
      event.message,
      event.summary,
      event.description,
      event.step,
      event.type,
      event.eventType,
      event.event_type,
      event.name,
      event.workflowStep,
      event.workflow_step
    ) || formatEventType(getWorkflowEventType(event))
  );
}

function getWorkflowEventDescription(event = {}) {
  const label = getWorkflowEventLabel(event);

  const description = firstCleanValue(
    event.description,
    event.summary,
    event.message,
    event.details,
    event.reason,
    event.outputSummary,
    event.output_summary
  );

  if (!description) {
    return '';
  }

  // Avoid repeating the same text twice.
  if (
    description.toLowerCase().trim() === label.toLowerCase().trim() ||
    formatEventType(description).toLowerCase().trim() ===
      label.toLowerCase().trim()
  ) {
    return '';
  }

  return description;
}

function getWorkflowEventStatus(event = {}) {
  return firstCleanValue(event.status, event.state) || 'completed';
}

function getWorkflowEventKey(event = {}, index) {
  return (
    firstCleanValue(
      event.id,
      event.external_event_id,
      event.externalEventId,
      event.event_id,
      event.eventId
    ) || `${getWorkflowEventType(event)}-${index}`
  );
}

function getStatusSymbol(status = '') {
  const normalized = String(status || '').toLowerCase();

  if (normalized === 'failed' || normalized === 'error') {
    return '✕';
  }

  if (normalized === 'pending' || normalized === 'running') {
    return '…';
  }

  return '✓';
}

export default function WorkflowTrace({ workflowEvents = [] }) {
  const events = Array.isArray(workflowEvents) ? workflowEvents : [];

  return (
    <Card withBorder radius="md" p="lg">
      <Stack gap="md">
        <Group justify="space-between" align="flex-start">
          <div>
            <Title order={4}>Workflow Trace</Title>

            <Text c="dimmed" size="sm">
              These workflow events show the app-level Job Mission execution
              trace. For hosted stability, workflow events are currently kept in
              app state and deferred from frontend Lemma sync.
            </Text>
          </div>

          <Badge variant="light">{events.length} events</Badge>
        </Group>

        {events.length === 0 ? (
          <Text c="dimmed" size="sm">
            No workflow events are available yet.
          </Text>
        ) : (
          <List spacing="sm">
            {events.map((event, index) => {
              const eventType = getWorkflowEventType(event);
              const label = formatEventType(getWorkflowEventLabel(event));
              const description = getWorkflowEventDescription(event);
              const status = getWorkflowEventStatus(event);

              return (
                <List.Item key={getWorkflowEventKey(event, index)}>
                  <Group gap="xs" align="flex-start" wrap="nowrap">
                    <Text component="span" fw={700}>
                      {getStatusSymbol(status)}
                    </Text>

                    <div>
                      <Group gap="xs">
                        <Text component="span" fw={700}>
                          {label || formatEventType(eventType)}
                        </Text>

                        {status && (
                          <Badge size="xs" variant="light">
                            {status}
                          </Badge>
                        )}
                      </Group>

                      {description && (
                        <Text size="sm" c="dimmed">
                          {description}
                        </Text>
                      )}
                    </div>
                  </Group>
                </List.Item>
              );
            })}
          </List>
        )}
      </Stack>
    </Card>
  );
}