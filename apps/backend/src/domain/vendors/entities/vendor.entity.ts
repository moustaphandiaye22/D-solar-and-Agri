export type VendorProps = {
  id: string;
  storeName: string;
  description: string;
  city: string;
  isVerified: boolean;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
};

export class VendorEntity {
  readonly id: string;
  storeName: string;
  description: string;
  city: string;
  isVerified: boolean;
  readonly ownerId: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: VendorProps) {
    this.id = props.id;
    this.storeName = props.storeName;
    this.description = props.description;
    this.city = props.city;
    this.isVerified = props.isVerified;
    this.ownerId = props.ownerId;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(
    id: string,
    storeName: string,
    description: string,
    city: string,
    ownerId: string,
    isVerified: boolean = false,
  ): VendorEntity {
    return new VendorEntity({
      id,
      storeName,
      description,
      city,
      isVerified,
      ownerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  updateDetails(updates: {
    storeName?: string;
    description?: string;
    city?: string;
  }): void {
    if (updates.storeName) this.storeName = updates.storeName;
    if (updates.description) this.description = updates.description;
    if (updates.city) this.city = updates.city;
  }

  verify(): void {
    this.isVerified = true;
  }
}
