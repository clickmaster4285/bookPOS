const SaleReturn = require('../models/saleReturn.model');
const Sale = require('../models/sale.model');
const Product = require('../models/product.model');
const Counter = require('../models/counter.model');
const DiscountPromotion = require('../models/discount.model');
const { checkRequiredFields } = require('../utils/errorFormatter');

// Required fields for processing a return
const REQUIRED_FIELDS = ['saleId', 'returnedItems'];

// Helper to generate Return Number: RTN-YYYYMMDD-[BASE36]
const generateReturnNumber = async () => {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    // 1. Try to increment if date matches
    let counter = await Counter.findOneAndUpdate(
        { id: 'sale_return', lastDate: dateStr },
        { $inc: { seq: 1 } },
        { new: true }
    );

    // 2. If no match (new day or first ever), reset/upsert
    if (!counter) {
        counter = await Counter.findOneAndUpdate(
            { id: 'sale_return' },
            { $set: { seq: 1, lastDate: dateStr } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }

    const serial = counter.seq.toString(36).toUpperCase().padStart(4, '0');
    return `RTN-${dateStr}-${serial}`;
};

exports.processReturn = async (req, res) => {
    try {
        // Check required fields
        const missingFieldsError = checkRequiredFields(req.body, REQUIRED_FIELDS);
        if (missingFieldsError) {
            return res.status(400).json(missingFieldsError);
        }

        const { saleId, type, returnedItems, exchangedItems } = req.body;
        const userId = req.user._id;

        if (!returnedItems || returnedItems.length === 0) {
            throw new Error('No items selected for return');
        }

        // 1. Fetch Original Sale
        const originalSale = await Sale.findById(saleId);
        if (!originalSale) throw new Error('Original sale not found');

        // 2. Check for already returned items
        const existingReturns = await SaleReturn.find({ 
            originalSale: saleId, 
            status: 'COMPLETED' 
        }).populate('originalSale');
        
        // Build a map of already returned quantities
        const returnedQtyMap = {};
        existingReturns.forEach(ret => {
            ret.returnedItems.forEach(item => {
                const key = `${item.product.toString()}-${item.variantId.toString()}`;
                returnedQtyMap[key] = (returnedQtyMap[key] || 0) + item.quantity;
            });
        });

        // Validate that we're not returning more than available
        for (const item of returnedItems) {
            const productId = item.product?._id || item.product;
            const variantId = item.variantId?._id || item.variantId;
            const key = `${productId.toString()}-${variantId.toString()}`;
            
            // Find original item quantity
            const originalItem = originalSale.items.find(
                i => i.product.toString() === productId.toString() && i.variantId.toString() === variantId.toString()
            );

            if (!originalItem) {
                throw new Error(`Item ${item.productName || productId} was not part of the original sale`);
            }

            // Check if already returned
            const alreadyReturned = returnedQtyMap[key] || 0;
            const availableForReturn = originalItem.quantity - alreadyReturned;

            if (availableForReturn <= 0) {
                throw new Error(`Item ${originalItem.productName} has already been fully returned`);
            }

            if (item.quantity > availableForReturn) {
                throw new Error(`Cannot return ${item.quantity} of ${originalItem.productName}. Only ${availableForReturn} available for return (already returned ${alreadyReturned} of ${originalItem.quantity})`);
            }
        }

        const returnNumber = await generateReturnNumber();
        let totalRefundValue = 0;

        // 3. Process Returned Items (Credit Calculation)
        const cleanedReturnedItems = [];
        for (const item of returnedItems) {
            const productId = item.product?._id || item.product;
            const variantId = item.variantId?._id || item.variantId;

            const originalItem = originalSale.items.find(
                i => i.product.toString() === productId.toString() && i.variantId.toString() === variantId.toString()
            );

            // Calculate refund value (what customer paid for this item + tax)
            const itemRefundValue = (originalItem.unitPrice * item.quantity) +
                ((originalItem.unitPrice * item.quantity) * (originalItem.taxRate / 100));
            totalRefundValue += itemRefundValue;

            cleanedReturnedItems.push({
                product: productId,
                variantId,
                productName: originalItem.productName,
                sku: originalItem.sku,
                quantity: item.quantity,
                unitPrice: originalItem.unitPrice,
                reason: item.reason || 'Customer return',
                condition: item.condition || 'GOOD'
            });

            // Update stock based on return type
            const product = await Product.findById(productId);
            const variant = product.variants.id(variantId);

            if (type === 'REFUND') {
                variant.stock += item.quantity;
                variant.stockHistory.push({
                    change: item.quantity,
                    type: 'RETURN',
                    reason: `Return ${returnNumber}`,
                    date: new Date(),
                    performedBy: userId
                });
            } else if (type === 'EXCHANGE') {
                variant.stockHistory.push({
                    change: 0,
                    type: 'RETURN',
                    reason: `Exchange ${returnNumber}`,
                    date: new Date(),
                    performedBy: userId
                });
            }

            await product.save();
        }

        // 4. Process Exchange Items (Debit Calculation) - if any
        let totalExchangeValue = 0;
        const cleanedExchangedItems = [];

        if (type === 'EXCHANGE' && exchangedItems && exchangedItems.length > 0) {
            for (const item of exchangedItems) {
                const productId = item.product?._id || item.product;
                const variantId = item.variantId?._id || item.variantId;

                if (!productId || !variantId) throw new Error('Invalid product or variant ID in exchange list');

                const product = await Product.findById(productId);
                const variant = product.variants.id(variantId);

                if (!variant) throw new Error(`Variant ${variantId} not found`);

                // Get current price
                const currentPrice = variant.priceHistory[variant.priceHistory.length - 1].sellingPrice;
                const itemExchangeValue = (currentPrice * item.quantity) +
                    ((currentPrice * item.quantity) * (product.taxRate || 0) / 100);
                totalExchangeValue += itemExchangeValue;

                // Add ALL required fields for exchangedItemSchema
                cleanedExchangedItems.push({
                    product: productId,
                    variantId,
                    productName: product.productName,
                    sku: variant.sku,
                    quantity: item.quantity,
                    originalUnitPrice: currentPrice,
                    discountPercent: 0,
                    discountAmount: 0,
                    unitPrice: currentPrice,
                    taxRate: product.taxRate || 0,
                    taxAmount: ((currentPrice * item.quantity) * (product.taxRate || 0) / 100),
                    subtotal: itemExchangeValue
                });

                // Deduct stock for exchange items
                variant.stock -= item.quantity;
                variant.stockHistory.push({
                    change: -item.quantity,
                    type: 'EXCHANGE',
                    reason: `Exchange ${returnNumber}`,
                    date: new Date(),
                    performedBy: userId
                });

                await product.save();
            }
        }

        // 5. Calculate Final Adjustment
        const balanceAmount = totalRefundValue - totalExchangeValue;

        // 6. Create Return Record
        const returnRecord = new SaleReturn({
            returnNumber,
            originalSale: saleId,
            type,
            returnedItems: cleanedReturnedItems,
            exchangedItems: cleanedExchangedItems || [],
            totalRefundValue,
            totalExchangeValue,
            balanceAmount,
            performedBy: userId
        });

        await returnRecord.save();

        // 7. Update Original Sale Status
        if (type === 'REFUND') {
            originalSale.status = 'REFUNDED';
        } else if (type === 'EXCHANGE') {
            originalSale.status = 'EXCHANGED';
        }
        await originalSale.save();

        // Populate and return
        const populatedReturn = await SaleReturn.findById(returnRecord._id)
            .populate('originalSale', 'billNumber customerName')
            .populate('performedBy', 'firstName lastName');

        res.status(201).json({
            success: true,
            message: `${type.toLowerCase()} processed successfully`,
            data: populatedReturn
        });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};

// Get all returns
exports.getAllReturns = async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;
        const skip = (page - 1) * limit;

        let query = {};

        if (search) {
            query.$or = [
                { returnNumber: { $regex: search, $options: 'i' } },
                { originalSale: { $regex: search, $options: 'i' } }
            ];
        }

        const [returns, total] = await Promise.all([
            SaleReturn.find(query)
                .populate('originalSale', 'billNumber customerName')
                .populate('performedBy', 'firstName lastName')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            SaleReturn.countDocuments(query)
        ]);

        res.status(200).json({
            success: true,
            data: returns,
            pagination: {
                total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get return by ID
exports.getReturnById = async (req, res) => {
    try {
        const returnRecord = await SaleReturn.findById(req.params.id)
            .populate('originalSale', 'billNumber customerName customerPhone')
            .populate('performedBy', 'firstName lastName');

        if (!returnRecord) {
            return res.status(404).json({ success: false, message: 'Return not found' });
        }

        res.status(200).json({ success: true, data: returnRecord });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Cancel a return
exports.cancelReturn = async (req, res) => {
    try {
        const returnRecord = await SaleReturn.findById(req.params.id);

        if (!returnRecord) {
            return res.status(404).json({ success: false, message: 'Return not found' });
        }

        if (returnRecord.status === 'CANCELLED') {
            return res.status(400).json({ success: false, message: 'Return is already cancelled' });
        }

        // Reverse stock changes
        for (const item of returnRecord.returnedItems) {
            const product = await Product.findById(item.product);
            const variant = product.variants.id(item.variantId);

            if (returnRecord.type === 'REFUND') {
                variant.stock -= item.quantity;
            }

            await product.save();
        }

        returnRecord.status = 'CANCELLED';
        await returnRecord.save();

        res.status(200).json({ success: true, message: 'Return cancelled successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get sale history with returns
exports.getSaleHistory = async (req, res) => {
    try {
        const { saleId } = req.params;
        
        const sale = await Sale.findById(saleId)
            .populate('cashier', 'firstName lastName')
            .populate('customer', 'firstName lastName phonePrimary');
            
        if (!sale) {
            return res.status(404).json({ success: false, message: 'Sale not found' });
        }
        
        const returns = await SaleReturn.find({ originalSale: saleId })
            .populate('performedBy', 'firstName lastName')
            .sort({ createdAt: -1 });
        
        res.status(200).json({
            success: true,
            data: {
                sale,
                returns
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

module.exports = exports;
