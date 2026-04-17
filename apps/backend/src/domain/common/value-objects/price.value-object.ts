export class Price {
  constructor(public readonly amount: number) {
    if (amount < 0) {
      throw new Error('Price cannot be negative');
    }
  }

  toNumber(): number {
    return this.amount;
  }

  equals(other: Price): boolean {
    return this.amount === other.amount;
  }

  isGreaterThan(other: Price): boolean {
    return this.amount > other.amount;
  }

  isLessThan(other: Price): boolean {
    return this.amount < other.amount;
  }
}
