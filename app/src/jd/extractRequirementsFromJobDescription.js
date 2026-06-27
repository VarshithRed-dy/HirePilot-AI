import { REQUIREMENT_RULES } from './requirementRules';

const MIN_REQUIREMENTS = 5;
const MAX_REQUIREMENTS = 8;

function normalizeText(value) {
  return String(value || '').toLowerCase();
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);
}

function stableHash(value) {
  const text = JSON.stringify(value || '');
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash << 5) - hash + text.charCodeAt(index);
    hash |= 0;
  }

  return Math.abs(hash).toString(36);
}

function inferImportance(jobText, rule, score) {
  const nearbyRequiredWords = [
    'required',
    'must',
    'must-have',
    'must have',
    'minimum',
    'strong experience',
    'proven experience',
    'hands-on',
  ];

  const nearbyNiceWords = [
    'nice to have',
    'preferred',
    'plus',
    'bonus',
    'familiarity',
    'exposure',
  ];

  const hasRequired = nearbyRequiredWords.some((word) => jobText.includes(word));
  const hasNice = nearbyNiceWords.some((word) => jobText.includes(word));

  const hasImportanceHint = rule.importanceHints?.some((hint) =>
    jobText.includes(hint.toLowerCase())
  );

  if (hasNice && score <= 2) return 'Nice-to-have';
  if (hasRequired || hasImportanceHint || score >= 3) return 'Must-have';
  return 'Important';
}

function extractMatchedSnippet(originalText, keywords) {
  const lines = String(originalText || '')
    .split(/\n|\.|;|•|-/)
    .map((line) => line.trim())
    .filter(Boolean);

  const matchedLine = lines.find((line) => {
    const normalizedLine = normalizeText(line);
    return keywords.some((keyword) => normalizedLine.includes(keyword.toLowerCase()));
  });

  return matchedLine || '';
}

function scoreRule(jobText, rule) {
  return rule.keywords.reduce((score, keyword) => {
    return jobText.includes(keyword.toLowerCase()) ? score + 1 : score;
  }, 0);
}

function buildRequirement(rule, jobText, originalText, index) {
  const score = scoreRule(jobText, rule);
  const importance = inferImportance(jobText, rule, score);
  const matchedSnippet = extractMatchedSnippet(originalText, rule.keywords);

  return {
    id: `req_${slugify(rule.id)}`,
    external_requirement_id: `req_${slugify(rule.id)}_${stableHash(matchedSnippet || rule.title)}`,
    title: rule.title,
    description: matchedSnippet || `${rule.title} is relevant based on the pasted job description.`,
    category: rule.category,
    importance,
    keywords: rule.keywords,
    interviewProbe: rule.interviewProbe,
    source: 'job_description_extraction',
    extractionConfidence: Math.min(0.95, 0.45 + score * 0.15),
    matchedKeywordCount: score,
    dueOrder: index + 1,
  };
}

function fallbackRequirements(originalText) {
  const fallbackRules = [
    'fastapi_backend',
    'sql_database',
    'docker_compose',
    'concurrency',
    'aws_cloud',
  ];

  return fallbackRules
    .map((id) => REQUIREMENT_RULES.find((rule) => rule.id === id))
    .filter(Boolean)
    .map((rule, index) =>
      buildRequirement(rule, normalizeText(originalText), originalText, index)
    );
}

export function extractRequirementsFromJobDescription(jobDescription) {
  const originalText = String(jobDescription || '').trim();
  const jobText = normalizeText(originalText);

  if (originalText.length < 40) {
    return {
      ok: false,
      mode: 'fallback',
      reason: 'Job description is too short for reliable extraction.',
      requirements: fallbackRequirements(originalText),
    };
  }

  const scoredRules = REQUIREMENT_RULES.map((rule) => ({
    rule,
    score: scoreRule(jobText, rule),
  }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  let selectedRules = scoredRules
    .slice(0, MAX_REQUIREMENTS)
    .map((item) => item.rule);

  if (selectedRules.length < MIN_REQUIREMENTS) {
    const selectedIds = new Set(selectedRules.map((rule) => rule.id));

    const fallback = REQUIREMENT_RULES.filter((rule) =>
      ['fastapi_backend', 'sql_database', 'docker_compose', 'testing', 'aws_cloud'].includes(rule.id)
    ).filter((rule) => !selectedIds.has(rule.id));

    selectedRules = [...selectedRules, ...fallback].slice(0, MIN_REQUIREMENTS);
  }

  const requirements = selectedRules.map((rule, index) =>
    buildRequirement(rule, jobText, originalText, index)
  );

  return {
    ok: true,
    mode: scoredRules.length > 0 ? 'deterministic_extraction' : 'fallback',
    reason:
      scoredRules.length > 0
        ? 'Requirements extracted from pasted job description.'
        : 'No strong keyword matches found, so fallback requirements were used.',
    requirements,
  };
}