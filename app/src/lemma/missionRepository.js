import { LEMMA_TABLES } from './tables.js'

export function createMissionRepository(client) {
  void client

  return {
    table: LEMMA_TABLES.missions,
    async list() {
      return []
    },
    async get(id) {
      void id
      return null
    },
    async save(mission) {
      return mission
    },
  }
}
