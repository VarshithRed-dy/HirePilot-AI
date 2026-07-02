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

  import { cleanMatchedKeywords } from '../utils/keywordUtils';
  
  export default function EvidenceMatchEditCard({
    match = {},
    index,
    onChange,
  }) {
    const matchedKeywords = cleanMatchedKeywords(
        Array.isArray(match?.matchedKeywords)
          ? match.matchedKeywords
          : Array.isArray(match?.matched_keywords)
            ? match.matched_keywords
            : []
      );
  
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
              <Text fw={600}>
                {match.requirementTitle ||
                  match.requirement_title ||
                  match.requirement ||
                  'Requirement'}
              </Text>
  
              <Text size="xs" c="dimmed">
                Confidence: {Math.round(Number(match.confidence || 0) * 100)}%
              </Text>
            </div>
  
            <Badge variant="light">
              {match.source || 'candidate_evidence_matching'}
            </Badge>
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
              value={match.riskLevel || match.risk_level || 'Medium'}
              onChange={(value) => update('riskLevel', value)}
              data={['Low', 'Medium', 'Medium-High', 'High']}
            />
          </Group>
  
          <TextInput
            label="Evidence Title"
            value={match.evidenceTitle || match.evidence_title || ''}
            onChange={(event) => update('evidenceTitle', event.currentTarget.value)}
          />
  
          <Textarea
            label="Evidence Summary"
            value={match.evidenceSummary || match.evidence_summary || ''}
            onChange={(event) => update('evidenceSummary', event.currentTarget.value)}
            autosize
            minRows={2}
          />
  
          <Textarea
            label="Interview Risk Reason"
            value={
              match.riskReason ||
              match.risk_reason ||
              match.interviewRiskReason ||
              match.interview_risk_reason ||
              ''
            }
            onChange={(event) => {
              update('riskReason', event.currentTarget.value);
            }}
            autosize
            minRows={2}
          />
  
          {matchedKeywords.length > 0 ? (
            <Group gap="xs">
              {matchedKeywords.slice(0, 8).map((keyword, keywordIndex) => (
                <Badge key={keyword || keywordIndex} size="xs" variant="outline">
                  {keyword}
                </Badge>
              ))}
            </Group>
          ) : null}
        </Stack>
      </Card>
    );
  }