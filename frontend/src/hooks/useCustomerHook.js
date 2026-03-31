// frontend/hooks/useCustomerHook.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { useAuth } from './useAuth';
import {
  useCreateCustomer,
  useUpdateCustomer,
  useDeleteCustomer,
} from '@/features/customer.api';
import { parseError } from '@/utils/errorHandler';

export const useCustomerHook = (initialCustomerData = null) => {
  const { user } = useAuth();
  const isEditMode = !!initialCustomerData?._id;

  const createCustomerMutation = useCreateCustomer();
  const updateCustomerMutation = useUpdateCustomer();
  const deleteCustomerMutation = useDeleteCustomer();

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phonePrimary: '',
    phoneAlternate: '',
    email: '',
    streetAddress: '',
    city: '',
    state: '',
    zip: '',
    customerGroup: 'Regular',
    loyaltyProgram: 'Standard',
    communicationEmail: true,
    communicationSms: false,
    communicationPush: false,
    preferences: '',
    isActive: true,
  });

  useEffect(() => {
    if (initialCustomerData) {
      setFormData({
        firstName: initialCustomerData.firstName || '',
        lastName: initialCustomerData.lastName || '',
        phonePrimary: initialCustomerData.phonePrimary || '',
        phoneAlternate: initialCustomerData.phoneAlternate || '',
        email: initialCustomerData.email || '',
        streetAddress: initialCustomerData.streetAddress || '',
        city: initialCustomerData.city || '',
        state: initialCustomerData.state || '',
        zip: initialCustomerData.zip || '',
        customerGroup: initialCustomerData.customerGroup || 'Regular',
        loyaltyProgram: initialCustomerData.loyaltyProgram || 'Standard',
        communicationEmail: initialCustomerData.communicationEmail ?? true,
        communicationSms: initialCustomerData.communicationSms ?? false,
        communicationPush: initialCustomerData.communicationPush ?? false,
        preferences: initialCustomerData.preferences || '',
        isActive: initialCustomerData.isActive ?? true,
      });
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        phonePrimary: '',
        phoneAlternate: '',
        email: '',
        streetAddress: '',
        city: '',
        state: '',
        zip: '',
        customerGroup: 'Regular',
        loyaltyProgram: 'Standard',
        communicationEmail: true,
        communicationSms: false,
        communicationPush: false,
        preferences: '',
        isActive: true,
      });
    }
  }, [initialCustomerData]);

  const updateFormField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = useCallback(async (onSuccessCallback) => {
    if (!user) {
      toast.error('Authentication Error', {
        description: `You must be logged in to ${isEditMode ? 'update' : 'create'} customers.`,
      });
      return;
    }

    const toastId = toast.loading(isEditMode ? 'Saving customer...' : 'Creating customer...');

    try {
      let response;
      if (isEditMode) {
        response = await updateCustomerMutation.mutateAsync({ id: initialCustomerData._id, customerData: formData });
        toast.success('Customer updated successfully.', { id: toastId });
      } else {
        response = await createCustomerMutation.mutateAsync(formData);
        toast.success('Customer created successfully.', { id: toastId });
      }

      const savedCustomer = response.data.data || response.data;
      if (onSuccessCallback) onSuccessCallback(savedCustomer);
      return savedCustomer;
    } catch (err) {
      // Conflict: Customer with phone/email already exists
      if (err.response?.status === 409 && !isEditMode) {
        toast.dismiss(toastId);
        const existingData = err.response.data.data;
        if (onSuccessCallback) onSuccessCallback(existingData);
        return { 
          conflict: true, 
          message: err.response.data.message, 
          existingCustomer: existingData 
        };
      }

      // Parse and display verbose error from backend
      const parsedError = parseError(err);
      toast.dismiss(toastId);
      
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
      
      throw err;
    }
  }, [isEditMode, formData, initialCustomerData, createCustomerMutation, updateCustomerMutation, user]);

  return {
    formData,
    setFormData,
    updateFormField,
    handleSave,
    createCustomerMutation,
    updateCustomerMutation,
    deleteCustomerMutation,
    isEditMode,
  };
};
