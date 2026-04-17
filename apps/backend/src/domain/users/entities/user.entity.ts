import { AggregateRootBase } from '../../common/events';

export type UserProps = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  refreshTokenHash: string | null;
  role: string;
  country: string;
  phone: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class UserEntity extends AggregateRootBase {
  readonly id: string;
  firstName: string;
  lastName: string;
  readonly email: string;
  readonly passwordHash: string;
  refreshTokenHash: string | null;
  readonly role: string;
  country: string;
  phone: string | null;
  readonly isActive: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: UserProps) {
    super();
    this.id = props.id;
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this.email = props.email;
    this.passwordHash = props.passwordHash;
    this.refreshTokenHash = props.refreshTokenHash;
    this.role = props.role;
    this.country = props.country;
    this.phone = props.phone;
    this.isActive = props.isActive;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(
    id: string,
    firstName: string,
    lastName: string,
    email: string,
    passwordHash: string,
    role: string,
    country: string,
    phone?: string,
  ): UserEntity {
    return new UserEntity({
      id,
      firstName,
      lastName,
      email,
      passwordHash,
      refreshTokenHash: null,
      role,
      country,
      phone: phone ?? null,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  isAdmin(): boolean {
    return this.role === 'admin';
  }

  isVendor(): boolean {
    return this.role === 'vendor';
  }

  isClient(): boolean {
    return this.role === 'client';
  }

  updateProfile(updates: {
    firstName?: string;
    lastName?: string;
    country?: string;
    phone?: string | null;
  }): void {
    if (updates.firstName) this.firstName = updates.firstName;
    if (updates.lastName) this.lastName = updates.lastName;
    if (updates.country) this.country = updates.country;
    if (updates.phone !== undefined) this.phone = updates.phone;
  }

  getFullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }
}
