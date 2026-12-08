export interface VideoLink {
  url: string;
  published_date?: string;
}

export interface Soundtrack {
  title: string;
  url?: string;
  release_date?: string;
}

export interface Video {
  id: number;
  title: string;
  original_release_date?: string;
  links?: VideoLink[];
  soundtracks?: Soundtrack[];
  notes?: string;
}

export interface Database {
  videos: Video[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function optionalString(value: unknown): boolean {
  return value === undefined || typeof value === 'string';
}

export function isDatabase(value: unknown): value is Database {
  if (!isRecord(value) || !Array.isArray(value.videos)) return false;
  const ids = new Set<number>();
  return value.videos.every((video: unknown) => {
    if (!isRecord(video) || typeof video.id !== 'number' || !Number.isSafeInteger(video.id)
      || ids.has(video.id) || typeof video.title !== 'string'
      || !optionalString(video.original_release_date) || !optionalString(video.notes)) return false;
    ids.add(video.id);
    if (video.links !== undefined && (!Array.isArray(video.links) || !video.links.every(
      (link: unknown) => isRecord(link) && typeof link.url === 'string' && optionalString(link.published_date)
    ))) return false;
    return video.soundtracks === undefined || (Array.isArray(video.soundtracks) && video.soundtracks.every(
      (track: unknown) => isRecord(track) && typeof track.title === 'string'
        && optionalString(track.url) && optionalString(track.release_date)
    ));
  });
}

// JSON に含まれる URL は HTTP(S) の外部リンクとしてのみ扱う。
export function safeUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  } catch {
    return undefined;
  }
}
