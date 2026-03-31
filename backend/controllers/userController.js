const mongoose = require('mongoose');
const User = require('../models/User');
const { generateUserId } = require('../utils/userIdGenerator');
const { hashPassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const { checkRequiredFields, formatJoiError, formatDuplicateError } = require('../utils/errorFormatter');

// Required fields for user creation
const REQUIRED_FIELDS = ['firstName'];

const createUser = async (req, res, next) => {
  try {
    const {
      firstName,
      lastName,
      phone,
      email,
      password,
      hasSystemAccess = false,
      isTwoFactorEnabled = false,
      role = 'general_staff',
      transactionLimits,
      hireDate,
      designation,
      department,
      employmentStatus,
      shift,
      salary,
      address,
      emergencyContact,
      permissions
    } = req.body;

    // Check required fields first
    const missingFieldsError = checkRequiredFields(req.body, REQUIRED_FIELDS);
    if (missingFieldsError) {
      return res.status(400).json(missingFieldsError);
    }

    // Conditional validation for system access
    if (hasSystemAccess) {
      if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required for system access' });
      }
    }

    // Email check (if provided)
    if (email) {
      const existingUser = await User.findOne({ email, isDeleted: false });
      if (existingUser) {
        return res.status(409).json(formatDuplicateError(['email']));
      }
    }

    const userId = generateUserId({ firstName, lastName, role });

    // Security: Hash password if provided
    const hashedPassword = password ? await hashPassword(password) : undefined;

    const userData = {
      userId,
      firstName,
      lastName,
      email: email || undefined,
      phone,
      hasSystemAccess,
      password: hashedPassword,
      isTwoFactorEnabled,
      role,
      transactionLimits,
      permissions,
      // Employment
      employment: {
        hireDate: hireDate || Date.now(),
        designation,
        department,
        status: employmentStatus || 'ACTIVE',
      },
      shift,
      salary,
      address,
      emergencyContact,
      // Initialize Histories
      salaryHistory: salary ? [{ ...salary, updatedBy: req.user?._id }] : [],
      designationHistory: (designation || department) ? [{ designation, department, updatedBy: req.user?._id }] : [],
      shiftHistory: shift ? [{ ...shift, updatedBy: req.user?._id }] : []
    };

    const user = await User.create(userData);

    const userResponse = user.toObject();
    delete userResponse.password;
    delete userResponse.pin;

    res.status(201).json(userResponse);
  } catch (error) {
    next(error);
  }
};

const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { isDeleted: false };
    const [users, total] = await Promise.all([
      User.find(query)
        .populate('deletedBy', 'firstName lastName')
        .select('-password')
        .skip(skip)
        .limit(limit)
        .sort({ createdAt: -1 }),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      users
    });
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const query = { _id: req.params.id, isDeleted: false };

    const user = await User.findOne(query)
      .populate('deletedBy', 'firstName lastName')
      .select('-password +pin');

    if (!user) {
      return res.status(404).json({ message: 'User not found or access denied' });
    }

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const { userId, ...updateFields } = req.body;

    const query = { _id: req.params.id, isDeleted: false };

    const targetUser = await User.findOne(query);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found or access denied' });
    }

    // Security Checks
    if (req.user.role !== 'admin' && targetUser.role === 'admin') {
      return res.status(403).json({ message: 'Forbidden: Cannot edit admin.' });
    }
    if (updateFields.role === 'admin' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden: Only admin can assign admin role.' });
    }

    // --- AUTO-HISTORY LOGIC ---

    // 1. Salary Change Detection
    if (updateFields.salary &&
       (updateFields.salary.baseAmount !== targetUser.salary?.baseAmount ||
        updateFields.salary.payType !== targetUser.salary?.payType)) {
      updateFields.$push = updateFields.$push || {};
      updateFields.$push.salaryHistory = {
        baseAmount: targetUser.salary?.baseAmount,
        payType: targetUser.salary?.payType,
        effectiveDate: new Date(),
        updatedBy: req.user._id
      };
    }

    // 2. Designation/Dept Change Detection
    if (updateFields.employment &&
       (updateFields.employment.designation !== targetUser.employment?.designation ||
        updateFields.employment.department !== targetUser.employment?.department)) {
      updateFields.$push = updateFields.$push || {};
      updateFields.$push.designationHistory = {
        designation: targetUser.employment?.designation,
        department: targetUser.employment?.department,
        effectiveDate: new Date(),
        updatedBy: req.user._id
      };
    }

    // 3. Shift Change Detection
    if (updateFields.shift &&
       (updateFields.shift.startTime !== targetUser.shift?.startTime ||
        updateFields.shift.endTime !== targetUser.shift?.endTime)) {
      updateFields.$push = updateFields.$push || {};
      updateFields.$push.shiftHistory = {
        startTime: targetUser.shift?.startTime,
        endTime: targetUser.shift?.endTime,
        workDays: targetUser.shift?.workDays,
        effectiveDate: new Date(),
        updatedBy: req.user._id
      };
    }

    // Hash password if updated
    if (updateFields.password) updateFields.password = await hashPassword(updateFields.password);

    const user = await User.findOneAndUpdate(
      query,
      updateFields,
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const query = { _id: req.params.id, isDeleted: false };

    const targetUser = await User.findOne(query);
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found or access denied' });
    }

    const user = await User.findOneAndUpdate(
      query,
      {
        isDeleted: true,
        deletedAt: new Date(),
        deletedBy: req.user._id,
        isActive: false,
      },
      { new: true }
    ).select('-password');

    if (!user) return res.status(404).json({ message: 'User not found' });
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};


module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
