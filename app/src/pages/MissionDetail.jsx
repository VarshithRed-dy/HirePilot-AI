import { Title, Text } from "@mantine/core";
import { useParams } from "react-router-dom";

export default function MissionDetail() {
  const { missionId } = useParams();

  return (
    <>
      <Title order={2}>Mission Detail</Title>
      <Text c="dimmed">Mission {missionId} details will appear here.</Text>
    </>
  );
}
