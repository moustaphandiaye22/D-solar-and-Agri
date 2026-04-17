export class PhoneNumber {
  constructor(public readonly value: string | null) {
    if (value !== null && !/^[+]?[\d\s\-()]+$/.test(value)) {
      throw new Error(`Invalid phone number: ${value}`);
    }
  }

  equals(other: PhoneNumber): boolean {
    return this.value === other.value;
  }
}
