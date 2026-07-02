import { REQUIREMENT_RULES } from './requirementRules';

const MIN_REQUIREMENTS = 5;
const MAX_REQUIREMENTS = 8;

const SAFE_FALLBACK_RULE_IDS = [
  'fastapi_backend',
  'sql_database',
  'docker_compose',
  'testing',
  'aws_cloud',
];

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

function hasAny(text = '', terms = []) {
  const normalized = normalizeText(text);

  return terms.some((term) =>
    normalized.includes(String(term || '').toLowerCase())
  );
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
    'requires strong',
    'requires',
  ];

  const nearbyNiceWords = [
    'nice to have',
    'preferred',
    'plus',
    'bonus',
    'familiarity',
    'exposure',
  ];

  const hasRequired = nearbyRequiredWords.some((word) =>
    jobText.includes(word)
  );

  const hasNice = nearbyNiceWords.some((word) => jobText.includes(word));

  const hasImportanceHint = rule.importanceHints?.some((hint) =>
    jobText.includes(hint.toLowerCase())
  );

  if (hasNice && score <= 1) {
    return 'Nice-to-have';
  }

  if (hasRequired || hasImportanceHint || score >= 3) {
    return 'Must-have';
  }

  return 'Important';
}

function cleanSnippet(snippet = '') {
  const text = String(snippet || '').trim();

  if (!text) {
    return '';
  }

  if (
    text.length < 18 ||
    text.startsWith(',') ||
    text.toLowerCase().startsWith('on ') ||
    text.toLowerCase().startsWith('and ') ||
    text.toLowerCase().startsWith('or ')
  ) {
    return '';
  }

  return text;
}

function extractMatchedSnippet(originalText, keywords) {
  const lines = String(originalText || '')
    // Do not split on hyphen. That breaks words like "hands-on".
    .split(/\n|\.|;|•/)
    .map((line) => line.trim())
    .filter(Boolean);

  const matchedLine = lines.find((line) => {
    const normalizedLine = normalizeText(line);

    return keywords.some((keyword) =>
      normalizedLine.includes(keyword.toLowerCase())
    );
  });

  return cleanSnippet(matchedLine);
}

function scoreRule(jobText, rule) {
  return rule.keywords.reduce((score, keyword) => {
    return jobText.includes(keyword.toLowerCase()) ? score + 1 : score;
  }, 0);
}

function shouldKeepRequirement(requirement = {}, jobDescription = '') {
  const title = normalizeText(
    requirement.title || requirement.requirement || requirement.name
  );

  const category = normalizeText(requirement.category);
  const jd = normalizeText(jobDescription);

  const isFrontendRequirement =
    title.includes('react') ||
    title.includes('frontend') ||
    title.includes('front-end') ||
    category === 'frontend';

  if (isFrontendRequirement) {
    return hasAny(jd, [
      'react',
      'frontend',
      'front-end',
      'ui',
      'javascript',
      'typescript',
      'web application',
      'client-side',
    ]);
  }

  const isKubernetesRequirement =
    title.includes('kubernetes') ||
    title.includes('k8s') ||
    title.includes('helm') ||
    title.includes('cluster');

  if (isKubernetesRequirement) {
    return hasAny(jd, [
      'kubernetes',
      'k8s',
      'helm',
      'cluster',
      'pods',
      'eks',
      'gke',
      'aks',
    ]);
  }

  return true;
}

function normalizeImportance(requirement = {}, jobDescription = '') {
  const title = normalizeText(requirement.title || requirement.requirement);
  const jd = normalizeText(jobDescription);

  if (
    title.includes('sql') &&
    (jd.includes('requires strong sql') ||
      jd.includes('strong sql') ||
      jd.includes('sql database') ||
      jd.includes('postgresql'))
  ) {
    return {
      ...requirement,
      importance: 'Must-have',
    };
  }

  if (
    (title.includes('docker') || title.includes('compose')) &&
    (jd.includes('docker compose is important') ||
      jd.includes('docker or docker compose is important') ||
      jd.includes('docker compose') ||
      jd.includes('docker'))
  ) {
    return {
      ...requirement,
      importance: 'Important',
    };
  }

  if (
    title.includes('fastapi') ||
    title.includes('python backend') ||
    title.includes('python')
  ) {
    if (
      jd.includes('hands-on experience building rest apis') ||
      jd.includes('python or fastapi') ||
      jd.includes('fastapi')
    ) {
      return {
        ...requirement,
        importance: 'Must-have',
      };
    }
  }

  return requirement;
}

