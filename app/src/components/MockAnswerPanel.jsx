import {
  Badge,
  Button,
  Card,
  Group,
  List,
  Stack,
  Text,
  Textarea,
  Title,
} from '@mantine/core';
import { useState } from 'react';
import { humanizeConcept } from '../utils/conceptLabels';

const sampleWeakAnswer =
  'Docker Compose helps run backend, frontend, and database together.';

function firstArray(...values) {
  return values.find((value) => Array.isArray(value)) ?? [];
}

function firstValue(...values) {
  return values.find(
    (value) => value !== undefined && value !== null && value !== ''
  );
}

function formatLabel(value) {
  return String(value || '')
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function MockAnswerPanel({
  feedback,
  onSubmitMockAnswer,
  isSubmitting = false,
}) {
  const [answerText, setAnswerText] = useState('');

  const score = firstValue(
    feedback?.score,
    feedback?.overallScore,
    feedback?.overall_score
  );

  const verdict = firstValue(feedback?.verdict, '');

  const riskLevel = firstValue(
    feedback?.riskLevel,
    feedback?.risk_level,
    ''
  );

  const riskScore = firstValue(
    feedback?.riskScore,
    feedback?.risk_score,
    null
  );

  const clarityScore = firstValue(
    feedback?.clarityScore,
    feedback?.clarity_score,
    null
  );

  const technicalScore = firstValue(
    feedback?.technicalScore,
    feedback?.technical_score,
    null
  );

  const specificityScore = firstValue(
    feedback?.specificityScore,
    feedback?.specificity_score,
    null
  );

  const missingPoints = firstArray(
    feedback?.missingPoints,
    feedback?.missing_points,
    feedback?.missingConcepts,
    feedback?.missing_concepts
  );

  const coveredConcepts = firstArray(
    feedback?.coveredConcepts,
    feedback?.covered_concepts
  );

  const likelyFollowups = firstArray(
    feedback?.likelyFollowups,
    feedback?.likely_followups
  );

  const improvedAnswer = firstValue(
    feedback?.improvedAnswer,
    feedback?.improved_answer,
    feedback?.recommendedAnswer,
    feedback?.recommended_answer,
    ''
  );

  const canSubmit = answerText.trim().length > 0 && !isSubmitting;

  return (
    <Card withBorder radius="md" p="lg">
      <Title order={4}>Mock Answer Feedback</Title>

      <Text fw={700} mt="md">
        Question
      </Text>

      <Text>
        Explain how Docker Compose networking works in your Inventory System.
      </Text>

      <Textarea
        mt="md"
        label="Mock Answer"
        placeholder="Type your answer or use the sample response."
        value={answerText}
        onChange={(event) => setAnswerText(event.currentTarget.value)}
        minRows={4}
      />

      <Group mt="md">
        <Button
          variant="light"
          onClick={() => setAnswerText(sampleWeakAnswer)}
          disabled={isSubmitting}
        >
          Use sample response
        </Button>

        <Button
          onClick={() => onSubmitMockAnswer(answerText)}
          loading={isSubmitting}
          disabled={!canSubmit}
        >
          Submit Mock Answer
        </Button>
      </Group>

      {feedback && (
        <Stack mt="lg" gap="md">
          {(verdict || score !== undefined || riskLevel || riskScore !== null) && (
            <Group gap="xs">
              {verdict ? (
                <Badge variant="light">
                  {formatLabel(verdict)}
                </Badge>
              ) : null}

              {score !== undefined ? (
                <Badge variant="light">
                  Score: {score}/100
                </Badge>
              ) : null}

              {riskLevel ? (
                <Badge variant="light">
                  Risk: {formatLabel(riskLevel)}
                </Badge>
              ) : null}

              {riskScore !== null ? (
                <Badge variant="light">
                  Risk Score: {riskScore}/100
                </Badge>
              ) : null}
            </Group>
          )}

          <Group>
            <Badge>
              Clarity: {clarityScore ?? '—'}/10
            </Badge>

            <Badge>
              Technical: {technicalScore ?? '—'}/10
            </Badge>

            <Badge>
              Specificity: {specificityScore ?? '—'}/10
            </Badge>
          </Group>

          {missingPoints.length > 0 ? (
            <div>
              <Text fw={700}>Missing Points</Text>
              <List>
                {missingPoints.map((point, index) => (
                  <List.Item key={`${point}-${index}`}>
                    {humanizeConcept(point)}
                  </List.Item>
                ))}
              </List>
            </div>
          ) : null}

          {coveredConcepts.length > 0 ? (
            <div>
              <Text fw={700}>Covered Concepts</Text>
              <List>
                {coveredConcepts.map((point, index) => (
                  <List.Item key={`${point}-${index}`}>
                    {humanizeConcept(point)}
                  </List.Item>
                ))}
              </List>
            </div>
          ) : null}

          <div>
            <Text fw={700}>Improved Answer</Text>
            <Text c={improvedAnswer ? 'dimmed' : 'red'}>
              {improvedAnswer || 'No improved answer available yet.'}
            </Text>
          </div>

          {likelyFollowups.length > 0 ? (
            <div>
              <Text fw={700}>Likely Follow-ups</Text>
              <List>
                {likelyFollowups.map((question, index) => (
                  <List.Item key={`${question}-${index}`}>
                    {question}
                  </List.Item>
                ))}
              </List>
            </div>
          ) : null}
        </Stack>
      )}
    </Card>
  );
}