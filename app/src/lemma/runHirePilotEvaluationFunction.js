import { features } from '../config/features';
import { getInitializedLemmaClient } from './client';

const FUNCTION_NAME = 'hirepilot_evaluate_mock_answer';

function isLocalDevRuntime() {
  if (typeof window === 'undefined') {
    return false;
  }

  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

function buildLocalFallbackResult(error, reason) {
  return {
    ok: false,
    usedNativeFunction: false,
    executionMode: 'local_fallback',
    functionName: FUNCTION_NAME,
    reason,
    errorMessage:
      error?.message ||
      reason ||
      'Native Lemma function path unavailable. Used local fallback.',
  };
}

function unwrapLemmaFunctionResult(rawResult) {
  return (
    rawResult?.result ||
    rawResult?.output ||
    rawResult?.output_data ||
    rawResult?.outputData ||
    rawResult?.data ||
    rawResult?.response ||
    rawResult
  );
}

function normalizeEvaluationResult(rawResult) {
  const unwrapped = unwrapLemmaFunctionResult(rawResult);

  return {
    ok: unwrapped?.ok ?? true,
    missionId: unwrapped?.missionId || unwrapped?.mission_id,
    attemptId: unwrapped?.attemptId || unwrapped?.attempt_id,
    attemptNumber: unwrapped?.attemptNumber || unwrapped?.attempt_number,
    question: unwrapped?.question,
    answerText: unwrapped?.answerText || unwrapped?.answer_text,
    score: unwrapped?.score,
    verdict: unwrapped?.verdict,
    feedback: unwrapped?.feedback,
    riskScore: unwrapped?.riskScore || unwrapped?.risk_score,
    riskLevel: unwrapped?.riskLevel || unwrapped?.risk_level,
    weaknessTags: unwrapped?.weaknessTags || unwrapped?.weakness_tags || [],
    coveredConcepts:
      unwrapped?.coveredConcepts || unwrapped?.covered_concepts || [],
    missingConcepts:
      unwrapped?.missingConcepts || unwrapped?.missing_concepts || [],
    practicePlan: unwrapped?.practicePlan || unwrapped?.practice_plan || [],
    source: unwrapped?.source || 'lemma_function_hirepilot_evaluate_mock_answer',
    rawResult,
  };
}

async function runWithSupportedFunctionRunner(client, payload) {
  if (client.functions?.run) {
    return client.functions.run(FUNCTION_NAME, payload);
  }

  if (client.functions?.execute) {
    return client.functions.execute(FUNCTION_NAME, payload);
  }

  if (client.function?.run) {
    return client.function.run(FUNCTION_NAME, payload);
  }

  if (client.function?.execute) {
    return client.function.execute(FUNCTION_NAME, payload);
  }

  throw new Error('No supported function runner found on Lemma client.');
}

export async function runHirePilotEvaluationFunction(payload) {
  if (!features.nativeLemmaFunctionPath) {
    return buildLocalFallbackResult(
      null,
      'Native Lemma function path disabled by feature flag.'
    );
  }

  if (isLocalDevRuntime()) {
    return buildLocalFallbackResult(
      null,
      'Native Lemma function path skipped on localhost because Lemma API blocks localhost browser CORS.'
    );
  }

  try {
    const client = await getInitializedLemmaClient();

    if (!client) {
      return buildLocalFallbackResult(
        new Error('Lemma client was not initialized.')
      );
    }

    // Important: direct payload, not { input_data: payload }
    const rawResult = await runWithSupportedFunctionRunner(client, payload);

    return {
      ok: true,
      usedNativeFunction: true,
      executionMode: 'lemma_function',
      functionName: FUNCTION_NAME,
      result: normalizeEvaluationResult(rawResult),
      rawResult,
    };
  } catch (error) {
    console.warn('Native Lemma function path failed. Falling back local.', error);

    return buildLocalFallbackResult(error);
  }
}