import { AggregateRootBase } from "../../common/events";
import { ProductCreatedEvent } from "../events/product-created.event";
import { ProductApprovedEvent } from "../events/product-approved.event";
import { StockDepletedEvent } from "../events/stock-depleted.event";

export type ProductProps = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  wattage: number;
  stock: number;
  imageUrl?: string | null;
  pdfUrl?: string | null;
  specs: Record<string, unknown>[];
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export class ProductEntity extends AggregateRootBase {
  readonly id: string;
  name: string;
  description: string;
  readonly category: string;
  price: number;
  wattage: number;
  stock: number;
  imageUrl: string | null;
  pdfUrl: string | null;
  specs: Record<string, unknown>[];
  isApproved: boolean;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: ProductProps) {
    super();
    this.id = props.id;
    this.name = props.name;
    this.description = props.description;
    this.category = props.category;
    this.price = props.price;
    this.wattage = props.wattage;
    this.stock = props.stock;
    this.imageUrl = props.imageUrl ?? null;
    this.pdfUrl = props.pdfUrl ?? null;
    this.specs = props.specs;
    this.isApproved = props.isApproved;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(
    id: string,
    name: string,
    description: string,
    category: string,
    price: number,
    wattage: number,
    stock: number,
    imageUrl?: string,
    pdfUrl?: string,
    specs?: Record<string, unknown>[],
  ): ProductEntity {
    const product = new ProductEntity({
      id,
      name,
      description,
      category,
      price,
      wattage,
      stock,
      imageUrl: imageUrl ?? null,
      pdfUrl: pdfUrl ?? null,
      specs: specs ?? [],
      isApproved: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    product.raiseEvent(
      new ProductCreatedEvent(
        product.id,
        product.name,
        product.price,
      ),
    );

    return product;
  }

  approve(approvedBy?: string): void {
    if (this.isApproved) return;

    this.isApproved = true;
    this.raiseEvent(new ProductApprovedEvent(this.id, approvedBy));
  }

  updateStock(quantity: number): void {
    if (this.stock + quantity < 0) {
      throw new Error(`Insufficient stock for product ${this.name}`);
    }

    this.stock += quantity;

    if (this.stock === 0) {
      this.raiseEvent(new StockDepletedEvent(this.id, this.name, this.stock));
    }
  }

  decrementStock(quantity: number): void {
    this.updateStock(-quantity);
  }

  canBeOrdered(quantity: number): boolean {
    return this.isApproved && this.stock >= quantity;
  }

  updateDetails(updates: {
    name?: string;
    description?: string;
    category?: string;
    price?: number;
    wattage?: number;
    stock?: number;
    imageUrl?: string | null;
    pdfUrl?: string | null;
    specs?: Record<string, unknown>[];
  }): void {
    if (updates.name) this.name = updates.name;
    if (updates.description) this.description = updates.description;
    if (updates.category) (this as any).category = updates.category; // bypass readonly for internal update
    if (updates.price !== undefined) this.price = updates.price;
    if (updates.wattage !== undefined) this.wattage = updates.wattage;
    if (updates.stock !== undefined) this.stock = updates.stock;
    if (updates.imageUrl !== undefined) this.imageUrl = updates.imageUrl;
    if (updates.pdfUrl !== undefined) this.pdfUrl = updates.pdfUrl;
    if (updates.specs !== undefined) this.specs = updates.specs;
  }
}
