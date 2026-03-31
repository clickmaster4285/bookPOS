// frontend/hooks/useSupplierHook.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  useCreateSupplier,
  useUpdateSupplier,
  useDeleteSupplier,
} from '@/features/supplier.api';
import { parseError } from '@/utils/errorHandler';

export const useSupplierHook = (initialSupplierData = null) => {
  const isEditMode = !!initialSupplierData?._id;

  const createSupplierMutation = useCreateSupplier();
  const updateSupplierMutation = useUpdateSupplier();
  const deleteSupplierMutation = useDeleteSupplier();

  const [formData, setFormData] = useState({
    name: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
    },
    tax_id: '',
    registration_number: '',
    bank_details: {
      bank_name: '',
      account_number: '',
      account_holder_name: '',
      iban: '',
    },
    payment_terms: 'CASH',
    status: 'ACTIVE',
  });

  useEffect(() => {
    if (initialSupplierData) {
      setFormData({
        name: initialSupplierData.name || '',
        contactPerson: initialSupplierData.contactPerson || '',
        email: initialSupplierData.email || '',
        phone: initialSupplierData.phone || '',
        address: {
          street: initialSupplierData.address?.street || '',
          city: initialSupplierData.address?.city || '',
          state: initialSupplierData.address?.state || '',
          zipCode: initialSupplierData.address?.zipCode || '',
          country: initialSupplierData.address?.country || '',
        },
        tax_id: initialSupplierData.tax_id || '',
        registration_number: initialSupplierData.registration_number || '',
        bank_details: {
          bank_name: initialSupplierData.bank_details?.bank_name || '',
          account_number: initialSupplierData.bank_details?.account_number || '',
          account_holder_name: initialSupplierData.bank_details?.account_holder_name || '',
          iban: initialSupplierData.bank_details?.iban || '',
        },
        payment_terms: initialSupplierData.payment_terms || 'CASH',
        status: initialSupplierData.status || 'ACTIVE',
      });
    } else {
      setFormData({
        name: '',
        contactPerson: '',
        email: '',
        phone: '',
        address: {
          street: '',
          city: '',
          state: '',
          zipCode: '',
          country: '',
        },
        tax_id: '',
        registration_number: '',
        bank_details: {
          bank_name: '',
          account_number: '',
          account_holder_name: '',
          iban: '',
        },
        payment_terms: 'CASH',
        status: 'ACTIVE',
      });
    }
  }, [initialSupplierData]);

  const updateFormField = useCallback((field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [field]: value }));
    }
  }, []);

  const handleSave = useCallback(async (onSuccessCallback) => {
    const toastId = toast.loading(isEditMode ? 'Saving supplier...' : 'Creating supplier...');

    try {
      // Clean up empty objects before submission
      const dataToSubmit = { ...formData };

      const isAddressEmpty = Object.values(dataToSubmit.address).every(v => !v);
      if (isAddressEmpty) delete dataToSubmit.address;

      const isBankEmpty = Object.values(dataToSubmit.bank_details).every(v => !v);
      if (isBankEmpty) delete dataToSubmit.bank_details;

      if (isEditMode) {
        await updateSupplierMutation.mutateAsync({
          id: initialSupplierData._id,
          supplierData: dataToSubmit
        });
        toast.success('Supplier updated successfully.', { id: toastId });
      } else {
        await createSupplierMutation.mutateAsync(dataToSubmit);
        toast.success('Supplier created successfully.', { id: toastId });
      }
      if (onSuccessCallback) onSuccessCallback();
    } catch (err) {
      toast.dismiss(toastId);
      
      // Parse and display verbose error from backend
      const parsedError = parseError(err);
      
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
  }, [isEditMode, formData, initialSupplierData, createSupplierMutation, updateSupplierMutation]);

  return {
    formData,
    setFormData,
    updateFormField,
    handleSave,
    createSupplierMutation,
    updateSupplierMutation,
    deleteSupplierMutation,
    isEditMode,
  };
};