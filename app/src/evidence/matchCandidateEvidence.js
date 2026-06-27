import { DEFAULT_CANDIDATE_EVIDENCE } from './candidateEvidenceLibrary';

function normalize(value) {
  return String(value || '').toLowerCase();
}

function toWords(value) {
  return normalize(value)
    .split(/[^a-z0-9+#.]+/)
    .map((word) => word.trim())
    .filter(Boolean);
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function getRequirementKeywords(requirement) {
  const rawKeywords = Array.isArray(requirement?.keywords)
    ? requirement.keywords
    : typeof requirement?.keywords_json === 'string'
      ? safeParseJson(requirement.keywords_json, [])
      : [];

  return unique([
    ...rawKeywords,
    ...toWords(requirement?.title),
    ...toWords(requirement?.requirement),
    ...toWords(requirement?.description),
    ...toWords(requirement?.category),
  ]);
}

function safeParseJson(value, fallback) {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function scoreEvidence(requirement, evidence) {
  const requirementKeywords = getRequirementKeywords(requirement);
  const evidenceKeywords = unique([
    ...(evidence.skills || []),
    ...(evidence.categories || []),
    ...toWords(evidence.title),
    ...toWords(evidence.summary),
  ]).map(normalize);

  const matches = requirementKeywords.filter((keyword) =>
    evidenceKeywords.some(
      (evidenceKeyword) =>
        evidenceKeyword === normalize(keyword) ||
        evidenceKeyword.includes(normalize(keyword)) ||
        normalize(keyword).includes(evidenceKeyword)
    )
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
    matches: unique(matches),
    categoryMatch,
  };
}

function verdictFromScore(score, evidence) {
  if (evidence?.strength === 'Missing') return 'Missing';
  if (score >= 45) return 'Strong';
  if (score >= 20) return 'Partial';
  return 'Missing';
}

function confidenceFromScore(score) {
  if (score >= 60) return 0.9;
  if (score >= 45) return 0.82;
  if (score >= 20) return 0.65;
  return 0.45;
}

function buildRiskForMatch(requirement, evidence, verdict, scoreResult) {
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
    const confidence = confidenceFromScore(best?.score || 0);
    const risk = buildRiskForMatch(requirement, bestEvidence, verdict, best);

    const externalRequirementId =
      requirement.external_requirement_id ||
      requirement.externalRequirementId ||
      requirement.id ||
      `req_${index + 1}`;

    return {
      external_evidence_id: `evidence_${externalRequirementId}_${bestEvidence.id}`,
      external_requirement_id: externalRequirementId,
      requirementId: externalRequirementId,
      requirementTitle:
        requirement.title ||
        requirement.requirement ||
        requirement.description ||
        `Requirement ${index + 1}`,
      verdict,
      evidenceInventoryId: bestEvidence.id,
      evidenceTitle: bestEvidence.title,
      evidenceSummary: bestEvidence.summary,
      confidence,
      matchedKeywords: best?.matches || [],
      matched_keywords: best?.matches || [],
      tags: unique([...(bestEvidence.skills || []), ...(risk.tags || [])]),
      source: 'candidate_evidence_matching',
      riskLevel: risk.riskLevel,
      riskScore: risk.riskScore,
      riskReason: risk.riskReason,
      interviewRiskReason: risk.riskReason,
    };
  });
}