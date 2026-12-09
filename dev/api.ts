import { resolve } from 'node:path';

import { HttpError } from './helpers/http-error.ts';
import { sendJson } from './helpers/send-json.ts';
import { videosRoute } from './routes/videos.ts';
import { VideosService } from './services/videos-service.ts';

import type { Plugin } from 'vite';

/** 開発サーバ専用の API サーバを Vite プラグインで生成する */
export const devApi = (): Plugin => ({
  name: 'dev-api',
  apply: 'serve',
  configureServer(viteDevServer): void {
    const videosService = new VideosService(resolve(viteDevServer.config.publicDir, 'db.json'));
    
    viteDevServer.middlewares.use(async (request, response, next) => {
      const pathname = request.url?.split('?')[0] ?? '';
      if(pathname !== '/api' && !pathname.startsWith('/api/')) {
        next();
        return;
      }
      
      try {
        await videosRoute(request, response, pathname, videosService);
      }
      catch(error) {
        if(!(error instanceof HttpError)) viteDevServer.config.logger.error(String(error));
        sendJson(response, error instanceof HttpError ? error.status : 500, {
          error: error instanceof HttpError ? error.message : 'JSON DB の更新に失敗しました'
        });
      }
    });
  }
});
