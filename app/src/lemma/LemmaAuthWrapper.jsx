import { AuthGuard } from 'lemma-sdk/react';
import { lemmaClient } from './client';

export default function LemmaAuthWrapper({ children }) {
  const shouldUseLemmaAuth =
    import.meta.env.VITE_ENABLE_LEMMA_AUTH === 'true';

  if (!shouldUseLemmaAuth) {
    return children;
  }

  return (
    <AuthGuard client={lemmaClient} appName="HirePilot AI">
      {children}
    </AuthGuard>
  );
}