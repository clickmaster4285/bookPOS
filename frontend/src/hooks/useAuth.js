import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '@/features/auth.api';
import { setAuthErrorRedirector } from '@/lib/api';
import { useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { parseError } from '@/utils/errorHandler';

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem('token');

  // Query to get current user data - acts as our global state
  const {
    data: user,
    isLoading,
    refetch
  } = useQuery({
    queryKey: ['me'],
    queryFn: async () => {
      const response = await authAPI.getMe();
      return response.data;
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
    enabled: !!token, // Only run if token exists
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (response) => {
      const { token: newToken, user: newUser } = response.data;
      localStorage.setItem('token', newToken);
      queryClient.setQueryData(['me'], newUser);
      toast.success('Successfully logged in');

      navigate('/dashboard');
    },
    onError: (error) => {
      // Parse and display verbose error from backend
      const parsedError = parseError(error);
      
      if (parsedError.fieldErrors.length > 0) {
        const errorList = parsedError.fieldErrors
          .map(e => `• ${e.fieldFormatted}: ${e.message}`)
          .join('\n');
        
        toast.error(parsedError.title, {
          description: parsedError.description,
          duration: 5000,
        });
        
        toast.error('Field Errors', {
          description: errorList,
          duration: 7000,
        });
      } else {
        toast.error(parsedError.title, {
          description: parsedError.description,
          duration: 4000,
        });
      }
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: authAPI.logout,
    onSettled: () => {
      localStorage.removeItem('token');
      queryClient.clear();
      navigate('/login', { replace: true });
      toast.info('Logged out');
    },
  });

  const logout = useCallback(() => {
    logoutMutation.mutate();
  }, [logoutMutation]);

  // Set up global 401/403 handler inside the hook
  useEffect(() => {
    setAuthErrorRedirector((status) => {
      if (status === 401) {
        localStorage.removeItem('token');
        queryClient.clear();
        navigate('/login', {
          replace: true,
          state: { from: location, message: 'Session expired. Please login again.' }
        });
      }
    });
  }, [navigate, location, queryClient]);

  return {
    user: user || null,
    isAuthenticated: !!user,
    isLoading,
    isLoginLoading: loginMutation.isPending,
    login: loginMutation.mutate,
    logout,
    refetchMe: refetch,
  };
};

export default useAuth;
