/** 開発用の書き込み API : 204 No Content の場合は `undefined` を返す */
export const requestJson = async (path: string, method: 'POST' | 'PUT' | 'DELETE', requestData?: unknown): Promise<unknown> => {
  const response = await fetch(path, {
    method : method,
    headers: requestData === undefined ? undefined : { 'Content-Type': 'application/json' },
    body   : requestData === undefined ? undefined : JSON.stringify(requestData)
  });
  if(response.status === 204) return undefined;
  
  const responseData: unknown = await response.json();
  if(!response.ok) {
    const message = typeof responseData === 'object' && responseData != null && 'error' in responseData && typeof responseData.error === 'string' ? responseData.error : `HTTP ${response.status}`;
    throw new Error(message);
  }
  
  return responseData;
};
