import {
    Badge,
    Card,
    Group,
    Select,
    Stack,
    Text,
    Textarea,
    TextInput,
  } from '@mantine/core';
  
  export default function EvidenceMatchEditCard({
    match,
    index,
    onChange,
  }) {
    const update = (field, value) => {
      onChange(index, {
        ...match,
        [field]: value,
      });
    };
  
    return (
      <Card withBorder radius="md" padding="md">
        <Stack gap="sm">
          <Group justify="space-between" align="flex-start">
            <div>
              <Text fw={600}>{match.requirementTitle}</Text>
              <Text size="xs" c="dimmed">
                Confidence: {Math.round(Number(match.confidence || 0) * 100)}%
              </Text>
            </div>
  
            <Badge variant="light">{match.source || 'candidate_evidence_matching'}</Badge>
          </Group>
  
          <Group grow>
            <Select
              label="Evidence Verdict"
              value={match.verdict || 'Partial'}
              onChange={(value) => update('verdict', value)}
              data={['Strong', 'Partial', 'Missing']}
            />
  
            <Select
              label="Risk Level"
              value={match.riskLevel || 'Medium'}
              onChange={(value) => update('riskLevel', value)}
              data={['Low', 'Medium', 'Medium-High', 'High']}
            />
          </Group>
  
          <TextInput
            label="Evidence Title"
            value={match.evidenceTitle || ''}
            onChange={(event) => update('evidenceTitle', event.currentTarget.value)}
          />
  
          <Textarea
            label="Evidence Summary"
            value={match.evidenceSummary || ''}
            onChange={(event) => update('evidenceSummary', event.currentTarget.value)}
            autosize
            minRows={2}
          />
  
          <Textarea
            label="Interview Risk Reason"
            value={match.riskReason || match.interviewRiskReason || ''}
            onChange={(event) => {
              update('riskReason', event.currentTarget.value);
            }}
            autosize
            minRows={2}
          />
  
          {match.matchedKeywords?.length ? (
            <Group gap="xs">
              {match.matchedKeywords.slice(0, 8).map((keyword) => (
                <Badge key={keyword} size="xs" variant="outline">
                  {keyword}
                </Badge>
              ))}
            </Group>
          ) : null}
        </Stack>
      </Card>
    );
  }