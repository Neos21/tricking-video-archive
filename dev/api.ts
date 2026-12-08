import type { Plugin } from 'vite';

// configureServer は開発サーバ専用。preview や公開資材には API を追加しない。
export default function devApi(): Plugin {
  return {
    name: 'dev-example-api',
    apply: 'serve',
    configureServer(server): void {
      server.middlewares.use(async (request, response, next) => {
        if(request.url?.split('?')[0] !== '/api/example') {
          next();
          return;
        }
        
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        if(request.method !== 'POST') {
          response.statusCode = 405;
          response.setHeader('Allow', 'POST');
          response.end(JSON.stringify({ error: 'POST メソッドを使用してください' }));
          return;
        }
        
        try {
          request.setEncoding('utf8');
          let body = '';
          for await (const chunk of request) body += chunk;
          const received: unknown = JSON.parse(body);
          response.end(JSON.stringify({ message: '開発用 API と疎通できました', received }));
        }
        catch {
          response.statusCode = 400;
          response.end(JSON.stringify({ error: 'JSON リクエストを読み取れませんでした' }));
        }
      });
    }
  };
}
