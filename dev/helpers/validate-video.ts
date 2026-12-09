import { isEmpty } from '../../src/helpers/is-empty.ts';
import { HttpError } from './http-error.ts';

import type { VideoInput } from '../../src/dev/types/video-input.ts';

/** 動画の登録・更新データを検証し、保存対象の項目を返す */
export const validateVideo = (value: unknown): VideoInput => {
  /** 値がオブジェクトであることを検証する */
  const record = (input: unknown, field: string): Record<string, unknown> => {
    if(typeof input !== 'object' || input == null || Array.isArray(input)) throw new HttpError(400, `${field} はオブジェクトで指定してください`);
    
    return input as Record<string, unknown>;
  };
  
  /** 文字列の型と必須項目の空文字を検証する */
  const text = (input: unknown, field: string, isRequired = false): string | undefined => {
    if(input === undefined && !isRequired) return undefined;
    if(typeof input !== 'string' || (isRequired && isEmpty(input))) throw new HttpError(400, `${field} は${isRequired ? '空でない' : ''}文字列で指定してください`);
    
    return input;
  };
  
  /** 空でない URL が HTTP(S) の接頭辞で始まることを検証する */
  const url = (input: unknown, field: string, isRequired = false): string | undefined => {
    const result = text(input, field, isRequired);
    if(result == null || isEmpty(result)) return result;
    if(!result.startsWith('https://') && !result.startsWith('http://')) throw new HttpError(400, `${field} は HTTP(S) URL で指定してください`);
    
    return result;
  };
  
  /** 配列の型を検証する : 未指定の場合は空配列を返す */
  const array = (input: unknown, field: string): Array<unknown> => {
    if(input === undefined) return [];
    if(!Array.isArray(input)) throw new HttpError(400, `${field} は配列で指定してください`);
    
    return input;
  };
  
  const video = record(value, '動画');
  return {
    title                : text(video.title, 'タイトル', true)!,
    original_release_date: text(video.original_release_date, '公開時期'),
    notes                : text(video.notes, '備考'),
    links: array(video.links, '動画 URL').map((item, index) => {
      const field = `動画 URL ${index + 1}`;
      const videoLink = record(item, field);
      return {
        url           : url(videoLink.url, `${field} の URL`, true)!,
        published_date: text(videoLink.published_date, `${field} の公開日`, true)!
      };
    }),
    soundtracks: array(video.soundtracks, 'BGM').map((item, index) => {
      const field = `BGM ${index + 1}`;
      const soundtrack = record(item, field);
      return {
        title       : text(soundtrack.title, `${field} のタイトル`, true)!,
        url         : url(soundtrack.url, `${field} の URL`),
        release_date: text(soundtrack.release_date, `${field} のリリース日`)
      };
    })
  };
};
