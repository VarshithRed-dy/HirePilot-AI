import { Card, List, Text, Title } from '@mantine/core';
import { seededUpdatedPracticePlan } from '../demo/seededMission';

export default function UpdatedPracticePlan() {
  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Updated Practice Plan</Title>
      <Text c="dimmed" mb="md">
        Practice priorities changed after the weak Docker Compose answer.
      </Text>

      <List type="ordered">
        {seededUpdatedPracticePlan.map((item) => (
          <List.Item key={item}>{item}</List.Item>
        ))}
      </List>
    </Card>
  );
}
