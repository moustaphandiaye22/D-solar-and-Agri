type ApiRecord = Record<string, unknown>;

export const asApiRecord = (value: unknown): ApiRecord =>
  typeof value === 'object' && value !== null ? (value as ApiRecord) : {};

export const extractApiErrorMessage = (
  error: unknown,
  fallback: string,
): string => {
  const errorRecord = asApiRecord(error);
  const response = asApiRecord(errorRecord.response);
  const data = asApiRecord(response.data);
  const nestedError = asApiRecord(data.error);
  const message = data.message;
  const nestedMessage = nestedError.message;

  if (Array.isArray(message)) {
    return message.map((item) => String(item)).join(' · ');
  }

  if (typeof message === 'string' && message.trim()) {
    return message;
  }

  if (Array.isArray(nestedMessage)) {
    return nestedMessage.map((item) => String(item)).join(' · ');
  }

  if (typeof nestedMessage === 'string' && nestedMessage.trim()) {
    return nestedMessage;
  }

  const status = response.status;
  if (status === 401) {
    return fallback;
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return fallback;
};
