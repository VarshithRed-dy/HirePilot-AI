import { Card, List, Text, Title } from '@mantine/core';

export default function UpdatedPracticePlan({ practicePlan, hasSubmittedMockAnswer }) {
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
        {practicePlan.map((item) => (
          <List.Item key={item}>{item}</List.Item>
        ))}
      </List>
    </Card>
  );
}