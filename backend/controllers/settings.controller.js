// controllers/settings.controller.js
const Settings = require("../models/settings.model");
const User = require('../models/User');
const { hashPassword, comparePassword } = require('../utils/password');
const { deleteFile } = require('../utils/file.utils');
const { checkRequiredFields } = require('../utils/errorFormatter');

// Required fields for profile update
const PROFILE_REQUIRED_FIELDS = ['firstName'];

exports.getSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({
        companyName: "Supermarket POS",
        taxPercentage: 0,
        currency: "USD",
        currencySymbol: "$",
        language: "en",
        timezone: "UTC",
        lowStockThreshold: 10
      });
    }
    res.status(200).json({ success: true, data: settings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateSettings = async (req, res) => {
  try {
    let settings = await Settings.findOne();
    if (!settings) {
      settings = await Settings.create({ companyName: "Supermarket POS" });
    }

    const data = { ...req.body };

    // ✅ If logo file uploaded, save its path and delete old one
    if (req.file) {
      if (settings.logo) {
        deleteFile(settings.logo);
      }
      data.logo = `uploads/settings/${req.file.filename}`;
    }

    const updated = await Settings.findByIdAndUpdate(settings._id, data, {
      new: true,
      runValidators: true,
    });

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { firstName, lastName, phone, email, currentPassword, oldPassword, newPassword } = req.body;

    // Check required fields
    const missingFieldsError = checkRequiredFields(req.body, PROFILE_REQUIRED_FIELDS);
    if (missingFieldsError) {
      return res.status(400).json(missingFieldsError);
    }

    // Fetch user including password
    const user = await User.findById(userId).select("+password");
    if (!user) return res.status(404).json({ message: "User not found" });

    // Update names freely
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;

    // Check if email or phone is changing (ensure we have values and they are different)
    const wantsToChangeEmail = email && email !== user.email;
    const wantsToChangePhone = phone && phone !== user.phone;

    if (wantsToChangeEmail || wantsToChangePhone) {
      if (!currentPassword || currentPassword.trim() === "") {
        return res.status(400).json({ 
          success: false,
          message: 'Current password is required to change email or phone',
          errorType: 'VALIDATION',
          errors: [{ field: 'currentPassword', message: 'Current password is required', type: 'required' }]
        });
      }

      const isMatch = await comparePassword(currentPassword, user.password);
      if (!isMatch) {
        return res.status(401).json({ 
          success: false,
          message: 'Invalid current password',
          errorType: 'VALIDATION',
          errors: [{ field: 'currentPassword', message: 'Current password is incorrect', type: 'auth' }]
        });
      }

      if (wantsToChangeEmail) user.email = email;
      if (wantsToChangePhone) user.phone = phone;
    }

    // Password change (only if newPassword is provided and not empty)
    if (newPassword && newPassword.trim() !== "") {
      if (!oldPassword || oldPassword.trim() === "") {
        return res.status(400).json({ 
          success: false,
          message: 'Old password is required to set a new password',
          errorType: 'VALIDATION',
          errors: [{ field: 'oldPassword', message: 'Old password is required', type: 'required' }]
        });
      }

      const isOldMatch = await comparePassword(oldPassword, user.password);
      if (!isOldMatch) {
        return res.status(401).json({ 
          success: false,
          message: 'Old password does not match',
          errorType: 'VALIDATION',
          errors: [{ field: 'oldPassword', message: 'Old password is incorrect', type: 'auth' }]
        });
      }

      user.password = await hashPassword(newPassword);
    }

    await user.save();

    const userResponse = user.toObject();
    delete userResponse.password;

    res.json({ 
      success: true,
      message: 'Profile updated successfully', 
      user: userResponse 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};
