// frontend/hooks/useCategoryHook.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import {
  useCreateCategory,
  useUpdateCategory,
  useDeleteCategory,
} from '@/features/category.api';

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
      toast.error('Operation Failed', {
        id: toastId,
        description: err.response?.data?.message || err.message || 'An unexpected error occurred.',
      });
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