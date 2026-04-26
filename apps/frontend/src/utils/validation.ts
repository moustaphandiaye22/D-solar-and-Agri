const SENEGAL_PHONE_REGEX =
  /^(?:\+221|221)?[\s.-]?(70|75|76|77|78)[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}$/;

export const hasMinTrimmedLength = (value: string, minLength: number): boolean =>
  value.trim().length >= minLength;

export const isValidEmail = (value: string): boolean =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

export const isValidPhoneNumber = (value: string): boolean =>
  SENEGAL_PHONE_REGEX.test(value.trim());
