/** `undefined`・`null`、または文字列化して前後の空白を除いた結果が空か判定する */
export const isEmpty = (value: unknown): boolean => value == null || String(value).trim() === '';
