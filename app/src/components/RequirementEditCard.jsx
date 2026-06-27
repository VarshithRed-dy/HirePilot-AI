import {
    ActionIcon,
    Card,
    Group,
    Select,
    Stack,
    TextInput,
    Textarea,
  } from '@mantine/core';
  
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
  
    return (
      <Card withBorder radius="md" padding="md">
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start">
            <TextInput
              label="Requirement Title"
              value={requirement.title || ''}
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
            value={requirement.description || ''}
            onChange={(event) => update('description', event.currentTarget.value)}
            autosize
            minRows={2}
          />
  
          <Group grow>
            <Select
              label="Importance"
              value={requirement.importance || 'Important'}
              onChange={(value) => update('importance', value)}
              data={['Must-have', 'Important', 'Nice-to-have']}
            />
  
            <Select
              label="Category"
              value={requirement.category || 'General'}
              onChange={(value) => update('category', value)}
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
            value={requirement.interviewProbe || ''}
            onChange={(event) => update('interviewProbe', event.currentTarget.value)}
            autosize
            minRows={2}
          />
        </Stack>
      </Card>
    );
  }