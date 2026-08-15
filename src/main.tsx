import './polyfills';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { supabase } from './supabase';
import { ErrorBoundary } from './ErrorBoundary';

// Trigger Netlify Rebuild to apply environment variables

async function initApp() {
  try {
    const res = await supabase.rpc('query', { 
      query_text: `
      CREATE TABLE IF NOT EXISTS chat_messages (
        id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
        "senderId" text,
        "receiverId" text,
        text text,
        timestamp timestamp with time zone,
        read boolean DEFAULT false
      );
      
      
      ALTER TABLE investments ADD COLUMN IF NOT EXISTS quantity integer DEFAULT 1;
      ALTER TABLE investments ADD COLUMN IF NOT EXISTS "tPlusDays" integer DEFAULT 1;
      ALTER TABLE investments DISABLE ROW LEVEL SECURITY;
      ALTER TABLE chat_messages DISABLE ROW LEVEL SECURITY;

     ALTER TABLE products DISABLE ROW LEVEL SECURITY;
      do $$
      begin
        if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'chat_messages' -- this check is enough to ensure we run it once) then
          alter publication supabase_realtime add table chat_messages, users, transactions, investments, products, commissions, "incomeRecords", system_deposit_accounts;
        end if;
      end;
      $$;
    `
    });
    console.log("Chat setup result:", res);
  } catch (err) {
    console.warn("RPC init notice:", err);
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        await navigator.serviceWorker.register('/sw.js');
      } catch (err) {
        console.log('SW registration notice: ', err);
      }
    });
  }
}

initApp();

const rootEl = document.getElementById('root');
if (rootEl) {
  createRoot(rootEl).render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>,
  );
}
