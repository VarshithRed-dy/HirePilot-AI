const verdictScore = {
  Strong: 1,
  Partial: 0.5,
  Missing: 0,
};

const importanceWeight = {
  "Must-have": 3,
  Important: 2,
  "Nice-to-have": 1,
};

export function calculateEvidenceFit(requirements, evidenceMatches) {
  let earned = 0;
  let possible = 0;

  for (const requirement of requirements) {
    const match = evidenceMatches.find(
      (item) => item.requirementId === requirement.id
    );

    const weight = importanceWeight[requirement.importance] ?? 1;
    const score = verdictScore[match?.verdict ?? 'Missing'] ?? 0;

    earned += score * weight;
    possible += weight;
  }

  if (possible === 0) return 0;

  return Math.round((earned / possible) * 100);
}

export function getDecisionFromEvidenceFit(score) {
  if (score >= 80) return 'Apply';
  if (score >= 60) return 'Maybe';
  return 'Practice first';
}

export function calculateRisk(evidenceMatches, weaknessMemory) {
  const riskScores = evidenceMatches.map((match) => {
    const hasWeakness = weaknessMemory.some((weakness) =>
      match.tags?.includes(weakness.tag)
    );

    if (match.verdict === 'Strong' && !hasWeakness) return 20;
    if (match.verdict === 'Strong' && hasWeakness) return 65;
    if (match.verdict === 'Partial' && !hasWeakness) return 55;
    if (match.verdict === 'Partial' && hasWeakness) return 80;

    return 85;
  });

  const topThree = riskScores.sort((a, b) => b - a).slice(0, 3);

  if (topThree.length === 0) return 0;

  return Math.round(
    topThree.reduce((total, score) => total + score, 0) / topThree.length
  );
}

export function getRiskLevel(score) {
  if (score <= 30) return 'Low';
  if (score <= 55) return 'Medium';
  if (score <= 75) return 'Medium-High';
  return 'High';
}

export function getNextAction({ evidenceFitScore, riskScore }) {
  if (evidenceFitScore >= 80 && riskScore >= 56) {
    return 'Practice high-risk explanation areas before applying.';
  }

  if (evidenceFitScore >= 80 && riskScore < 56) {
    return 'Apply and do light interview revision.';
  }

  if (evidenceFitScore >= 60) {
    return 'Improve missing evidence and practice before applying.';
  }

  return 'Do not apply yet. Build stronger project evidence first.';
}