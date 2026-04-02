const Sale = require('../models/sale.model');
const Product = require('../models/product.model');
const Category = require('../models/category.model');
const Customer = require('../models/customer.model');

// Helper to parse date range from preset or custom dates
const getDateRange = (rangeType, customStart, customEnd) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    let startDate, endDate = now;
    
    if (customStart && customEnd) {
        startDate = new Date(customStart);
        endDate = new Date(customEnd);
        endDate.setHours(23, 59, 59, 999);
    } else {
        switch (rangeType) {
            case 'today':
                startDate = today;
                break;
            case 'yesterday':
                startDate = new Date(today);
                startDate.setDate(startDate.getDate() - 1);
                endDate = new Date(today);
                endDate.setMilliseconds(-1);
                break;
            case 'week':
                startDate = new Date(today);
                startDate.setDate(startDate.getDate() - 7);
                break;
            case 'month':
                startDate = new Date(today);
                startDate.setDate(startDate.getDate() - 30);
                break;
            case 'quarter':
                startDate = new Date(today);
                startDate.setDate(startDate.getDate() - 90);
                break;
            case 'year':
                startDate = new Date(today);
                startDate.setFullYear(startDate.getFullYear() - 1);
                break;
            default:
                startDate = today;
        }
    }
    
    return { startDate, endDate };
};

