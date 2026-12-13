import { BUSINESS_CONFIG } from '../data/businessConfig';
import { Order } from '../types/order';
import { translate } from '../context/LanguageContext';

export const formatCurrency = (amount: number): string =>
  new Intl.NumberFormat('en-EG', {
    style: 'currency',
    currency: BUSINESS_CONFIG.currencyCode,
    maximumFractionDigits: 2,
  }).format(amount);

export const generateWhatsAppMessage = (order: Order): string => {
  const lines = [
    '☕ *BREW & BITE ORDER* 🥐',
    `*${translate('Order Ref')}:* #${order.id}`,
    `*${translate('Date')}:* ${new Date(order.createdAt).toLocaleString(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-EG', { dateStyle: 'medium', timeStyle: 'short' })}`,
    '',
    `*${translate('FULFILLMENT')}*`,
  ];

  if (order.pickup.type === 'table') {
    lines.push(`${translate('Table Pickup — Table #')}${order.pickup.tableNumber || '—'}`);
  } else {
    lines.push(translate('Instant Delivery'));
    if (order.pickup.address) lines.push(`${translate('Address')}: ${order.pickup.address}`);
  }

  if (order.customer.name || order.customer.phone) {
    lines.push('', `*${translate('CUSTOMER CONTACT')}*`);
    if (order.customer.name) lines.push(`${translate('Name')}: ${order.customer.name}`);
    if (order.customer.phone) lines.push(`${translate('Phone')}: ${order.customer.phone}`);
  }

  lines.push('', `*${translate('ORDER ITEMS')}*`);
  order.items.forEach((item, index) => {
    const options: string[] = [];
    if (item.selectedOptions.size) options.push(translate(item.selectedOptions.size.name));
    if (item.selectedOptions.milk) options.push(translate(item.selectedOptions.milk.name));
    if (item.selectedOptions.sugar) options.push(translate(item.selectedOptions.sugar.name));
    item.selectedOptions.extras?.forEach(extra => options.push(`+${translate(extra.name)}`));

    const optionsText = options.length > 0 ? ` _(${options.join(', ')})_` : '';
    lines.push(`${index + 1}. *${item.quantity}× ${translate(item.product.name)}*${optionsText} — ${formatCurrency(item.totalPrice)}`);
  });

  if (order.customer.notes) lines.push('', `*${translate('Order note')}:* ${order.customer.notes}`);

  lines.push(
    '',
    '-----------------------------',
    `${translate('Subtotal')}: ${formatCurrency(order.subtotal)}`,
    `*${translate('Total')}: ${formatCurrency(order.totalAmount)}*`,
    translate('Any tax or delivery fee will be confirmed by the shop.'),
    '-----------------------------',
    translate('This order is only received when the customer sends this message.'),
  );

  return lines.join('\n');
};

export const getWhatsAppNumber = (phone?: string): string | null => {
  const normalized = (phone || '').trim();
  if (!normalized || !/^[+()\d\s.-]+$/.test(normalized)) return null;
  let digits = normalized.replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  // Egypt local mobile numbers (01...) need the country code for wa.me.
  if (digits.startsWith('0')) digits = `20${digits.slice(1)}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
};

export const getWhatsAppUrl = (order: Order): string | null => {
  const cafeNumber = getWhatsAppNumber(import.meta.env.VITE_WHATSAPP_NUMBER);
  if (!cafeNumber) return null;

  return `https://wa.me/${cafeNumber}?text=${encodeURIComponent(generateWhatsAppMessage(order))}`;
};
