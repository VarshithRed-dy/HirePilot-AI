export function getArray(value) {
    return Array.isArray(value) ? value : [];
  }
  
  export function hasMockAnswerAttempt(missionState = {}) {
    const mockAnswers =
      missionState.mockAnswers ||
      missionState.mock_answers ||
      [];
  
    const latestAttemptId =
      missionState.latestAttemptId ||
      missionState.latest_attempt_id;
  
    return (
      getArray(mockAnswers).length > 0 ||
      Boolean(latestAttemptId)
    );
  }
  
  export function getDisplayExecutionMode(missionState = {}) {
    if (!hasMockAnswerAttempt(missionState)) {
      return 'not_evaluated';
    }
  
    return (
      missionState.mockAnswerExecutionMode ||
      missionState.mock_answer_execution_mode ||
      missionState.executionMode ||
      missionState.execution_mode ||
      'local_fallback'
    );
  }
  
  export function getExecutionModeLabel(mode) {
    if (mode === 'lemma_function') {
      return 'Lemma Function';
    }
  
    if (mode === 'lemma_workflow') {
      return 'Lemma Workflow';
    }
  
    if (mode === 'local_fallback') {
      return 'Local Fallback';
    }
  
    return 'Not Evaluated Yet';
  }
  
  export function getExecutionStatusLabel(mode) {
    if (mode === 'not_evaluated') {
      return 'Waiting for mock answer';
    }
  
    if (mode === 'lemma_function') {
      return 'Evaluated through native Lemma function';
    }
  
    if (mode === 'lemma_workflow') {
      return 'Evaluated through native Lemma workflow';
    }
  
    return 'Evaluated through guarded local fallback';
  }
  
  export function wasNativeFunctionAttempted(missionState = {}) {
    if (!hasMockAnswerAttempt(missionState)) {
      return false;
    }
  
    return Boolean(
      missionState.nativeFunctionAttempted ||
      missionState.native_function_attempted
    );
  }
  
  export function wasNativeWorkflowAttempted(missionState = {}) {
    if (!hasMockAnswerAttempt(missionState)) {
      return false;
    }
  
    return Boolean(
      missionState.nativeWorkflowAttempted ||
      missionState.native_workflow_attempted
    );
  }