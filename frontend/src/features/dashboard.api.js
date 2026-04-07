import api from '@/lib/api';
import { useQuery } from '@tanstack/react-query';

/**
 * Fetch dashboard stats from backend
 * @param {Object} params - Query parameters
 * @param {string} params.rangeType - 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year' | 'custom'
 * @param {string} params.startDate - Custom start date (YYYY-MM-DD)
 * @param {string} params.endDate - Custom end date (YYYY-MM-DD)
 */
export const fetchDashboardStats = async (params = {}) => {
  const response = await api.get('/dashboard/stats', { params });
  return response.data;
};

/**
 * Fetch quick stats for today (lightweight)
 */
export const fetchQuickStats = async () => {
  const response = await api.get('/dashboard/quick-stats');
  return response.data;
};

/**
 * Hook to get dashboard stats with date range filtering
 * @param {Object} params - Query parameters
 * @param {string} params.rangeType - 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year' | 'custom'
 * @param {string} params.startDate - Custom start date (YYYY-MM-DD)
 * @param {string} params.endDate - Custom end date (YYYY-MM-DD)
 */
export const useDashboardStats = (params = {}) => {
  return useQuery({
    queryKey: ['dashboard', 'stats', JSON.stringify(params)],
    queryFn: () => fetchDashboardStats(params),
    staleTime: 5 * 60 * 1000, // 5 minutes - data stays fresh for 5 min
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    refetchIntervalInBackground: false, // Only refetch when tab is visible
    refetchOnWindowFocus: true, // Refetch when user returns to tab
  });
};

/**
 * Hook to get quick stats for today
 */
export const useQuickStats = () => {
  return useQuery({
    queryKey: ['dashboard', 'quick-stats'],
    queryFn: fetchQuickStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchInterval: 5 * 60 * 1000, // Refetch every 5 minutes
    refetchIntervalInBackground: false, // Only refetch when tab is visible
  });
};

/**
 * Helper to get date range params for the hook
 * @param {string} rangeType - 'today' | 'yesterday' | 'week' | 'month' | 'quarter' | 'year' | 'custom'
 * @param {Date} startDate - Custom start date
 * @param {Date} endDate - Custom end date
 * @returns {Object} - Params object for useDashboardStats
 */
export const getDateRangeParams = (rangeType, startDate = null, endDate = null) => {
  const params = { rangeType };
  
  if (rangeType === 'custom' && startDate && endDate) {
    params.startDate = startDate.toISOString().split('T')[0];
    params.endDate = endDate.toISOString().split('T')[0];
  }
  
  return params;
};
