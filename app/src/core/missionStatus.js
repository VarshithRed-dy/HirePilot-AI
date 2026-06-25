export const MISSION_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  COMPLETE: 'complete',
}

export function isMissionComplete(status) {
  return status === MISSION_STATUS.COMPLETE
}
