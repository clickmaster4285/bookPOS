const User = require('../models/User');
const { comparePassword } = require('../utils/password');
const { generateToken } = require('../utils/jwt');
const { checkRequiredFields } = require('../utils/errorFormatter');

// Required fields for login
const REQUIRED_FIELDS = ['email', 'password'];

const login = async (req, res, next) => {
  try {
    // Check required fields
    const missingFieldsError = checkRequiredFields(req.body, REQUIRED_FIELDS);
    if (missingFieldsError) {
      return res.status(400).json(missingFieldsError);
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email, isDeleted: false }).select('+password');

    if (!user || !(await comparePassword(password, user.password))) {
      return res.status(401).json({ 
        success: false,
        message: 'Invalid credentials',
        errorType: 'AUTH',
        errors: [{ field: 'email', message: 'Invalid email or password', type: 'auth' }]
      });
    }

    if (!user.isActive) {
      return res.status(403).json({ 
        success: false,
        message: 'Your account is deactivated. Please contact support.',
        errorType: 'AUTH',
        errors: [{ field: 'email', message: 'Account is deactivated', type: 'auth' }]
      });
    }

    // Update last login timestamp
    user.lastLogin = new Date();
    await user.save();

    const token = generateToken({
      userId: user.userId,
      role: user.role,
    });

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        userId: user.userId,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  // The user object is attached to the request by the `auth` middleware
  // We just need to return it. It now contains availableModules.
  res.status(200).json(req.user);
};

module.exports = {
  login,
  getMe,
};
