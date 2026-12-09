import type { ServerResponse } from 'node:http';

/** ステータスコードと JSON レスポンスを送信する */
export const sendJson = (response: ServerResponse, status: number, data: unknown): void => {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(data));
};
