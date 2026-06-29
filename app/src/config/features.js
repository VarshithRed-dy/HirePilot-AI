export function isLocalDevRuntime() {
    if (typeof window === 'undefined') {
      return false;
    }
  
    return (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    );
  }
  
  export const features = {
    lemmaAuth: import.meta.env.VITE_ENABLE_LEMMA_AUTH === 'true',
  
    upsertSync: import.meta.env.VITE_ENABLE_UPSERT_SYNC === 'true',
  
    liveJobExtraction:
      import.meta.env.VITE_ENABLE_LIVE_JOB_EXTRACTION !== 'false',
  
    liveCandidateEvidenceMatching:
      import.meta.env.VITE_ENABLE_LIVE_CANDIDATE_EVIDENCE_MATCHING !== 'false',
  
    latestAttemptMode:
      import.meta.env.VITE_ENABLE_LATEST_ATTEMPT_MODE !== 'false',
  
    nativeLemmaFunctionPath:
      import.meta.env.VITE_ENABLE_NATIVE_LEMMA_FUNCTION_PATH === 'true',
  
    nativeLemmaWorkflowPath:
      import.meta.env.VITE_ENABLE_NATIVE_LEMMA_WORKFLOW_PATH === 'true',
  };
  
  export function shouldUseLemmaAuth() {
    return features.lemmaAuth && !isLocalDevRuntime();
  }
  
  export function shouldCallLemmaFromBrowser() {
    return !isLocalDevRuntime();
  }