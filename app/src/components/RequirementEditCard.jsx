import {
    ActionIcon,
    Card,
    Group,
    Select,
    Stack,
    TextInput,
    Textarea,
  } from '@mantine/core';
  
  function firstValue(...values) {
    return values.find(
      (value) => value !== undefined && value !== null && value !== ''
    );
  }
  
  function isBadSnippet(value = '') {
    const text = String(value || '').trim().toLowerCase();
  
    if (!text) {
      return true;
    }
  
    if (text.length < 24) {
      return true;
    }
  
    if (
      text === '-' ||
      text === '—' ||
      text === 'n/a' ||
      text === 'null' ||
      text === 'undefined'
    ) {
      return true;
    }
  
    if (
      text.startsWith(',') ||
      text.startsWith('on ') ||
      text.startsWith('and ') ||
      text.startsWith('or ') ||
      text.startsWith('with ')
    ) {
      return true;
    }
  
    return false;
  }
  
  function getSafeRequirementDescription(requirement = {}) {
    const description = firstValue(
      requirement.description,
      requirement.sourceSnippet,
      requirement.source_snippet,
      requirement.sourceText,
      requirement.source_text,
      requirement.source
    );
  
    if (!isBadSnippet(description)) {
      return description;
    }
  
    const title = firstValue(
      requirement.title,
      requirement.requirement,
      requirement.name
    );
  
    if (title) {
      return `Requirement extracted for: ${title}`;
    }
  
    return 'Extracted from the job description.';
  }
  
  export default function RequirementEditCard({
    requirement,
    index,
    onChange,
    onRemove,
  }) {
    const update = (field, value) => {
      onChange(index, {
        ...requirement,
        [field]: value,
      });
    };
  
    const title = firstValue(
      requirement.title,
      requirement.requirement,
      requirement.name,
      ''
    );
  
    const description = getSafeRequirementDescription(requirement);
  
    const interviewProbe = firstValue(
      requirement.interviewProbe,
      requirement.interview_probe,
      ''
    );
  
    return (
      <Card withBorder radius="md" padding="md">
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start">
            <TextInput
              label="Requirement Title"
              value={title}
              onChange={(event) => update('title', event.currentTarget.value)}
              style={{ flex: 1 }}
            />
  
            <ActionIcon
              color="red"
              variant="light"
              mt={24}
              onClick={() => onRemove(index)}
              aria-label="Remove requirement"
            >
              ×
            </ActionIcon>
          </Group>
  
          <Textarea
            label="Description / Source Snippet"
            value={description}
            onChange={(event) => update('description', event.currentTarget.value)}
            autosize
            minRows={2}
          />
  
          <Group grow>
            <Select
              label="Importance"
              value={requirement.importance || 'Important'}
              onChange={(value) => update('importance', value || 'Important')}
              data={['Must-have', 'Important', 'Nice-to-have']}
            />
  
            <Select
              label="Category"
              value={requirement.category || 'General'}
              onChange={(value) => update('category', value || 'General')}
              data={[
                'Backend',
                'Database',
                'DevOps',
                'Cloud',
                'Testing',
                'Frontend',
                'Architecture',
                'General',
              ]}
            />
          </Group>
  
          <Textarea
            label="Interview Probe"
            value={interviewProbe}
            onChange={(event) =>
              onChange(index, {
                ...requirement,
                interviewProbe: event.currentTarget.value,
                interview_probe: event.currentTarget.value,
              })
            }
            autosize
            minRows={2}
          />
        </Stack>
      </Card>
    );
  }