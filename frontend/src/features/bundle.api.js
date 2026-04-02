import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

const bundleAPI = {
  getAllBundles: (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
    );
    const queryString = new URLSearchParams(cleanParams).toString();
    return api.get(`/bundles${queryString ? `?${queryString}` : ''}`);
  },
  getBundleById: (id) => api.get(`/bundles/${id}`),
  createBundle: (bundleData) => api.post('/bundles', bundleData),
  updateBundle: ({ id, bundleData }) => api.put(`/bundles/${id}`, bundleData),
  deleteBundle: (id) => api.delete(`/bundles/${id}`),
};

const bundleKeys = {
  all: ['bundles'],
  lists: () => [...bundleKeys.all, 'list'],
  details: () => [...bundleKeys.all, 'detail'],
  detail: (id) => [...bundleKeys.details(), id],
};

export const useGetAllBundles = (params = {}, options = {}) => {
  return useQuery({
    queryKey: [...bundleKeys.lists(), params],
    queryFn: async () => {
      const response = await bundleAPI.getAllBundles(params);
      return response.data;
    },
    staleTime: 60 * 1000,
    ...options,
  });
};

export const useGetBundleById = (id, options = {}) => {
  return useQuery({
    queryKey: bundleKeys.detail(id),
    queryFn: async () => {
      const response = await bundleAPI.getBundleById(id);
      return response.data;
    },
    staleTime: 60 * 1000,
    enabled: !!id,
    ...options,
  });
};

export const useCreateBundle = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bundleAPI.createBundle,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bundleKeys.lists() });
    },
  });
};

export const useUpdateBundle = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: bundleAPI.updateBundle,
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: bundleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bundleKeys.detail(variables.id) });
    },
  });
};

export const useDeleteBundle = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => bundleAPI.deleteBundle(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: bundleKeys.lists() });
      queryClient.invalidateQueries({ queryKey: bundleKeys.detail(id) });
    },
  });
};
