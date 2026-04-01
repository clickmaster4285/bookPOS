import { useMemo } from 'react';
import { useGetSettings } from '@/features/settings.api';
import { getImageUrl } from '@/lib/utils';

export const useSettings = () => {
  const { data: settingsData, isLoading, isError, refetch } = useGetSettings();
  const settings = settingsData?.data;

  const logoUrl = useMemo(() => {
    return getImageUrl(settings?.logo);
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
