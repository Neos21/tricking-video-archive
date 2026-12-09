import type { ServerResponse } from 'node:http';

/** HTTP ステータスコードと JSON レスポンスを送信する */
export const sendJson = (response: ServerResponse, statusCode: number, data: unknown): void => {
  response.statusCode = statusCode;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.end(JSON.stringify(data));
};
