import { LemmaClient } from 'lemma-sdk';

import { features, shouldCallLemmaFromBrowser } from '../config/features';


const podId = import.meta.env.VITE_LEMMA_POD_ID;

function getRequiredPodId() {
  if (!podId) {
    throw new Error(
      'VITE_LEMMA_POD_ID is missing. Rebuild the app with VITE_LEMMA_POD_ID set before deploying.'
    );
  }

  return podId;
}

export const lemmaClient = new LemmaClient({
  podId,
  apiUrl: import.meta.env.VITE_LEMMA_API_URL,
  authUrl: import.meta.env.VITE_LEMMA_AUTH_URL,
});

let initializedClientPromise = null;

function ensurePodId(client) {
  const resolvedPodId = getRequiredPodId();

  if (typeof client.setPodId === 'function') {
    client.setPodId(resolvedPodId);
  }

  return client;
}

export async function getInitializedLemmaClient() {
  if (!shouldCallLemmaFromBrowser()) {
    console.info(
      'Skipping Lemma client initialization on localhost to avoid CORS.'
    );
    return null;
  }
  if (!initializedClientPromise) {
    initializedClientPromise = (async () => {
      ensurePodId(lemmaClient);

      const state = await lemmaClient.initialize();

      if (state?.status && state.status !== 'authenticated') {
        console.warn(
          'Lemma client initialized but not authenticated:',
          state.status
        );
      }

      ensurePodId(lemmaClient);

      if (!lemmaClient.records) {
        throw new Error('Lemma client initialized but records API is unavailable.');
      }

      return lemmaClient;
    })().catch((error) => {
      initializedClientPromise = null;
      throw error;
    });
  }

  return initializedClientPromise;
}