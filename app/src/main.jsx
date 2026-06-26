import React from 'react';
import ReactDOM from 'react-dom/client';
import { MantineProvider } from '@mantine/core';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@mantine/core/styles.css';
import App from './App.jsx';
import LemmaAuthWrapper from './lemma/LemmaAuthWrapper.jsx';

const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <MantineProvider defaultColorScheme="light">
        <LemmaAuthWrapper>
          <App />
        </LemmaAuthWrapper>
      </MantineProvider>
    </QueryClientProvider>
  </React.StrictMode>
);