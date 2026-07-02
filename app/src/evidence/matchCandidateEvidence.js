import { DEFAULT_CANDIDATE_EVIDENCE } from './candidateEvidenceLibrary';

const STOP_WORDS = new Set([
  'a',
  'an',
  'and',
  'are',
  'as',
  'at',
  'be',
  'by',
  'for',
  'from',
  'in',
  'is',
  'it',
  'of',
  'on',
  'or',
  'the',
  'to',
  'use',
  'using',
  'with',
  'work',
  'working',
  'learn',
  'end',
  'local',
  'software',
  'hands',
  'candidate',
  'understand',
  'role',
  'requires',
  'experience',
  'important',
  'preferred',
  'familiarity',
  'reliable',
]);

function normalize(value) {
  return String(value || '').toLowerCase();
}

function toWords(value) {
  return normalize(value)
    .split(/[^a-z0-9+#.]+/)
    .map((word) => word.trim())
    .filter(Boolean)
    .filter((word) => word.length > 1)
    .filter((word) => !STOP_WORDS.has(word));
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function safeParseJson(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function clampConfidence(value, maxValue) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return maxValue;
  }

  return Math.min(numberValue, maxValue);
}

function getRequirementKeywords(requirement) {
  const rawKeywords = Array.isArray(requirement?.keywords)
    ? requirement.keywords
    : typeof requirement?.keywords_json === 'string'
      ? safeParseJson(requirement.keywords_json, [])
      : [];

  return unique([
    ...rawKeywords.map(normalize),
    ...toWords(requirement?.title),
    ...toWords(requirement?.requirement),
    ...toWords(requirement?.description),
    ...toWords(requirement?.category),
  ]).filter((keyword) => keyword.length > 1 && !STOP_WORDS.has(keyword));
}

function cleanMatchedKeywords(keywords = []) {
  return unique(
    (Array.isArray(keywords) ? keywords : [])
      .map((keyword) => normalize(keyword).trim())
      .filter(Boolean)
      .filter((keyword) => keyword.length > 1)
      .filter((keyword) => !STOP_WORDS.has(keyword))
  );
}

function scoreEvidence(requirement, evidence) {
  const requirementKeywords = getRequirementKeywords(requirement);

  const evidenceKeywords = unique([
    ...(evidence.skills || []).map(normalize),
    ...(evidence.categories || []).map(normalize),
    ...toWords(evidence.title),
    ...toWords(evidence.summary),
  ]).filter((keyword) => keyword.length > 1 && !STOP_WORDS.has(keyword));

  const matches = requirementKeywords.filter((keyword) =>
    evidenceKeywords.some((evidenceKeyword) => {
      const normalizedKeyword = normalize(keyword);
      const normalizedEvidenceKeyword = normalize(evidenceKeyword);

      return (
        normalizedEvidenceKeyword === normalizedKeyword ||
        normalizedEvidenceKeyword.includes(normalizedKeyword) ||
        normalizedKeyword.includes(normalizedEvidenceKeyword)
      );
    })
  );

  const categoryMatch =
    evidence.categories?.some(
      (category) => normalize(category) === normalize(requirement.category)
    ) || false;

  const score =
    matches.length * 12 +
    (categoryMatch ? 20 : 0) +
    (evidence.strength === 'Strong' ? 12 : 0) +
    (evidence.strength === 'Partial' ? 6 : 0) -
    (evidence.strength === 'Missing' ? 10 : 0);

  return {
    score,
    matches: cleanMatchedKeywords(matches),
    categoryMatch,
  };
}

function verdictFromScore(score, evidence) {
  if (evidence?.strength === 'Missing') {
    return 'Missing';
  }

  // Important: partial evidence should not become Strong only because
  // keyword overlap is high.
  if (evidence?.strength === 'Partial') {
    return score >= 20 ? 'Partial' : 'Missing';
  }

  if (score >= 45) {
    return 'Strong';
  }

  if (score >= 20) {
    return 'Partial';
  }

  return 'Missing';
}

function confidenceFromScore(score, evidence) {
  // Return decimals because the UI displays confidence as value * 100.
  // 0.9 -> 90%, not 9000%.
  if (evidence?.strength === 'Missing') {
    return 0.9;
  }

  if (evidence?.strength === 'Partial') {
    if (score >= 20) {
      return 0.65;
    }

    return 0.45;
  }

  if (score >= 60) {
    return 0.9;
  }

  if (score >= 45) {
    return 0.82;
  }

  if (score >= 20) {
    return 0.65;
  }

  return 0.45;
}

function buildRiskForMatch(requirement, evidence, verdict) {
  const text = `${requirement?.title || ''} ${requirement?.description || ''} ${
    requirement?.category || ''
  } ${(requirement?.keywords || []).join(' ')}`.toLowerCase();

  const tags = evidence?.interviewRiskTags || [];

  if (verdict === 'Missing') {
    return {
      riskLevel: 'High',
      riskScore: 85,
      riskReason:
        'Candidate does not have strong evidence for this requirement, so interview and application risk are high.',
      tags,
    };
  }

  if (text.includes('docker') || tags.includes('docker_networking')) {
    return {
      riskLevel: 'High',
      riskScore: 82,
      riskReason:
        'Candidate has Docker evidence, but this area has high explanation risk around networking, service discovery, and localhost vs service names.',
      tags,
    };
  }

  if (verdict === 'Partial') {
    return {
      riskLevel: 'Medium',
      riskScore: 58,
      riskReason:
        'Candidate has partial evidence but should prepare a clearer project-specific explanation.',
      tags,
    };
  }

  return {
    riskLevel: 'Medium',
    riskScore: 35,
    riskReason:
      'Candidate has evidence for this requirement, but should still prepare a concise interview explanation.',
    tags,
  };
}

function getEvidenceTextFromMatch(match = {}) {
  const evidenceTitle = normalize(
    match.evidenceTitle ||
      match.evidence_title ||
      match.candidateEvidence?.title ||
      match.candidate_evidence?.title
  );

  const evidenceSummary = normalize(
    match.evidenceSummary ||
      match.evidence_summary ||
      match.candidateEvidence?.summary ||
      match.candidate_evidence?.summary
  );

  return `${evidenceTitle} ${evidenceSummary}`;
}

function calibrateEvidenceMatch(match = {}, requirement = {}) {
  const title = normalize(
    requirement.title ||
      requirement.requirement ||
      match.requirementTitle ||
      match.requirement_title
  );

  const evidenceText = getEvidenceTextFromMatch(match);

  if (
    title.includes('ci/cd') ||
    title.includes('pipeline') ||
    title.includes('pipelines')
  ) {
    const hasExactPipelineEvidence =
      evidenceText.includes('ci/cd') ||
      evidenceText.includes('pipeline') ||
      evidenceText.includes('github actions') ||
      evidenceText.includes('jenkins') ||
      evidenceText.includes('deployment workflow');

    if (!hasExactPipelineEvidence) {
      return {
        ...match,
        verdict: 'Partial',
        evidenceVerdict: 'Partial',
        evidence_verdict: 'Partial',
        confidence: clampConfidence(match.confidence, 0.65),
        riskLevel: 'Medium',
        risk_level: 'Medium',
        riskScore: 58,
        risk_score: 58,
        riskReason:
          'Candidate has related engineering or deployment experience, but no strong CI/CD pipeline evidence was captured.',
        risk_reason:
          'Candidate has related engineering or deployment experience, but no strong CI/CD pipeline evidence was captured.',
        interviewRiskReason:
          'Candidate should prepare a clear CI/CD example covering automated checks, pipeline stages, and deployment flow.',
        interview_risk_reason:
          'Candidate should prepare a clear CI/CD example covering automated checks, pipeline stages, and deployment flow.',
      };
    }
  }

  if (title.includes('testing') || title.includes('automated testing')) {
    const hasExactTestingEvidence =
      evidenceText.includes('testing') ||
      evidenceText.includes('test cases') ||
      evidenceText.includes('unit test') ||
      evidenceText.includes('integration test') ||
      evidenceText.includes('validation') ||
      evidenceText.includes('regression');

    if (!hasExactTestingEvidence) {
      return {
        ...match,
        verdict: 'Partial',
        evidenceVerdict: 'Partial',
        evidence_verdict: 'Partial',
        confidence: clampConfidence(match.confidence, 0.65),
        riskLevel: 'Medium',
        risk_level: 'Medium',
        riskScore: 58,
        risk_score: 58,
        riskReason:
          'Candidate has related project experience, but should prepare a stronger testing-specific explanation.',
        risk_reason:
          'Candidate has related project experience, but should prepare a stronger testing-specific explanation.',
        interviewRiskReason:
          'Candidate should prepare examples of unit tests, integration tests, regression checks, and API test coverage.',
        interview_risk_reason:
          'Candidate should prepare examples of unit tests, integration tests, regression checks, and API test coverage.',
      };
    }

    // Even when testing evidence exists, keep it Partial if the source evidence
    // is only marked Partial in the candidate evidence library.
    if (match.sourceEvidenceStrength === 'Partial') {
      return {
        ...match,
        verdict: 'Partial',
        evidenceVerdict: 'Partial',
        evidence_verdict: 'Partial',
        confidence: clampConfidence(match.confidence, 0.65),
        riskLevel: 'Medium',
        risk_level: 'Medium',
        riskScore: 58,
        risk_score: 58,
        riskReason:
          'Candidate has testing and validation evidence, but should prepare a more detailed testing strategy explanation.',
        risk_reason:
          'Candidate has testing and validation evidence, but should prepare a more detailed testing strategy explanation.',
        interviewRiskReason:
          'Candidate should prepare examples of unit tests, integration tests, regression checks, and API test coverage.',
        interview_risk_reason:
          'Candidate should prepare examples of unit tests, integration tests, regression checks, and API test coverage.',
      };
    }
  }

  return match;
}

export function matchCandidateEvidence({
  requirements,
  candidateEvidence = DEFAULT_CANDIDATE_EVIDENCE,
}) {
  return (requirements || []).map((requirement, index) => {
    const scoredEvidence = candidateEvidence
      .map((evidence) => ({
        evidence,
        ...scoreEvidence(requirement, evidence),
      }))
      .sort((a, b) => b.score - a.score);

    const best = scoredEvidence[0];
    const bestEvidence = best?.evidence || DEFAULT_CANDIDATE_EVIDENCE[0];

    const verdict = verdictFromScore(best?.score || 0, bestEvidence);
    const confidence = confidenceFromScore(best?.score || 0, bestEvidence);
    const risk = buildRiskForMatch(requirement, bestEvidence, verdict);

    const externalRequirementId =
      requirement.external_requirement_id ||
      requirement.externalRequirementId ||
      requirement.id ||
      `req_${index + 1}`;

    const matchedKeywords = cleanMatchedKeywords(best?.matches || []);

    const requirementTitle =
      requirement.title ||
      requirement.requirement ||
      requirement.description ||
      `Requirement ${index + 1}`;

    const baseMatch = {
      external_evidence_id: `evidence_${externalRequirementId}_${bestEvidence.id}`,
      external_requirement_id: externalRequirementId,

      requirementId: externalRequirementId,
      requirement_id: externalRequirementId,

      requirementTitle,
      requirement_title: requirementTitle,

      verdict,
      evidenceVerdict: verdict,
      evidence_verdict: verdict,

      evidenceInventoryId: bestEvidence.id,
      evidence_inventory_id: bestEvidence.id,

      evidenceTitle: bestEvidence.title,
      evidence_title: bestEvidence.title,

      evidenceSummary: bestEvidence.summary,
      evidence_summary: bestEvidence.summary,

      sourceEvidenceStrength: bestEvidence.strength,
      source_evidence_strength: bestEvidence.strength,

      confidence,

      matchedKeywords,
      matched_keywords: matchedKeywords,

      tags: unique([...(bestEvidence.skills || []), ...(risk.tags || [])]),
      source: 'candidate_evidence_matching',

      riskLevel: risk.riskLevel,
      risk_level: risk.riskLevel,

      riskScore: risk.riskScore,
      risk_score: risk.riskScore,

      riskReason: risk.riskReason,
      risk_reason: risk.riskReason,

      interviewRiskReason: risk.riskReason,
      interview_risk_reason: risk.riskReason,
    };

    const calibratedMatch = calibrateEvidenceMatch(baseMatch, requirement);

    const finalMatchedKeywords = cleanMatchedKeywords(
      calibratedMatch.matchedKeywords ||
        calibratedMatch.matched_keywords ||
        matchedKeywords
    );

    return {
      ...calibratedMatch,
      confidence: calibratedMatch.confidence,
      matchedKeywords: finalMatchedKeywords,
      matched_keywords: finalMatchedKeywords,
    };
  });
}