import { useMemo } from 'react';
import { useGetSettings } from '@/features/settings.api';

export const useSettings = () => {
  const { data: settings, isLoading, isError, refetch } = useGetSettings();

  const logoUrl = useMemo(() => {
    if (!settings?.logo) return null;
    const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000/api';
    // Remove /api if it exists at the end to get the base URL for static files
    const baseUrl = backendUrl.replace(/\/api\/?$/, '');
    return `${baseUrl}/${settings.logo}`;
  }, [settings?.logo]);

  const companyInfo = useMemo(() => ({
    name: settings?.companyName || 'Supermarket POS',
    address: settings?.companyAddress || '',
    phone: settings?.companyPhone || '',
    email: settings?.companyEmail || '',
    website: settings?.companyWebsite || ''
  }), [settings?.companyName, settings?.companyAddress, settings?.companyPhone, settings?.companyEmail, settings?.companyWebsite]);
  
  const currency = useMemo(() => ({
    code: settings?.currency || 'USD',
    symbol: settings?.currencySymbol || '$'
  }), [settings?.currency, settings?.currencySymbol]);

  const tax = useMemo(() => ({
    percentage: settings?.taxPercentage || 0,
    name: settings?.taxName || 'VAT',
    number: settings?.taxNumber || ''
  }), [settings?.taxPercentage, settings?.taxName, settings?.taxNumber]);

  const receipt = useMemo(() => ({
    footerMessage: settings?.receiptFooterMessage || 'Thank you for shopping with us!',
    terms: settings?.receiptTerms || 'Goods once sold are not returnable without a valid receipt.'
  }), [settings?.receiptFooterMessage, settings?.receiptTerms]);

  const formatCurrency = useMemo(() => (amount) => {
    const value = parseFloat(amount) || 0;
    return `${currency.symbol}${value.toFixed(2)}`;
  }, [currency.symbol]);

  return {
    settings,
    companyInfo,
    logoUrl,
    currency,
    tax,
    receipt,
    formatCurrency,
    isLoading,
    isError,
    refetch
  };
};
