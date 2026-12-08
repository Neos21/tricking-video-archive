import { useState } from 'react';

import type { ReactElement } from 'react';

export default function DevExample(): ReactElement {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState('');
  
  async function sendExample(): Promise<void> {
    setPending(true);
    setResult('');
    try {
      const response = await fetch('/api/example', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'フロントエンドからの疎通確認' })
      });
      const data: unknown = await response.json();
      if(!response.ok) throw new Error(`HTTP ${response.status}: ${JSON.stringify(data)}`);
      setResult(JSON.stringify(data, null, 2));
    }
    catch(error) {
      setResult(error instanceof Error ? error.message : '通信に失敗しました');
    }
    finally {
      setPending(false);
    }
  }
  
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-8" aria-label="開発用 API 疎通確認">
      <h2 className="mb-4 font-semibold">開発用 API 疎通確認</h2>
      <button className="btn btn-sm" disabled={pending} onClick={sendExample}>
        {pending ? '送信中…' : 'API に JSON を POST する'}
      </button>
      <pre className="mt-4 wrap-break-word whitespace-pre-wrap" role="status">{result}</pre>
    </section>
  );
}
