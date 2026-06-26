import { LemmaClient } from 'lemma-sdk';

const podId = import.meta.env.VITE_LEMMA_POD_ID;

export const lemmaClient = new LemmaClient({
  podId,
});

let initializedClientPromise = null;

export async function getInitializedLemmaClient() {
  if (!initializedClientPromise) {
    initializedClientPromise = lemmaClient.initialize().then((state) => {
      if (state?.status && state.status !== 'authenticated') {
        console.warn('Lemma client initialized but not authenticated:', state.status);
      }

      return lemmaClient;
    });
  }

  return initializedClientPromise;
}
