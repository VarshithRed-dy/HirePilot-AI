import { LEMMA_TABLES } from './tables.js'

export function createWorkflowRepository(client) {
  void client

  return {
    table: LEMMA_TABLES.workflowRuns,
    async listByMission(missionId) {
      void missionId
      return []
    },
    async save(run) {
      return run
    },
  }
}
