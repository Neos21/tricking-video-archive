import { HttpError } from './http-error.ts';

import type { IncomingMessage } from 'node:http';

/** リクエスト本文を JSON として読み取る : 不正な JSON は 400 Bad Request とする */
export const readJson = async (request: IncomingMessage): Promise<unknown> => {
  request.setEncoding('utf8');
  let body = '';
  for await (const chunk of request) body += chunk;
  try {
    return JSON.parse(body);
  }
  catch {
    throw new HttpError(400, 'JSON リクエストを読み取れませんでした');
  }
};
