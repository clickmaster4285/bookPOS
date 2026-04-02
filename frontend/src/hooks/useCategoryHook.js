// frontend/hooks/useCategoryHook.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '@/features/category.api';
import { parseError } from '@/utils/errorHandler';

export const useCategoryHook = (initialCategoryData = null) => {
  const isEditMode = !!initialCategoryData?._id;

  const createCategoryMutation = useCreateCategory();
  const updateCategoryMutation = useUpdateCategory();
  const deleteCategoryMutation = useDeleteCategory();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category_type: 'PHYSICAL',
    isActive: true,
  });

  useEffect(() => {
    if (initialCategoryData) {
      setFormData({
        name: initialCategoryData.name || '',
        description: initialCategoryData.description || '',
        category_type: initialCategoryData.category_type || 'PHYSICAL',
        isActive: initialCategoryData.isActive ?? true,
      });
    } else {
      setFormData({
        name: '',
        description: '',
        category_type: 'PHYSICAL',
        isActive: true,
      });
    }
  }, [initialCategoryData]);

  const updateFormField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = useCallback(async (onSuccessCallback) => {
    const toastId = toast.loading(isEditMode ? 'Saving category...' : 'Creating category...');

    try {
      if (isEditMode) {
        await updateCategoryMutation.mutateAsync({
          id: initialCategoryData._id,
          categoryData: formData
        });
        toast.success('Category updated successfully.', { id: toastId });
      } else {
        await createCategoryMutation.mutateAsync(formData);
        toast.success('Category created successfully.', { id: toastId });
      }
      if (onSuccessCallback) onSuccessCallback();
    } catch (err) {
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
  }, [isEditMode, formData, initialCategoryData, createCategoryMutation, updateCategoryMutation]);

  return {
    formData,
    setFormData,
    updateFormField,
    handleSave,
    createCategoryMutation,
    updateCategoryMutation,
    deleteCategoryMutation,
    isEditMode,
  };
};
