import { Group, SegmentedControl, TextInput } from '@mantine/core';

export default function MissionDashboardFilters({
  filter,
  setFilter,
  search,
  setSearch,
}) {
  return (
    <Group justify="space-between" align="center" mt="lg" mb="md">
      <SegmentedControl
        value={filter}
        onChange={setFilter}
        data={[
          { label: 'All', value: 'all' },
          { label: 'High Risk', value: 'high_risk' },
          { label: 'Practice Needed', value: 'practice_needed' },
          { label: 'Ready', value: 'ready' },
          { label: 'Synced', value: 'synced' },
        ]}
      />

      <TextInput
        placeholder="Search role or company"
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
      />
    </Group>
  );
}