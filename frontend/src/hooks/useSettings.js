import { useMemo } from 'react';
import { useGetSettings } from '@/features/settings.api';
import { getImageUrl } from '@/lib/utils';

export const useSettings = () => {
  const { data: settingsData, isLoading, isError, refetch } = useGetSettings();
  const settings = settingsData?.data;

  // Memoize the entire settings object to prevent re-renders
  return useMemo(() => {
    const logoUrl = getImageUrl(settings?.logo);

    const companyInfo = {
      name: settings?.companyName || 'Supermarket POS',
      address: settings?.companyAddress || '',
      phone: settings?.companyPhone || '',
      email: settings?.companyEmail || '',
      website: settings?.companyWebsite || ''
    };

    const currency = {
      code: settings?.currency || 'USD',
      symbol: settings?.currencySymbol || '$'
    };

    const tax = {
      percentage: settings?.taxPercentage || 0,
      name: settings?.taxName || 'VAT',
      number: settings?.taxNumber || ''
    };

    const receipt = {
      footerMessage: settings?.receiptFooterMessage || 'Thank you for shopping with us!',
      terms: settings?.receiptTerms || 'Goods once sold are not returnable without a valid receipt.'
    };

    const formatCurrency = (amount) => {
      const value = parseFloat(amount) || 0;
      return `${currency.symbol}${value.toFixed(2)}`;
    };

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
  }, [
    settings?.logo,
    settings?.companyName,
    settings?.companyAddress,
    settings?.companyPhone,
    settings?.companyEmail,
    settings?.companyWebsite,
    settings?.currency,
    settings?.currencySymbol,
    settings?.taxPercentage,
    settings?.taxName,
    settings?.taxNumber,
    settings?.receiptFooterMessage,
    settings?.receiptTerms,
    settings,
    isLoading,
    isError,
    refetch
  ]);
};
