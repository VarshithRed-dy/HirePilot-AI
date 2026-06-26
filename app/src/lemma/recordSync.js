// app/src/lemma/recordSync.js

const SYSTEM_FIELDS = new Set([
    'id',
    'created_at',
    'updated_at',
    'user_id',
    'pod_id',
  ]);
  
  const SYNC_REGISTRY_KEY = 'hirepilot.lemmaSyncRegistry.v2';
  
  function isPlainObject(value) {
    return value && typeof value === 'object' && !Array.isArray(value);
  }
  
  export function sanitizeRecordPayload(payload) {
    if (!isPlainObject(payload)) return payload;
  
    return Object.entries(payload).reduce((clean, [key, value]) => {
      if (SYSTEM_FIELDS.has(key)) return clean;
      if (value === undefined) return clean;
  
      if (Array.isArray(value)) {
        clean[key] = value.map((item) =>
          isPlainObject(item) ? sanitizeRecordPayload(item) : item
        );
        return clean;
      }
  
      if (isPlainObject(value)) {
        clean[key] = sanitizeRecordPayload(value);
        return clean;
      }
  
      clean[key] = value;
      return clean;
    }, {});
  }
  
  function readSyncRegistry() {
    try {
      const raw = window.localStorage.getItem(SYNC_REGISTRY_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (error) {
      console.warn('Could not read Lemma sync registry:', error);
      return {};
    }
  }
  
  function writeSyncRegistry(registry) {
    try {
      window.localStorage.setItem(SYNC_REGISTRY_KEY, JSON.stringify(registry));
    } catch (error) {
      console.warn('Could not write Lemma sync registry:', error);
    }
  }
  
  function makeRegistryKey(tableName, externalIdField, externalId) {
    return `${tableName}:${externalIdField}:${externalId}`;
  }
  
  function getRecordId(response) {
    if (!response) return null;
  
    if (response.id) return response.id;
    if (response.record_id) return response.record_id;
    if (response.recordId) return response.recordId;
  
    if (response.record?.id) return response.record.id;
    if (response.data?.id) return response.data.id;
  
    if (Array.isArray(response.records) && response.records[0]?.id) {
      return response.records[0].id;
    }
  
    if (Array.isArray(response.results) && response.results[0]?.id) {
      return response.results[0].id;
    }
  
    if (Array.isArray(response.data) && response.data[0]?.id) {
      return response.data[0].id;
    }
  
    return null;
  }
  
  function assertBulkMethod(client, methodName) {
    const method = client?.records?.bulk?.[methodName];
  
    if (typeof method !== 'function') {
      throw new Error(
        `Lemma bulk records method bulk.${methodName} is not available. Available bulk keys: ${Object.keys(
          client?.records?.bulk ?? {}
        ).join(', ')}`
      );
    }
  
    return method.bind(client.records.bulk);
  }
  
  function getErrorMessage(error) {
    return error?.message ?? String(error);
  }
  
  function markRegistryEntry(registry, registryKey, value) {
    registry[registryKey] = {
      ...registry[registryKey],
      ...value,
      lastSyncedAt: new Date().toISOString(),
    };
  
    writeSyncRegistry(registry);
  }
  
  export async function bulkCreateRecord(client, tableName, payload) {
    const create = assertBulkMethod(client, 'create');
    const cleanPayload = sanitizeRecordPayload(payload);
  
    // Confirmed hosted SDK shape:
    // client.records.bulk.create(tableName, [payload])
    const result = await create(tableName, [cleanPayload]);
  
    return {
      result,
      callShape: 'bulk.create(tableName, [payload])',
      recordId: getRecordId(result),
    };
  }
  
  export async function bulkUpdateRecord(client, tableName, recordId, payload) {
    const update = assertBulkMethod(client, 'update');
    const cleanPayload = sanitizeRecordPayload(payload);
  
    if (!recordId) {
      throw new Error(`Cannot update ${tableName}: missing record ID.`);
    }
  
    // Expected hosted SDK shape:
    // client.records.bulk.update(tableName, [{ id, ...payload }])
    const result = await update(tableName, [
      {
        id: recordId,
        ...cleanPayload,
      },
    ]);
  
    return {
      result,
      callShape: 'bulk.update(tableName, [{ id, ...payload }])',
      recordId,
    };
  }
  
  export async function upsertRecord(
    client,
    tableName,
    externalIdField,
    externalId,
    payload,
    options = {}
  ) {
    const onExisting = options.onExisting ?? 'update';
    const allowCreateFailureAsSkip = options.allowCreateFailureAsSkip ?? false;
  
    if (!externalId) {
      throw new Error(`Cannot sync ${tableName}: missing ${externalIdField}.`);
    }
  
    const registry = readSyncRegistry();
    const registryKey = makeRegistryKey(tableName, externalIdField, externalId);
    const existing = registry[registryKey];
  
    if (existing) {
      if (onExisting === 'skip') {
        return {
          action: 'skipped',
          tableName,
          externalIdField,
          externalId,
          recordId: existing.recordId ?? null,
          reason: 'Already synced in local registry.',
        };
      }
  
      if (!existing.recordId) {
        return {
          action: 'skipped',
          tableName,
          externalIdField,
          externalId,
          recordId: null,
          reason:
            'Already seen in local registry, but Lemma record ID was not available. Skipping to avoid duplicate.',
        };
      }
  
      try {
        const updated = await bulkUpdateRecord(
          client,
          tableName,
          existing.recordId,
          payload
        );
  
        markRegistryEntry(registry, registryKey, {
          tableName,
          externalIdField,
          externalId,
          recordId: updated.recordId,
          lastAction: 'updated',
          updateCallShape: updated.callShape,
        });
  
        return {
          action: 'updated',
          tableName,
          externalIdField,
          externalId,
          recordId: updated.recordId,
          callShape: updated.callShape,
        };
      } catch (error) {
        return {
          action: 'skipped',
          tableName,
          externalIdField,
          externalId,
          recordId: existing.recordId,
          reason: `Update failed, skipped to avoid duplicate. ${getErrorMessage(
            error
          )}`,
        };
      }
    }
  
    try {
      const created = await bulkCreateRecord(client, tableName, payload);
  
      markRegistryEntry(registry, registryKey, {
        tableName,
        externalIdField,
        externalId,
        recordId: created.recordId,
        lastAction: 'created',
        createCallShape: created.callShape,
      });
  
      return {
        action: 'created',
        tableName,
        externalIdField,
        externalId,
        recordId: created.recordId,
        callShape: created.callShape,
      };
    } catch (error) {
      if (allowCreateFailureAsSkip) {
        markRegistryEntry(registry, registryKey, {
          tableName,
          externalIdField,
          externalId,
          recordId: null,
          lastAction: 'deferred',
          lastError: getErrorMessage(error),
        });
  
        return {
          action: 'skipped',
          tableName,
          externalIdField,
          externalId,
          recordId: null,
          reason: `Create failed and was deferred to avoid blocking mission sync. ${getErrorMessage(
            error
          )}`,
        };
      }
  
      throw error;
    }
  }