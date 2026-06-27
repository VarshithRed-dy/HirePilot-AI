export const features = {
    liveJobExtraction:
      import.meta.env.VITE_ENABLE_LIVE_JOB_EXTRACTION === 'true',
  
    liveEvidenceMatching:
      import.meta.env.VITE_ENABLE_LIVE_EVIDENCE_MATCHING === 'true',
  
    nativeLemmaWorkflow:
      import.meta.env.VITE_ENABLE_NATIVE_LEMMA_WORKFLOW === 'true',
  
    resumeUpload:
      import.meta.env.VITE_ENABLE_RESUME_UPLOAD === 'true',
  
    upsertSync:
      import.meta.env.VITE_ENABLE_UPSERT_SYNC === 'true',
  
    analytics:
      import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
    
  };