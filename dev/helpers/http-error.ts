/** HTTP ステータスコードとクライアント向けのエラーメッセージを保持する */
export class HttpError extends Error {
  /** クライアントへ返す HTTP ステータスコード */
  public readonly status: number;
  
  /** HTTP ステータスとエラーメッセージを指定する */
  public constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