// Get comprehensive dashboard stats
exports.getDashboardStats = async (req, res) => {
    try {
        const { rangeType = 'today', startDate: customStart, endDate: customEnd } = req.query;
        const { startDate, endDate } = getDateRange(rangeType, customStart, customEnd);

        // Match stage for sales queries
        const salesMatch = {
            status: 'COMPLETED',
            createdAt: { $gte: startDate, $lte: endDate }
        };

        // 1. Core Stats (Revenue, Sales Count, Items, Tax, Discount)
        const coreStatsAgg = await Sale.aggregate([
            { $match: salesMatch },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$finalAmount' },
                    totalSales: { $sum: 1 },
                    totalItems: { $sum: { $sum: '$items.quantity' } },
                    totalTax: { $sum: '$totalTax' },
                    totalDiscount: { $sum: { $add: ['$globalDiscountAmount', { $sum: '$items.discountAmount' }] } }
                }
            }
        ]);

        const coreStats = coreStatsAgg[0] || {
            totalRevenue: 0,
            totalSales: 0,
            totalItems: 0,
            totalTax: 0,
            totalDiscount: 0
        };

        // 2. Revenue Trend (Daily breakdown)
        const revenueTrend = await Sale.aggregate([
            { $match: salesMatch },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
                    },
                    revenue: { $sum: '$finalAmount' },
                    salesCount: { $sum: 1 },
                    itemsSold: { $sum: { $sum: '$items.quantity' } }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // 3. Category Performance
        const categoryPerformance = await Sale.aggregate([
            { $match: salesMatch },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'productDetails'
                }
            },
            { $unwind: '$productDetails' },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'productDetails.category',
                    foreignField: '_id',
                    as: 'categoryInfo'
                }
            },
            { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: '$productDetails.category',
                    name: { $first: { $ifNull: ['$categoryInfo.name', 'Uncategorized'] } },
                    revenue: { $sum: '$items.subtotal' },
                    quantity: { $sum: '$items.quantity' },
                    salesCount: { $sum: 1 }
                }
            },
            { $sort: { revenue: -1 } },
            { $limit: 10 }
        ]);

        // 4. Top Products by Revenue
        const topProducts = await Sale.aggregate([
            { $match: salesMatch },
            { $unwind: '$items' },
            {
                $group: {
                    _id: {
                        product: '$items.product',
                        productName: '$items.productName'
                    },
                    totalRevenue: { $sum: '$items.subtotal' },
                    totalQuantity: { $sum: '$items.quantity' },
                    avgPrice: { $avg: '$items.unitPrice' }
                }
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 10 },
            {
                $project: {
                    _id: 0,
                    productId: '$_id.product',
                    name: '$_id.productName',
                    totalRevenue: 1,
                    totalQuantity: 1,
                    avgPrice: 1
                }
            }
        ]);

        // 5. Payment Method Breakdown
        const paymentMethods = await Sale.aggregate([
            { $match: salesMatch },
            {
                $group: {
                    _id: '$paymentMethod',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$finalAmount' },
                    avgTransaction: { $avg: '$finalAmount' }
                }
            },
            { $sort: { totalAmount: -1 } }
        ]);

        // 6. Low Stock Alerts (Products below min stock level)
        const lowStockProducts = await Product.aggregate([
            { $match: { isDeleted: false, isActive: true } },
            { $unwind: '$variants' },
            { $match: { $expr: { $lte: ['$variants.stock', '$variants.minStockLevel'] } } },
            {
                $lookup: {
                    from: 'categories',
                    localField: 'category',
                    foreignField: '_id',
                    as: 'categoryInfo'
                }
            },
            { $unwind: { path: '$categoryInfo', preserveNullAndEmptyArrays: true } },
            {
                $project: {
                    _id: 1,
                    productName: 1,
                    sku: '$variants.sku',
                    stock: '$variants.stock',
                    minStockLevel: '$variants.minStockLevel',
                    categoryName: '$categoryInfo.name',
                    shortage: { $subtract: ['$variants.minStockLevel', '$variants.stock'] }
                }
            },
            { $sort: { shortage: -1 } },
            { $limit: 10 }
        ]);

        // 7. Customer Stats (New customers in period + top customers)
        const newCustomersCount = await Customer.countDocuments({
            createdAt: { $gte: startDate, $lte: endDate },
            isActive: true
        });

        const topCustomers = await Customer.aggregate([
            {
                $match: {
                    isActive: true,
                    totalSpent: { $gt: 0 }
                }
            },
            { $sort: { totalSpent: -1 } },
            { $limit: 5 },
            {
                $project: {
                    _id: 1,
                    firstName: 1,
                    lastName: 1,
                    phonePrimary: 1,
                    customerGroup: 1,
                    totalSpent: 1,
                    totalOrders: 1,
                    loyaltyPoints: 1
                }
            }
        ]);

        // 8. Calculate Profit (requires product cost analysis)
        // Note: This is an estimate since we don't track exact cost per sale
        const profitStats = await Sale.aggregate([
            { $match: salesMatch },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.product',
                    foreignField: '_id',
                    as: 'productDetails'
                }
            },
            { $unwind: '$productDetails' },
            { $unwind: '$productDetails.variants' },
            {
                $match: {
                    $expr: { $eq: ['$items.variantId', '$productDetails.variants._id'] }
                }
            },
            {
                $addFields: {
                    lastBuyingPrice: {
                        $cond: {
                            if: { $gt: [{ $size: '$productDetails.variants.priceHistory' }, 0] },
                            then: { $arrayElemAt: ['$productDetails.variants.priceHistory.buyingPrice', -1] },
                            else: 0
                        }
                    }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$items.subtotal' },
                    estimatedCost: {
                        $sum: {
                            $multiply: [
                                '$items.quantity',
                                '$lastBuyingPrice'
                            ]
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    totalRevenue: 1,
                    estimatedCost: 1,
                    estimatedProfit: { $subtract: ['$totalRevenue', '$estimatedCost'] }
                }
            }
        ]);

        const profit = profitStats[0] || { totalRevenue: 0, estimatedCost: 0, estimatedProfit: 0 };

        // Compile final response
        res.status(200).json({
            success: true,
            data: {
                // Core Metrics
                coreStats: {
                    totalRevenue: coreStats.totalRevenue,
                    totalSales: coreStats.totalSales,
                    totalItems: coreStats.totalItems,
                    totalTax: coreStats.totalTax,
                    totalDiscount: coreStats.totalDiscount
                },
                
                // Profit
                profit: {
                    revenue: profit.totalRevenue,
                    cost: profit.estimatedCost,
                    profit: profit.estimatedProfit
                },

                // Charts Data
                revenueTrend: revenueTrend.map(item => ({
                    date: item._id,
                    revenue: item.revenue,
                    salesCount: item.salesCount,
                    itemsSold: item.itemsSold
                })),

                // Category Performance
                categoryPerformance: categoryPerformance.map(item => ({
                    categoryId: item._id,
                    name: item.name,
                    revenue: item.revenue,
                    quantity: item.quantity,
                    salesCount: item.salesCount
                })),

                // Top Products
                topProducts: topProducts,

                // Payment Methods
                paymentMethods: paymentMethods.map(item => ({
                    method: item._id,
                    count: item.count,
                    totalAmount: item.totalAmount,
                    avgTransaction: item.avgTransaction
                })),

                // Alerts
                lowStockProducts: lowStockProducts.map(item => ({
                    productId: item._id,
                    productName: item.productName,
                    sku: item.sku,
                    stock: item.stock,
                    minStockLevel: item.minStockLevel,
                    shortage: item.shortage,
                    categoryName: item.categoryName
                })),

                // Customer Stats
                customerStats: {
                    newCustomers: newCustomersCount,
                    topCustomers: topCustomers
                },

                // Metadata
                dateRange: {
                    startDate,
                    endDate,
                    rangeType
                }
            }
        });

    } catch (error) {
        console.error('Dashboard Stats Error:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get quick stats (lightweight version for sidebar/header)
exports.getQuickStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const stats = await Sale.aggregate([
            {
                $match: {
                    status: 'COMPLETED',
                    createdAt: { $gte: today }
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: '$finalAmount' },
                    totalSales: { $sum: 1 }
                }
            }
        ]);

        const result = stats[0] || { totalRevenue: 0, totalSales: 0 };

        res.status(200).json({
            success: true,
            data: {
                todayRevenue: result.totalRevenue,
                todaySales: result.totalSales
            }
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
