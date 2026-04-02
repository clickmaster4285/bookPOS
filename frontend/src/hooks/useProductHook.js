// frontend/src/hooks/useProductHook.js
import { useState, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { parseError } from '@/utils/errorHandler';
import {
  useCreateProduct,
  useUpdateProduct,
  useGetProductById,
} from '@/features/product.api';

export const useProductHook = (productId = null) => {
  const isEditMode = !!productId;

  const { data: initialProductData, isLoading: isProductLoading } = useGetProductById(productId);
  const createProductMutation = useCreateProduct();
  const updateProductMutation = useUpdateProduct();

  const [formData, setFormData] = useState({
    productName: '',
    description: '',
    category: '',
    brand: '',
    unit: 'PIECE',
    storageRequirement: 'AMBIENT',
    taxRate: 0,
    isActive: true,
    variants: [
      {
        sku: '',
        attributes: [], // Array of { key, value }
        stock: 0,
        buyingPrice: 0,
        sellingPrice: 0,
        images: [], // Mixed File objects and URLs
        supplier: '',
        barcode: '',
        qrCode: '',
        minStockLevel: 0,
        maxStockLevel: 0,
        stockChangeAmount: 0,
        stockChangeType: '',
        stockChangeReason: '',
        stockChangeDate: new Date().toISOString().split('T')[0],
      }
    ]
  });

  // Sync with initial data when editing
  useEffect(() => {
    if (initialProductData) {
      setFormData({
        productName: initialProductData.productName || '',
        description: initialProductData.description || '',
        category: initialProductData.category?._id || initialProductData.category || '',
        brand: initialProductData.brand?._id || initialProductData.brand || '',
        unit: initialProductData.unit || 'PIECE',
        storageRequirement: initialProductData.storageRequirement || 'AMBIENT',
        taxRate: initialProductData.taxRate || 0,
        isActive: initialProductData.isActive ?? true,
        variants: initialProductData.variants?.map(v => ({
          _id: v._id,
          sku: v.sku || '',
          attributes: v.attributes || [],
          stock: v.stock || 0,
          buyingPrice: v.priceHistory?.[v.priceHistory.length - 1]?.buyingPrice || 0,
          sellingPrice: v.priceHistory?.[v.priceHistory.length - 1]?.sellingPrice || 0,
          images: v.images || [],
          supplier: v.supplier?._id || v.supplier || '',
          barcode: v.barcode || '',
          qrCode: v.qrCode || '',
          minStockLevel: v.minStockLevel || 0,
          maxStockLevel: v.maxStockLevel || 0,
          stockChangeAmount: 0,
          stockChangeType: '',
          stockChangeReason: '',
          stockChangeDate: new Date().toISOString().split('T')[0],
        })) || []
      });
    }
  }, [initialProductData]);

  const updateFormField = useCallback((field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const updateVariantField = useCallback((index, field, value) => {
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      newVariants[index] = { ...newVariants[index], [field]: value };
      return { ...prev, variants: newVariants };
    });
  }, []);

  const addVariantAttribute = useCallback((variantIndex) => {
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      const attributes = [...(newVariants[variantIndex].attributes || [])];
      attributes.push({ key: '', value: '' });
      newVariants[variantIndex] = { ...newVariants[variantIndex], attributes };
      return { ...prev, variants: newVariants };
    });
  }, []);

  const removeVariantAttribute = useCallback((variantIndex, attributeIndex) => {
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      const attributes = [...(newVariants[variantIndex].attributes || [])];
      attributes.splice(attributeIndex, 1);
      newVariants[variantIndex] = { ...newVariants[variantIndex], attributes };
      return { ...prev, variants: newVariants };
    });
  }, []);

  const updateVariantAttribute = useCallback((variantIndex, attributeIndex, field, value) => {
    setFormData((prev) => {
      const newVariants = [...prev.variants];
      const attributes = [...(newVariants[variantIndex].attributes || [])];
      attributes[attributeIndex] = { ...attributes[attributeIndex], [field]: value };
      newVariants[variantIndex] = { ...newVariants[variantIndex], attributes };
      return { ...prev, variants: newVariants };
    });
  }, []);

  const addVariant = useCallback(() => {
    setFormData((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        {
          sku: '',
          attributes: [],
          stock: 0,
          buyingPrice: 0,
          sellingPrice: 0,
          images: [],
          supplier: '',
          barcode: '',
          qrCode: '',
          minStockLevel: 0,
          maxStockLevel: 0,
          stockChangeAmount: 0,
          stockChangeType: '',
          stockChangeReason: '',
          stockChangeDate: new Date().toISOString().split('T')[0],
        }
      ]
    }));
  }, []);

  const removeVariant = useCallback((index) => {
    setFormData((prev) => {
      const newVariants = prev.variants.filter((_, i) => i !== index);
      // Ensure at least one variant exists
      if (newVariants.length === 0) {
        return {
          ...prev,
          variants: [{
            sku: '',
            attributes: [],
            stock: 0,
            buyingPrice: 0,
            sellingPrice: 0,
            images: [],
            supplier: '',
            barcode: '',
            qrCode: '',
            minStockLevel: 0,
            maxStockLevel: 0,
            stockChangeAmount: 0,
            stockChangeType: '',
            stockChangeReason: '',
            stockChangeDate: new Date().toISOString().split('T')[0],
          }]
        };
      }
      return { ...prev, variants: newVariants };
    });
  }, []);

  const handleSave = useCallback(async (onSuccessCallback) => {
    const toastId = toast.loading(isEditMode ? 'Updating product...' : 'Creating product...');

    try {
      if (isEditMode) {
        await updateProductMutation.mutateAsync({ id: productId, ...formData });
        toast.success('Product updated successfully.', { id: toastId });
      } else {
        await createProductMutation.mutateAsync(formData);
        toast.success('Product created successfully.', { id: toastId });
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
  }, [isEditMode, formData, productId, createProductMutation, updateProductMutation]);

  return {
    formData,
    setFormData,
    updateFormField,
    updateVariantField,
    addVariantAttribute,
    removeVariantAttribute,
    updateVariantAttribute,
    addVariant,
    removeVariant,
    handleSave,
    isEditMode,
    isProductLoading,
    createProductMutation,
    updateProductMutation,
  };
};