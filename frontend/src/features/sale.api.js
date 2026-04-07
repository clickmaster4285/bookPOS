import api from '@/lib/api';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export const useCreateSale = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (saleData) => {
      const response = await api.post('/sales', saleData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['sales']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create sale');
    },
  });
};


export const useGetSalesHistory = (params = {}) => {
  return useQuery({
    queryKey: ['sales', 'history', JSON.stringify(params)],
    queryFn: async () => {
      const response = await api.get('/sales/history', { params });
      return response.data;
    },
  });
};

export const useGetSaleDetail = (saleId) => {
  return useQuery({
    queryKey: ['sale', saleId],
    queryFn: async () => {
      const response = await api.get(`/sales/${saleId}`);
      return response.data.data;
    },
    enabled: !!saleId,
  });
};

export const useCancelSale = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (saleId) => {
      const response = await api.put(`/sales/cancel/${saleId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['sales']);
      toast.success('Sale cancelled successfully');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to cancel sale');
    }
  });
};

export const useSearchSaleByBill = (billNumber) => {
  return useQuery({
    queryKey: ['sale', 'search', billNumber],
    queryFn: async () => {
      const response = await api.get(`/sales/history`, { params: { search: billNumber } });
      return response.data.data?.[0]; // Get the first match
    },
    enabled: !!billNumber && billNumber.length >= 3,
  });
};

export const exportSalesToCSV = async (params = {}) => {
  const response = await api.get('/sales', { params: { ...params, limit: 10000 } });
  const sales = response.data.data;

  const headers = ['Bill Number', 'Date', 'Customer', 'Items', 'Subtotal', 'Tax', 'Discount', 'Total', 'Payment', 'Status'];
  const rows = sales.map(s => [
    s.billNumber,
    new Date(s.createdAt).toLocaleString(),
    s.customerName || 'Walk-in',
    s.items.length,
    s.subtotal.toFixed(2),
    s.totalTax.toFixed(2),
    s.globalDiscountAmount?.toFixed(2) || '0.00',
    s.finalAmount.toFixed(2),
    s.paymentMethod,
    s.status
  ]);

  const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `sales-${new Date().toISOString().split('T')[0]}.csv`;
};

export const useGetDailyItemSummary = (date) => {
  return useQuery({
    queryKey: ['sales', 'daily-items', date],
    queryFn: async () => {
      const response = await api.get('/sales/reports/daily-items', { params: { date } });
      return response.data;
    },
  });
};
