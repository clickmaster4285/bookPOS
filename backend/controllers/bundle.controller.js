const Bundle = require('../models/bundle.model');
const mongoose = require('mongoose');

// Create a new bundle
exports.createBundle = async (req, res, next) => {
    try {
        const { name, description, items, isActive } = req.body;

        if (!name || !items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Name and at least one item are required.'
            });
        }

        const existingBundle = await Bundle.findOne({ name, isDeleted: false });
        if (existingBundle) {
            return res.status(409).json({
                success: false,
                message: 'A bundle with this name already exists.'
            });
        }

        const bundle = await Bundle.create({
            name,
            description,
            items,
            isActive,
            createdBy: req.user.id,
            updatedBy: req.user.id
        });

        res.status(201).json({
            success: true,
            message: 'Bundle created successfully',
            data: bundle
        });
    } catch (error) {
        next(error);
    }
};

// Get all bundles
exports.getAllBundles = async (req, res, next) => {
    try {
        const { search, isActive } = req.query;
        let query = { isDeleted: false };

        if (isActive !== undefined) {
            query.isActive = isActive === 'true';
        }

        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        const bundles = await Bundle.find(query)
            .populate({
                path: 'items.product',
                select: 'productName category brand variants taxRate image',
                populate: [
                    { path: 'category', select: 'name' },
                    { path: 'brand', select: 'name' }
                ]
            })
            .populate('createdBy', 'firstName lastName')
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: bundles.length,
            data: bundles
        });
    } catch (error) {
        next(error);
    }
};

// Get bundle by ID
exports.getBundleById = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid bundle ID format.'
            });
        }

        const bundle = await Bundle.findOne({ _id: id, isDeleted: false })
            .populate({
                path: 'items.product',
                select: 'productName category brand variants',
                populate: [
                    { path: 'category', select: 'name' },
                    { path: 'brand', select: 'name' }
                ]
            })
            .populate('createdBy', 'firstName lastName')
            .populate('updatedBy', 'firstName lastName');

        if (!bundle) {
            return res.status(404).json({
                success: false,
                message: 'Bundle not found.'
            });
        }

        res.status(200).json({
            success: true,
            data: bundle
        });
    } catch (error) {
        next(error);
    }
};

// Update bundle by ID
exports.updateBundle = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid bundle ID format.'
            });
        }

        const { name, description, items, isActive } = req.body;

        const existingBundle = await Bundle.findOne({ _id: id, isDeleted: false });
        if (!existingBundle) {
            return res.status(404).json({
                success: false,
                message: 'Bundle not found.'
            });
        }

        if (name && name !== existingBundle.name) {
            const duplicateName = await Bundle.findOne({ name, _id: { $ne: id }, isDeleted: false });
            if (duplicateName) {
                return res.status(409).json({
                    success: false,
                    message: 'Another bundle with this name already exists.'
                });
            }
        }

        const updatedBundle = await Bundle.findOneAndUpdate(
            { _id: id, isDeleted: false },
            { 
                name, 
                description, 
                items, 
                isActive, 
                updatedBy: req.user.id 
            },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: 'Bundle updated successfully',
            data: updatedBundle
        });
    } catch (error) {
        next(error);
    }
};

// Soft delete bundle by ID
exports.deleteBundle = async (req, res, next) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid bundle ID format.'
            });
        }

        const bundle = await Bundle.findOneAndUpdate(
            { _id: id, isDeleted: false },
            { 
                isDeleted: true,
                deletedAt: Date.now(),
                deletedBy: req.user.id
            },
            { new: true }
        );

        if (!bundle) {
            return res.status(404).json({
                success: false,
                message: 'Bundle not found or already deleted.'
            });
        }

        res.status(200).json({
            success: true,
            message: 'Bundle deleted successfully.'
        });
    } catch (error) {
        next(error);
    }
};
