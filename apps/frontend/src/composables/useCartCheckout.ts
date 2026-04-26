import { ref } from 'vue';
import { createOrder } from '../services/orders';
import {
  fetchPaymentProviders,
  initiatePayment,
  type PaymentProviderDefinition,
} from '../services/payments';
import { useCartStore } from '../stores/cart';
import { useToastStore } from '../stores/toast';
import type {
  Order,
  PaymentInitiationResult,
  PaymentProviderCode,
} from '../types/models';
import { extractApiErrorMessage } from '../utils/api';
import { hasMinTrimmedLength, isValidPhoneNumber } from '../utils/validation';

type CardPaymentForm = {
  holderName: string;
  number: string;
  expiry: string;
  cvc: string;
  phone: string;
};

export type CheckoutPaymentOption = {
  code: PaymentProviderCode;
  label: string;
  image: string;
  disabled?: boolean;
  message?: string;
};

const PAYMENT_PROVIDER_ASSETS: Record<PaymentProviderCode, string> = {
  'bank-transfer': '/logos/logo.jpg',
  card: '/logos/logo.jpg',
  'orange-money': '/logos/orange.jpg',
  wave: '/logos/wave.jpg',
};

const DEFAULT_PAYMENT_OPTIONS: CheckoutPaymentOption[] = [
  {
    code: 'bank-transfer',
    label: 'Virement bancaire',
    image: PAYMENT_PROVIDER_ASSETS['bank-transfer'],
  },
  {
    code: 'card',
    label: 'Carte bancaire',
    image: PAYMENT_PROVIDER_ASSETS.card,
  },
  {
    code: 'orange-money',
    label: 'Orange Money',
    image: PAYMENT_PROVIDER_ASSETS['orange-money'],
  },
  {
    code: 'wave',
    label: 'Wave',
    image: PAYMENT_PROVIDER_ASSETS.wave,
  },
];

const isSupportedProvider = (
  provider: PaymentProviderDefinition,
): provider is PaymentProviderDefinition & { code: PaymentProviderCode } =>
  provider.code === 'bank-transfer' ||
  provider.code === 'card' ||
  provider.code === 'orange-money' ||
  provider.code === 'wave';

const normalizePaymentOptions = (
  providers: PaymentProviderDefinition[],
): CheckoutPaymentOption[] =>
  providers.reduce<CheckoutPaymentOption[]>((options, provider) => {
    if (!isSupportedProvider(provider)) {
      return options;
    }

    options.push({
      code: provider.code,
      label: provider.label,
      image: PAYMENT_PROVIDER_ASSETS[provider.code],
      disabled: provider.status === 'disabled',
      message: provider.message,
    });

    return options;
  }, []);

export const useCartCheckout = () => {
  const cart = useCartStore();
  const toast = useToastStore();

  const processing = ref(false);
  const checkoutError = ref('');
  const orderSuccess = ref(false);
  const lastOrder = ref<Order | null>(null);
  const paymentResult = ref<PaymentInitiationResult | null>(null);
  const shippingAddress = ref('');
  const cardForm = ref<CardPaymentForm>({
    holderName: '',
    number: '',
    expiry: '',
    cvc: '',
    phone: '',
  });
  const paymentOptions = ref<CheckoutPaymentOption[]>([...DEFAULT_PAYMENT_OPTIONS]);
  const selectedProvider = ref<PaymentProviderCode>(
    DEFAULT_PAYMENT_OPTIONS[0].code,
  );

  const syncSelectedProvider = () => {
    if (!paymentOptions.value.some((option) => option.code === selectedProvider.value)) {
      selectedProvider.value =
        paymentOptions.value[0]?.code ?? DEFAULT_PAYMENT_OPTIONS[0].code;
    }
  };

  const loadPaymentOptions = async () => {
    try {
      const providers = await fetchPaymentProviders();
      const normalizedProviders = normalizePaymentOptions(providers);

      if (normalizedProviders.length) {
        paymentOptions.value = normalizedProviders;
        syncSelectedProvider();
        return;
      }
    } catch {
      // Fallback to the local defaults so the checkout remains usable.
    }

    paymentOptions.value = [...DEFAULT_PAYMENT_OPTIONS];
    syncSelectedProvider();
  };

  const validateCheckout = () => {
    if (!cart.items.length) {
      return 'Votre panier est vide.';
    }

    if (!shippingAddress.value.trim()) {
      return 'Veuillez saisir votre adresse de livraison.';
    }

    if (!hasMinTrimmedLength(shippingAddress.value, 10)) {
      return 'Veuillez saisir une adresse de livraison plus précise.';
    }

    if (!selectedProvider.value) {
      return 'Veuillez sélectionner un mode de paiement.';
    }

    if (selectedProvider.value === 'card') {
      if (!hasMinTrimmedLength(cardForm.value.holderName, 5)) {
        return 'Veuillez saisir le nom complet figurant sur la carte.';
      }

      const normalizedNumber = cardForm.value.number.replace(/\s+/g, '');
      if (!/^\d{16}$/.test(normalizedNumber)) {
        return 'Le numéro de carte doit contenir 16 chiffres.';
      }

      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(cardForm.value.expiry)) {
        return "La date d'expiration doit être au format MM/AA.";
      }

      if (!/^\d{3,4}$/.test(cardForm.value.cvc)) {
        return 'Le code de sécurité doit contenir 3 ou 4 chiffres.';
      }

      if (!isValidPhoneNumber(cardForm.value.phone)) {
        return 'Veuillez saisir un numéro de téléphone valide pour confirmer le paiement.';
      }
    }

    if (paymentOptions.value.find((option) => option.code === selectedProvider.value)?.disabled) {
      return "Le mode de paiement sélectionné n'est pas encore activé. Veuillez choisir un autre mode.";
    }

    return '';
  };

  const checkout = async () => {
    const validationError = validateCheckout();
    if (validationError) {
      checkoutError.value = validationError;
      toast.error(validationError);
      return;
    }

    checkoutError.value = '';
    processing.value = true;

    try {
      const order = await createOrder({
        items: cart.items.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        paymentMethod: selectedProvider.value,
        shippingAddress: shippingAddress.value.trim(),
      });

      const payment = await initiatePayment({
        provider: selectedProvider.value,
        amount: Number(order.totalAmount),
        currency: 'XOF',
        items: cart.items.map((item) => ({
          name: item.name,
          quantity: item.quantity,
        })),
        orderId: order.id,
      });

      paymentResult.value = payment;
      lastOrder.value = order;
      cart.clear();

      if (payment.checkoutUrl) {
        toast.success('Redirection vers la plateforme de paiement...');
        window.location.assign(payment.checkoutUrl);
        return;
      }

      orderSuccess.value = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err: unknown) {
      checkoutError.value = extractApiErrorMessage(
        err,
        'Une erreur est survenue lors de la validation. Veuillez réessayer.',
      );
      toast.error(checkoutError.value);
    } finally {
      processing.value = false;
    }
  };

  return {
    checkout,
    cardForm,
    checkoutError,
    lastOrder,
    loadPaymentOptions,
    orderSuccess,
    paymentResult,
    paymentOptions,
    processing,
    selectedProvider,
    shippingAddress,
  };
};
