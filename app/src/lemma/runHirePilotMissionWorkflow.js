import { features } from '../config/features';
import { getInitializedLemmaClient } from './client';

const WORKFLOW_NAME = 'hirepilot-job-mission-evaluation';

function fallback(reason) {
  return {
    ok: false,
    usedNativeWorkflow: false,
    executionMode: 'local_fallback',
    reason,
  };
}

export async function runHirePilotMissionWorkflow(payload) {
  if (!features.nativeLemmaWorkflowPath) {
    return fallback('Native Lemma workflow path disabled by feature flag.');
  }

  try {
    const client = await getInitializedLemmaClient();

    if (!client) {
      return fallback('Lemma client was not initialized.');
    }

    if (client.workflows?.start) {
      const result = await client.workflows.start(WORKFLOW_NAME, {
        input: payload,
      });

      return {
        ok: true,
        usedNativeWorkflow: true,
        executionMode: 'lemma_workflow',
        workflowName: WORKFLOW_NAME,
        result,
      };
    }

    if (client.workflowRuns?.start) {
      const result = await client.workflowRuns.start(WORKFLOW_NAME, {
        input: payload,
      });

      return {
        ok: true,
        usedNativeWorkflow: true,
        executionMode: 'lemma_workflow',
        workflowName: WORKFLOW_NAME,
        result,
      };
    }

    return fallback('No supported workflow runner found on Lemma client.');
  } catch (error) {
    console.warn('Native Lemma workflow path failed. Falling back local.', error);

    return fallback(error.message || 'Native workflow path failed.');
  }
}