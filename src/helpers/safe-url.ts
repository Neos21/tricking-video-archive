/** JSON に含まれる URL を検証し、HTTP(S) の外部リンクのみ返す */
export const safeUrl = (value: string | undefined): string | undefined => {
  if(value == null || value === '') return undefined;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : undefined;
  }
  catch {
    return undefined;
  }
};
