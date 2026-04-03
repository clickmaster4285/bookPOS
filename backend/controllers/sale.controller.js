const Sale = require('../models/sale.model');
const Product = require('../models/product.model');
const Counter = require('../models/counter.model');
const DiscountPromotion = require('../models/discount.model');
const mongoose = require('mongoose');
const { checkRequiredFields, formatJoiError } = require('../utils/errorFormatter');

// Required fields for creating a sale
const REQUIRED_FIELDS = ['items', 'paymentMethod'];

// Helper to generate bill number: SALE-YYYYMMDD-[BASE36_SERIAL]
const generateBillNumber = async () => {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

    // 1. Try to increment if date matches
    let counter = await Counter.findOneAndUpdate(
        { id: 'sale_bill', lastDate: dateStr },
        { $inc: { seq: 1 } },
        { new: true }
    );

    // 2. If no match (new day or first ever), reset/upsert
    if (!counter) {
        counter = await Counter.findOneAndUpdate(
            { id: 'sale_bill' },
            { $set: { seq: 1, lastDate: dateStr } },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }

    const serial = counter.seq.toString(36).toUpperCase().padStart(4, '0');
    return `SALE-${dateStr}-${serial}`;
};

// Create a new sale
exports.createSale = async (req, res) => {
    try {
        // Check required fields
        const missingFieldsError = checkRequiredFields(req.body, REQUIRED_FIELDS);
        if (missingFieldsError) {
            return res.status(400).json(missingFieldsError);
        }

        const {
            items,
            globalDiscountPercent = 0,
            paymentMethod,
            customer, // New: customer ID
            customerName,
            customerPhone,
            amountReceived = 0
        } = req.body;
        const cashierId = req.user._id;
        const maxAllowedDiscount = req.user.transactionLimits?.maxDiscountPercent || 0;

        if (!items || items.length === 0) {
            throw new Error('No items in the sale.');
        }

        // Validate Global Discount
        if (globalDiscountPercent > maxAllowedDiscount) {
            throw new Error(`You are not authorized to give more than ${maxAllowedDiscount}% global discount.`);
        }

        let totalSubtotal = 0;
        let totalTax = 0;
        const processedItems = [];

        // Fetch all active auto-apply discounts once to optimize
        const now = new Date();
        const activeAutoDiscounts = await DiscountPromotion.find({
            status: 'active',
            autoApply: true,
            startDate: { $lte: now },
            $or: [{ endDate: { $exists: false } }, { endDate: { $gt: now } }],
            $or: [{ isGlobal: true }]
        });

        // 1. Process Items & Deduct Stock
        for (const item of items) {
            const product = await Product.findById(item.product);
            if (!product) throw new Error(`Product ${item.product} not found.`);

            const variant = product.variants.id(item.variantId);
            if (!variant) throw new Error(`Variant ${item.variantId} not found for product ${product.productName}.`);

            // Check Stock
            if (variant.stock < item.quantity) {
                throw new Error(`Insufficient stock for ${product.productName}. Available: ${variant.stock}`);
            }

            // Get original price
            const originalUnitPrice = variant.priceHistory[variant.priceHistory.length - 1].sellingPrice;

            // Calculate Automatic Discount
            let autoDiscountPercent = 0;
            const applicablePromo = activeAutoDiscounts.find(promo =>
                promo.qualifyingProducts.includes(product._id) ||
                promo.qualifyingVariants.includes(item.variantId.toString()) ||
                promo.qualifyingCategories.includes(product.category) ||
                promo.qualifyingBrands.includes(product.brand)
            );

            if (applicablePromo && applicablePromo.amountType === 'Percentage') {
                autoDiscountPercent = applicablePromo.amountValue;
            }

            // Manual Item Discount
            const manualDiscountPercent = item.manualDiscountPercent || 0;
            if (manualDiscountPercent > maxAllowedDiscount) {
                throw new Error(`You are not authorized to give more than ${maxAllowedDiscount}% discount on ${product.productName}.`);
            }

            const totalItemDiscountPercent = autoDiscountPercent + manualDiscountPercent;
            const discountAmountPerUnit = (originalUnitPrice * totalItemDiscountPercent) / 100;
            const unitPriceAfterDiscount = originalUnitPrice - discountAmountPerUnit;

            const itemSubtotal = unitPriceAfterDiscount * item.quantity;
            const itemTaxAmount = (itemSubtotal * (product.taxRate || 0)) / 100;

            totalSubtotal += itemSubtotal;
            totalTax += itemTaxAmount;

            processedItems.push({
                product: item.product,
                variantId: item.variantId,
                sku: variant.sku,
                productName: product.productName,
                quantity: item.quantity,
                originalUnitPrice,
                discountPercent: totalItemDiscountPercent,
                discountAmount: discountAmountPerUnit * item.quantity,
                unitPrice: unitPriceAfterDiscount,
                taxRate: product.taxRate || 0,
                taxAmount: itemTaxAmount,
                subtotal: itemSubtotal
            });

            // Update Inventory
            variant.stock -= item.quantity;
            variant.stockHistory.push({
                change: -item.quantity,
                type: 'SALE',
                reason: `Sold via POS`,
                date: now,
                performedBy: cashierId
            });
            await product.save();
        }

        const totalAmount = totalSubtotal + totalTax;
        const globalDiscountAmount = (totalSubtotal * globalDiscountPercent) / 100;
        const finalAmount = totalAmount - globalDiscountAmount;

        // Calculate change amount for cash payments
        const changeAmount = paymentMethod === 'CASH' ? Math.max(0, amountReceived - finalAmount) : 0;

        const billNumber = await generateBillNumber();

        // 2. Create the Sale record
        const sale = new Sale({
            billNumber,
            items: processedItems,
            subtotal: totalSubtotal,
            totalTax,
            totalAmount,
            globalDiscountPercent,
            globalDiscountAmount,
            finalAmount,
            paymentMethod,
            cashier: cashierId,
            customer,
            customerName,
            customerPhone,
            amountReceived: paymentMethod === 'CASH' ? amountReceived : finalAmount,
            changeAmount
        });

        await sale.save();

        // 3. Update stock history reasons with the real bill number
        for (const item of processedItems) {
            const product = await Product.findById(item.product);
            const variant = product.variants.id(item.variantId);
            const historyEntry = variant.stockHistory[variant.stockHistory.length - 1];
            if (historyEntry && historyEntry.type === 'SALE') {
                historyEntry.reason = `Sale ${billNumber}`;
                await product.save();
            }
        }

        // Populate customer before returning
        const populatedSale = await Sale.findById(sale._id)
            .populate('customer', 'firstName lastName phonePrimary customerGroup email');

        res.status(201).json({ success: true, data: populatedSale });

    } catch (error) {
        res.status(400).json({ success: false, message: error.message });
    }
};


// Get sales history with advanced filtering and pagination
exports.getAllSales = async (req, res) => {
    try {
        const { search, startDate, endDate, customer, page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;

        let query = {};

        if (customer) {
            query.customer = customer;
        }

        // 2. Search Filter
        if (search) {
            query.$or = [
                { billNumber: { $regex: search, $options: 'i' } },
                { customerName: { $regex: search, $options: 'i' } },
                { customerPhone: { $regex: search, $options: 'i' } }
            ];
        }

        // 3. Date Range Filter
        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) {
                const start = new Date(startDate);
                start.setHours(0, 0, 0, 0);
                query.createdAt.$gte = start;
            }
            if (endDate) {
                const end = new Date(endDate);
                end.setHours(23, 59, 59, 999);
                query.createdAt.$lte = end;
            }
        } else {
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            const todayEnd = new Date();
            todayEnd.setHours(23, 59, 59, 999);
            query.createdAt = { $gte: todayStart, $lte: todayEnd };
        }

        // 4. Execution with Pagination and Stats
        const [sales, total, stats] = await Promise.all([
            Sale.find(query)
                .populate('cashier', 'firstName lastName')
                .populate('customer', 'firstName lastName phonePrimary customerGroup') // Added customer populate
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            Sale.countDocuments(query),
            // Aggregate Stats
            Sale.aggregate([
                { $match: query },
                {
                    $group: {
                        _id: null,
                        totalCollection: { $sum: "$finalAmount" },
                        totalSales: { $sum: 1 },
                        totalItems: { $sum: { $sum: "$items.quantity" } },
                        totalTax: { $sum: "$totalTax" },
                        totalDiscount: { $sum: { $add: ["$globalDiscountAmount", { $sum: "$items.discountAmount" }] } }
                    }
                }
            ])
        ]);

        res.status(200).json({
            success: true,
            data: sales,
            stats: stats[0] || { totalCollection: 0, totalSales: 0, totalItems: 0, totalTax: 0, totalDiscount: 0 },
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

// Get single sale detail
exports.getSaleDetail = async (req, res) => {
    try {
        const query = { _id: req.params.id };

        const sale = await Sale.findOne(query)
            .populate('cashier', 'firstName lastName')
            .populate('customer', 'firstName lastName phonePrimary customerGroup email') // Added customer populate
            .populate('items.product', 'productName category brand');

        if (!sale) return res.status(404).json({ success: false, message: 'Sale not found or access denied' });

        res.status(200).json({ success: true, data: sale });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Cancel a sale (void/refund)
exports.cancelSale = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);

        if (!sale) {
            return res.status(404).json({ success: false, message: 'Sale not found' });
        }

        if (sale.status === 'CANCELLED') {
            return res.status(400).json({ success: false, message: 'Sale is already cancelled' });
        }

        if (sale.status === 'REFUNDED') {
            return res.status(400).json({ success: false, message: 'Sale has already been refunded' });
        }

        // Restore stock for each item
        for (const item of sale.items) {
            const product = await Product.findById(item.product);
            if (!product) {
                console.error(`Product ${item.product} not found during sale cancellation`);
                continue;
            }
            const variant = product.variants.id(item.variantId);
            if (!variant) {
                console.error(`Variant ${item.variantId} not found on product ${product._id}`);
                continue;
            }
            variant.stock += item.quantity;
            await product.save();
        }

        // Update sale status
        sale.status = 'CANCELLED';
        sale.cancelledAt = new Date();
        sale.cancelledBy = req.user._id;
        await sale.save();

        // Return populated sale data for consistency
        const populatedSale = await Sale.findById(sale._id)
            .populate('cashier', 'firstName lastName')
            .populate('customer', 'firstName lastName phonePrimary customerGroup email')
            .populate('items.product', 'productName category brand');

        res.status(200).json({ success: true, data: populatedSale });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get end of day items sold summary
exports.getDailyItemSummary = async (req, res) => {
    try {
        const { date } = req.query;
        let queryDate = new Date();
        if (date) {
            queryDate = new Date(date);
        }

        const startOfDay = new Date(queryDate.setHours(0, 0, 0, 0));
        const endOfDay = new Date(queryDate.setHours(23, 59, 59, 999));

        const result = await Sale.aggregate([
            {
                $match: {
                    createdAt: { $gte: startOfDay, $lte: endOfDay },
                    status: 'COMPLETED'
                }
            },
            {
                $unwind: '$items'
            },
            {
                $group: {
                    _id: '$items.variantId',
                    productName: { $first: '$items.productName' },
                    productId: { $first: '$items.product' },
                    quantity: { $sum: '$items.quantity' },
                    revenue: { $sum: '$items.subtotal' }
                }
            },
            {
                $lookup: {
                    from: 'products',
                    localField: 'productId',
                    foreignField: '_id',
                    as: 'product'
                }
            },
            {
                $unwind: { path: '$product', preserveNullAndEmptyArrays: true }
            },
            {
                $addFields: {
                    variant: {
                        $arrayElemAt: [
                            {
                                $filter: {
                                    input: { $ifNull: ['$product.variants', []] },
                                    as: 'v',
                                    cond: { $eq: ['$$v._id', '$_id'] }
                                }
                            },
                            0
                        ]
                    }
                }
            },
            {
                $project: {
                    productName: 1,
                    productId: 1,
                    quantity: 1,
                    revenue: 1,
                    attributes: '$variant.attributes'
                }
            },
            {
                $sort: { revenue: -1 }
            }
        ]);

        res.status(200).json({ success: true, data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};