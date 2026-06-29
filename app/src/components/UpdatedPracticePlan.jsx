import { Card, List, Text, Title } from '@mantine/core';

export default function UpdatedPracticePlan({
  practicePlan = [],
  hasSubmittedMockAnswer = false,
}) {
  const safePracticePlan = Array.isArray(practicePlan) ? practicePlan : [];

  if (safePracticePlan.length === 0) {
    return null;
  }

  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>
        {hasSubmittedMockAnswer ? 'Updated Practice Plan' : 'Initial Practice Plan'}
      </Title>

      <Text c="dimmed" mb="md">
        {hasSubmittedMockAnswer
          ? 'Practice priorities changed after the weak Docker Compose answer.'
          : 'Initial plan generated from evidence fit and interview risk.'}
      </Text>

      <List type="ordered">
        {safePracticePlan.map((item, index) => (
          <List.Item key={item?.id || item?.title || item || index}>
            {typeof item === 'string'
              ? item
              : item?.title || item?.recommendation || item?.task || item?.description || 'Practice item'}
          </List.Item>
        ))}
      </List>
    </Card>
  );
}