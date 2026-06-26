import { LemmaClient } from 'lemma-sdk';

const podId = import.meta.env.VITE_LEMMA_POD_ID;
const apiUrl = import.meta.env.VITE_LEMMA_API_URL;

if (!podId) {
  console.warn('VITE_LEMMA_POD_ID is missing.');
}

if (!apiUrl) {
  console.warn('VITE_LEMMA_API_URL is missing.');
}

export const lemmaClient = new LemmaClient({
  podId,
  apiUrl,
});

let initializedClientPromise = null;

export async function getInitializedLemmaClient() {
  if (!initializedClientPromise) {
    initializedClientPromise = lemmaClient.initialize().then((state) => {
      console.log('Lemma client initialized:', {
        podId,
        apiUrl,
        state,
      });

      return lemmaClient;
    });
  }

  return initializedClientPromise;
}