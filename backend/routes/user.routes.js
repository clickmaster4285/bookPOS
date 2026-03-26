const express = require('express');
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const auth = require('../middleware/auth');

// All routes in this file are protected and require authentication
router.use(auth);

router.post('/',createUser);

router.get('/', getAllUsers);

router.get('/:id',getUserById);

router.patch('/:id',updateUser);

router.delete('/:id',deleteUser);

module.exports = router;
