import { COMPANY } from '../constants/company';
import { getGmailComposeUrl } from './mail-links';

type QuoteProduct = {
  name: string;
  category?: string | null;
};

const quoteMessage = (productName: string) =>
  `Bonjour, je souhaite demander un devis pour le kit solaire "${productName}". Merci de me recontacter pour adapter le prix selon mon besoin, l'installation et le secteur.`;

const productMessage = (productName: string) =>
  `Bonjour, je suis intéressé(e) par le produit "${productName}". Pouvez-vous m’indiquer sa disponibilité et les modalités de commande ? Merci.`;

export const isKitProduct = (product: QuoteProduct) =>
  product.category?.toLowerCase() === 'kit';

export const getProductWhatsAppUrl = (
  productName: string,
  whatsapp: string = COMPANY.whatsapp,
) => {
  const phone = whatsapp.replace(/\D/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(productMessage(productName))}`;
};

export const getKitQuoteWhatsAppUrl = (productName: string, whatsapp: string = COMPANY.whatsapp) => {
  const phone = whatsapp.replace(/\D/g, '');
  return `https://wa.me/${phone}?text=${encodeURIComponent(quoteMessage(productName))}`;
};

export const getKitQuoteMailUrl = (productName: string, email: string = COMPANY.email) => {
  const subject = `Demande de devis - ${productName}`;
  return getGmailComposeUrl({
    to: email,
    subject,
    body: quoteMessage(productName),
  });
};