function buildRequirement(rule, jobText, originalText, index) {
  const score = scoreRule(jobText, rule);
  const importance = inferImportance(jobText, rule, score);
  const matchedSnippet = extractMatchedSnippet(originalText, rule.keywords);

  return {
    id: `req_${slugify(rule.id)}`,
    external_requirement_id: `req_${slugify(rule.id)}_${stableHash(
      matchedSnippet || rule.title
    )}`,
    title: rule.title,
    description:
      matchedSnippet ||
      `${rule.title} is relevant based on the pasted job description.`,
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

function finalizeRequirements(requirements = [], jobDescription = '') {
  const seen = new Set();

  return requirements
    .filter((requirement) => shouldKeepRequirement(requirement, jobDescription))
    .map((requirement) => normalizeImportance(requirement, jobDescription))
    .filter((requirement) => {
      const key = slugify(requirement.title || requirement.id);

      if (seen.has(key)) {
        return false;
      }

      seen.add(key);
      return true;
    })
    .map((requirement, index) => ({
      ...requirement,
      dueOrder: index + 1,
    }));
}

function fallbackRequirements(originalText) {
  const jobText = normalizeText(originalText);

  const requirements = SAFE_FALLBACK_RULE_IDS.map((id) =>
    REQUIREMENT_RULES.find((rule) => rule.id === id)
  )
    .filter(Boolean)
    .map((rule, index) => buildRequirement(rule, jobText, originalText, index));

  return finalizeRequirements(requirements, originalText);
}

function addSafeFallbackRequirements({
  requirements,
  selectedRuleIds,
  originalText,
  jobText,
}) {
  if (requirements.length >= MIN_REQUIREMENTS) {
    return requirements;
  }

  const existingTitles = new Set(
    requirements.map((requirement) => slugify(requirement.title))
  );

  const fallbackRules = SAFE_FALLBACK_RULE_IDS.map((id) =>
    REQUIREMENT_RULES.find((rule) => rule.id === id)
  )
    .filter(Boolean)
    .filter((rule) => !selectedRuleIds.has(rule.id))
    .filter((rule) => !existingTitles.has(slugify(rule.title)));

  const fallbackRequirementsToAdd = fallbackRules.map((rule, index) =>
    buildRequirement(rule, jobText, originalText, requirements.length + index)
  );

  return finalizeRequirements(
    [...requirements, ...fallbackRequirementsToAdd].slice(0, MIN_REQUIREMENTS),
    originalText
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

  const selectedRuleIds = new Set(selectedRules.map((rule) => rule.id));

  if (selectedRules.length < MIN_REQUIREMENTS) {
    const fallbackRules = SAFE_FALLBACK_RULE_IDS.map((id) =>
      REQUIREMENT_RULES.find((rule) => rule.id === id)
    )
      .filter(Boolean)
      .filter((rule) => !selectedRuleIds.has(rule.id));

    selectedRules = [...selectedRules, ...fallbackRules].slice(
      0,
      MIN_REQUIREMENTS
    );
  }

  const rawRequirements = selectedRules.map((rule, index) =>
    buildRequirement(rule, jobText, originalText, index)
  );

  const filteredRequirements = finalizeRequirements(
    rawRequirements,
    originalText
  );

  const requirements = addSafeFallbackRequirements({
    requirements: filteredRequirements,
    selectedRuleIds,
    originalText,
    jobText,
  });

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