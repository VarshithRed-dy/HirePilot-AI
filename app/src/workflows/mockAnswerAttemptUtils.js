function stableHash(value = '') {
    let hash = 0;
    const input = String(value || '');
  
    for (let index = 0; index < input.length; index += 1) {
      hash = (hash << 5) - hash + input.charCodeAt(index);
      hash |= 0;
    }
  
    return Math.abs(hash).toString(36);
  }
  
  export function createAttemptId({ missionId, answerText }) {
    const timestamp = new Date().toISOString();
    const hash = stableHash(`${missionId}_${answerText}_${timestamp}`);
  
    return `attempt_${hash}`;
  }
  
  export function getNextAttemptNumber(missionState = {}) {
    const previousAttempts =
      missionState.mockAnswerAttempts ||
      missionState.mock_answer_attempts ||
      missionState.mockAnswers ||
      missionState.mock_answers ||
      [];
  
    return Array.isArray(previousAttempts) ? previousAttempts.length + 1 : 1;
  }
  
  export function buildLatestMockAnswerRecord({
    missionState = {},
    answerText = '',
    evaluationResult = {},
    attemptId,
    attemptNumber = 1,
  }) {
    const timestamp = new Date().toISOString();
  
    return {
      id: attemptId,
      external_mock_answer_id: attemptId,
      answerText,
      answer_text: answerText,
      feedback: evaluationResult.feedback || '',
      score: evaluationResult.score ?? null,
      verdict: evaluationResult.verdict || '',
      riskScore: evaluationResult.riskScore ?? evaluationResult.risk_score ?? null,
      risk_score: evaluationResult.riskScore ?? evaluationResult.risk_score ?? null,
      weaknessTags:
        evaluationResult.weaknessTags ||
        evaluationResult.weakness_tags ||
        [],
      weakness_tags:
        evaluationResult.weaknessTags ||
        evaluationResult.weakness_tags ||
        [],
      attemptId,
      attempt_id: attemptId,
      attemptNumber,
      attempt_number: attemptNumber,
      isLatestAttempt: true,
      is_latest_attempt: true,
      source: evaluationResult.source || 'v2.6_latest_attempt_mode',
      createdAt: timestamp,
      created_at: timestamp,
      missionId:
        missionState.id ||
        missionState.missionId ||
        missionState.external_mission_id,
    };
  }