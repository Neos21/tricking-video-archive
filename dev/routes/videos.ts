import { HttpError } from '../helpers/http-error.ts';
import { readJson } from '../helpers/read-json.ts';
import { sendJson } from '../helpers/send-json.ts';
import { validateVideo } from '../helpers/validate-video.ts';

import type { VideosService } from '../services/videos-service.ts';
import type { IncomingMessage, ServerResponse } from 'node:http';

/** 動画の POST (新規登録)・PUT (編集)・DELETE (削除) を処理する : 未定義パスは 404 Not Found、未対応メソッドは 405 Method Not Allowed とする */
export const videosRoute = async (request: IncomingMessage, response: ServerResponse, pathname: string, videosService: VideosService): Promise<void> => {
  const routeMatch = (/^\/api\/videos(?:\/(\d+))?$/).exec(pathname);
  if(routeMatch == null) throw new HttpError(404, 'API が見つかりません');
  
  const id = routeMatch[1] == null ? undefined : Number(routeMatch[1]);
  if(id != null && (!Number.isSafeInteger(id) || id < 1)) throw new HttpError(400, '動画 ID が正しくありません');
  
  if(id == null && request.method === 'POST') return sendJson(response, 201, await videosService.create(validateVideo(await readJson(request))));
  if(id != null && request.method === 'PUT') return sendJson(response, 200, await videosService.replace(id, validateVideo(await readJson(request))));
  if(id != null && request.method === 'DELETE') {
    await videosService.delete(id);
    response.statusCode = 204;
    response.end();
    return;
  }
  
  response.setHeader('Allow', id == null ? 'POST' : 'PUT, DELETE');
  throw new HttpError(405, '対応していないメソッドです');
};
