// frontend/hooks/useBrandHook.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  useCreateBrand,
  useUpdateBrand,
  useDeleteBrand,
} from '@/features/brand.api';
import { parseError } from '@/utils/errorHandler';

export const useBrandHook = (initialBrandData = null) => {
  const isEditMode = !!initialBrandData?._id;

  const createBrandMutation = useCreateBrand();
  const updateBrandMutation = useUpdateBrand();
  const deleteBrandMutation = useDeleteBrand();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    origin: '',
    website: '',
    status: 'ACTIVE',
  });

  // Map form data to API format (convert status to API format)
  const toAPIData = useCallback((data) => {
    return {
      ...data,
      status: data.status === true || data.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE',
    };
  }, []);

  // Map API data to form format (convert status to form format)
  const toFormData = useCallback((data) => {
    return {
      ...data,
      status: data.status === 'ACTIVE',
    };
  }, []);

  useEffect(() => {
    if (initialBrandData) {
      setFormData({
        name: initialBrandData.name || '',
        description: initialBrandData.description || '',
        origin: initialBrandData.origin || '',
        website: initialBrandData.website || '',
        status: initialBrandData.status === 'ACTIVE',
      });
    } else {
      setFormData({
        name: '',
        description: '',
        origin: '',
        website: '',
        status: true,
      });
    }
  }, [initialBrandData]);

  const updateFormField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = useCallback(async (onSuccessCallback) => {
    const toastId = toast.loading(isEditMode ? 'Saving brand...' : 'Creating brand...');
    const apiData = toAPIData(formData);

    try {
      if (isEditMode) {
        await updateBrandMutation.mutateAsync({ id: initialBrandData._id, brandData: apiData });
        toast.success('Brand updated successfully.', { id: toastId });
      } else {
        await createBrandMutation.mutateAsync(apiData);
        toast.success('Brand created successfully.', { id: toastId });
      }
      onSuccessCallback();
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
  }, [isEditMode, formData, initialBrandData, createBrandMutation, updateBrandMutation, toAPIData]);

  return {
    formData,
    updateFormField,
    handleSave,
    createBrandMutation,
    updateBrandMutation,
    deleteBrandMutation,
    isEditMode,
    toFormData,
  };
};