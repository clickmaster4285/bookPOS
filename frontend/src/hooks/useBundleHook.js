import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { parseError } from '@/utils/errorHandler';
import {
  useCreateBundle,
  useUpdateBundle,
  useGetBundleById,
} from '@/features/bundle.api';

export const useBundleHook = (bundleId = null) => {
  const isEditMode = !!bundleId;

  const { data: initialBundleData, isLoading: isBundleLoading } = useGetBundleById(bundleId);
  const createBundleMutation = useCreateBundle();
  const updateBundleMutation = useUpdateBundle();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
    items: [] // { product, variantId, quantity, name, variantName, price }
  });

  useEffect(() => {
    if (initialBundleData?.data) {
      const bundle = initialBundleData.data;
      setFormData({
        name: bundle.name || '',
        description: bundle.description || '',
        isActive: bundle.isActive ?? true,
        items: bundle.items?.map(item => {
            const product = item.product;
            const variant = product.variants?.find(v => v._id === item.variantId);
            const variantName = variant?.attributes?.map(a => a.value).join(' | ') || 'Standard';
            const price = variant?.priceHistory?.[variant.priceHistory.length - 1]?.sellingPrice || 0;
            
            return {
                product: product._id,
                variantId: item.variantId,
                quantity: item.quantity,
                name: product.productName,
                variantName: variantName,
                price: price
            };
        }) || []
      });
    }
  }, [initialBundleData]);

  const updateFormField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const addItem = useCallback((product, variantId, quantity = 1) => {
    const variant = product.variants?.find(v => (v._id || v.id) === variantId);
    const variantName = variant?.attributes?.map(a => a.value).join(' | ') || 'Standard';
    const price = variant?.priceHistory?.[variant.priceHistory.length - 1]?.sellingPrice || 0;

    setFormData((prev) => {
      const existingItemIndex = prev.items.findIndex(
        (item) => item.product === (product._id || product.id) && item.variantId === variantId
      );

      if (existingItemIndex > -1) {
        const newItems = [...prev.items];
        newItems[existingItemIndex].quantity += quantity;
        return { ...prev, items: newItems };
      }

      return {
        ...prev,
        items: [
          ...prev.items,
          {
            product: product._id || product.id,
            variantId,
            quantity,
            name: product.productName,
            variantName,
            price
          }
        ]
      };
    });
  }, []);

  const removeItem = useCallback((productId, variantId) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter(
        (item) => !(item.product === productId && item.variantId === variantId)
      )
    }));
  }, []);

  const updateItemQty = useCallback((productId, variantId, quantity) => {
    setFormData((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.product === productId && item.variantId === variantId
          ? { ...item, quantity: Math.max(1, quantity) }
          : item
      )
    }));
  }, []);

  const handleSave = useCallback(async (onSuccessCallback) => {
    if (!formData.name.trim()) {
        toast.error("Bundle name is required");
        return;
    }
    if (formData.items.length === 0) {
        toast.error("At least one item is required in the bundle");
        return;
    }

    const toastId = toast.loading(isEditMode ? 'Updating bundle...' : 'Creating bundle...');
    
    // Prepare data for API (only send required fields)
    const apiData = {
        name: formData.name,
        description: formData.description,
        isActive: formData.isActive,
        items: formData.items.map(item => ({
            product: item.product,
            variantId: item.variantId,
            quantity: item.quantity
        }))
    };

    try {
      if (isEditMode) {
        await updateBundleMutation.mutateAsync({ id: bundleId, bundleData: apiData });
        toast.success('Bundle updated successfully.', { id: toastId });
      } else {
        await createBundleMutation.mutateAsync(apiData);
        toast.success('Bundle created successfully.', { id: toastId });
      }
      if (onSuccessCallback) onSuccessCallback();
    } catch (err) {
      toast.dismiss(toastId);
      const parsedError = parseError(err);
      toast.error(parsedError.title, {
        description: parsedError.description,
        duration: 4000,
      });
      throw err;
    }
  }, [isEditMode, formData, bundleId, createBundleMutation, updateBundleMutation]);

  return {
    formData,
    updateFormField,
    addItem,
    removeItem,
    updateItemQty,
    handleSave,
    isEditMode,
    isBundleLoading,
    createBundleMutation,
    updateBundleMutation,
  };
};
