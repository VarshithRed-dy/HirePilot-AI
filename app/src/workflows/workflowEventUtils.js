export const MOCK_ANSWER_EVENT_TYPES = new Set([
    'mock_answer_submitted',
    'mock_answer_evaluated',
    'weakness_memory_updated',
    'practice_plan_updated',
  ]);
  
  export function getEventType(event = {}) {
    return event.type || event.eventType || event.event_type || '';
  }
  
  export function isMockAnswerEvent(event = {}) {
    return MOCK_ANSWER_EVENT_TYPES.has(getEventType(event));
  }
  
  export function preserveNonMockAnswerEvents(events = []) {
    return Array.isArray(events)
      ? events.filter((event) => !isMockAnswerEvent(event))
      : [];
  }
  
  export function replaceMockAnswerWorkflowEvents({
    existingEvents = [],
    latestAttemptEvents = [],
  } = {}) {
    const preserved = preserveNonMockAnswerEvents(existingEvents);
  
    return [
      ...preserved,
      ...latestAttemptEvents.map((event, index) => ({
        ...event,
        event_group: 'latest_mock_answer_attempt',
        eventGroup: 'latest_mock_answer_attempt',
        display_order: preserved.length + index + 1,
        displayOrder: preserved.length + index + 1,
        is_latest_attempt: true,
        isLatestAttempt: true,
      })),
    ];
  }
  
  export function createWorkflowEvent({
    type,
    label,
    description,
    status = 'completed',
    attemptId,
    source = 'v2.6_latest_attempt_mode',
    metadata = {},
  }) {
    const timestamp = new Date().toISOString();
  
    return {
      id: `${type}_${attemptId || timestamp}`,
      external_event_id: `${type}_${attemptId || timestamp}`,
      type,
      eventType: type,
      event_type: type,
      label,
      description,
      status,
      source,
      createdAt: timestamp,
      created_at: timestamp,
      attemptId,
      attempt_id: attemptId,
      metadata,
    };
  }