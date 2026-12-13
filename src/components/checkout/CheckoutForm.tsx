import { translate } from '../../context/LanguageContext';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { CustomerInfo } from './CustomerInfo';
import { PickupOptions } from './PickupOptions';
import { CheckoutSummary } from './CheckoutSummary';
import { CustomerInfo as CustomerInfoType, PickupDetails } from '../../types/order';

export const CheckoutForm: React.FC = () => {
  const { cartItems, subtotal, totalAmount, placeOrder } = useCart();
  const navigate = useNavigate();

  const [customerInfo, setCustomerInfo] = useState<CustomerInfoType>({
    name: '',
    phone: '',
    notes: '',
  });
  const [pickupDetails, setPickupDetails] = useState<PickupDetails>({
    type: 'table',
    tableNumber: '',
  });
  const [validationMessage, setValidationMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationMessage('');

    if (pickupDetails.type === 'table' && !pickupDetails.tableNumber?.trim()) {
      setValidationMessage('Enter your table number to continue.');
      return;
    }

    if (!customerInfo.phone?.trim()) {
      setValidationMessage('Add your WhatsApp phone number so the order can open in your chat.');
      return;
    }

    if (
      pickupDetails.type === 'delivery' &&
      (!customerInfo.name?.trim() || !customerInfo.phone?.trim() || !pickupDetails.address?.trim())
    ) {
      setValidationMessage('Add your name, phone number, and delivery address to continue.');
      return;
    }

    const customer: CustomerInfoType = {
      name: pickupDetails.type === 'delivery' ? customerInfo.name?.trim() : undefined,
      phone: customerInfo.phone?.trim(),
      notes: customerInfo.notes?.trim() || undefined,
    };

    setIsSubmitting(true);
    try {
      const order = await placeOrder(customer, pickupDetails);
      navigate('/confirmation', { state: { order } });
    } catch (error) {
      setValidationMessage(error instanceof Error ? error.message : 'Could not save your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-6">
        <CustomerInfo
          info={customerInfo}
          onChange={setCustomerInfo}
          fulfillmentType={pickupDetails.type}
        />
        <PickupOptions pickup={pickupDetails} onChange={setPickupDetails} />
        {validationMessage && (
          <p role="alert" className="rounded-xl border border-error/30 bg-surface px-4 py-3 text-sm font-medium text-error">
            {translate(validationMessage)}
          </p>
        )}
      </div>

      <div className="lg:col-span-5">
        <CheckoutSummary
          items={cartItems}
          subtotal={subtotal}
          totalAmount={totalAmount}
          isSubmitting={isSubmitting}
        />
      </div>
    </form>
  );
};
