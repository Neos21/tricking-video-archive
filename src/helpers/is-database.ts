import type { Database } from '../types/database';

/** JSON DB の構造と動画 ID の重複を検証する */
export const isDatabase = (value: unknown): value is Database => {
  /** 値が配列以外のオブジェクトか判定する */
  const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value != null && !Array.isArray(value);
  };
  
  /** 値が文字列または未指定か判定する */
  const isOptionalString = (value: unknown): boolean => {
    return value === undefined || typeof value === 'string';
  };
  
  if(!isRecord(value) || !Array.isArray(value.videos)) return false;
  
  const videoIds = new Set<number>();
  return value.videos.every((video: unknown) => {
    if(!isRecord(video) || typeof video.id !== 'number' || !Number.isSafeInteger(video.id) || videoIds.has(video.id) || typeof video.title !== 'string' || !isOptionalString(video.original_release_date) || !isOptionalString(video.notes)) return false;
    
    videoIds.add(video.id);
    if(video.links !== undefined && (!Array.isArray(video.links) || !video.links.every((videoLink: unknown) => isRecord(videoLink) && typeof videoLink.url === 'string' && isOptionalString(videoLink.published_date)))) return false;
    
    return video.soundtracks === undefined || (Array.isArray(video.soundtracks) && video.soundtracks.every((soundtrack: unknown) => isRecord(soundtrack) && typeof soundtrack.title === 'string' && isOptionalString(soundtrack.url) && isOptionalString(soundtrack.release_date)));
  });
};
