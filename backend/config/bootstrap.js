const mongoose = require('mongoose');
const User = require('../models/User');
const { generateUserId } = require('../utils/userIdGenerator');
const { hashPassword } = require('../utils/password');

const initializeAdminAccount = async () => {
  const {
    ADMIN_FIRST_NAME,
    ADMIN_LAST_NAME,
    ADMIN_EMAIL,
    ADMIN_PASSWORD,
    ADMIN_ROLE = 'admin',
  } = process.env;

  if (!ADMIN_FIRST_NAME || !ADMIN_LAST_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error('Missing required environment variables for default admin creation.');
    console.error('Please set ADMIN_FIRST_NAME, ADMIN_LAST_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD.');
    process.exit(1);
  }

  try {
    const existingAdmin = await User.findOne({
      role: ADMIN_ROLE,
      isDeleted: false,
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists.');

      // Update admin permissions if missing or incomplete
      let needsUpdate = false;
      
      if (!existingAdmin.permissions || !existingAdmin.permissions.canEditPrice) {
        existingAdmin.permissions = {
          canAddItem: true,
          canRemoveItem: true,
          canApplyCoupon: true,
          canEditPrice: true,
          canAdjustStock: true,
          canViewReports: true,
        };
        needsUpdate = true;
      }
      
      if (!existingAdmin.transactionLimits || existingAdmin.transactionLimits.maxDiscountPercent !== 100) {
        existingAdmin.transactionLimits = {
          maxDiscountPercent: 100,
          maxVoidAmount: 999999,
          requireManagerForPriceOverride: false
        };
        needsUpdate = true;
      }

      if (needsUpdate) {
        await existingAdmin.save();
        console.log('✅ Admin permissions updated to full access.');
      } else {
        console.log('Admin user is already up to date.');
      }
      return;
    }

    console.log('No admin user found. Creating default admin...');

    const hashedPassword = await hashPassword(ADMIN_PASSWORD);

    const userId = generateUserId({
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      role: ADMIN_ROLE,
    });

    const adminUser = new User({
      userId,
      firstName: ADMIN_FIRST_NAME,
      lastName: ADMIN_LAST_NAME,
      email: ADMIN_EMAIL,
      password: hashedPassword,
      role: ADMIN_ROLE,
      isActive: true,
      hasSystemAccess: true,
      permissions: {
        canAddItem: true,
        canRemoveItem: true,
        canApplyCoupon: true,
        canEditPrice: true,
        canAdjustStock: true,
        canViewReports: true,
      },
      transactionLimits: {
        maxDiscountPercent: 100,
        maxVoidAmount: 999999,
        requireManagerForPriceOverride: false
      }
    });

    await adminUser.save();

    console.log('✅ Default admin user created successfully with FULL ACCESS.');

  } catch (error) {
    console.error('❌ Error during admin user initialization:', error.message);
    process.exit(1);
  }
};


module.exports = { initializeAdminAccount};