export type PaymentGatewayContext = {
  orderId: string;
  customerId: string;
  amount: number;
  currency: string;
  reference: string;
  customerEmail: string;
  customerPhone: string | null;
  customerName: string;
};

export type PaymentGatewayResult = {
  provider: string;
  status:
    | 'pending'
    | 'awaiting_customer_action'
    | 'awaiting_manual_confirmation'
    | 'paid'
    | 'failed'
    | 'cancelled';
  providerReference?: string;
  checkoutUrl?: string;
  instructions?: string;
  expiresAt?: Date;
  metadata?: Record<string, string | number | boolean | null>;
};

export interface PaymentGateway {
  readonly code: string;
  readonly label: string;
  isEnabled(): boolean;
  initiate(context: PaymentGatewayContext): Promise<PaymentGatewayResult>;
}
