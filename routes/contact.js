const express = require('express');
const router = express.Router();
const { authMiddleware, requireEditor } = require('../middleware/authMiddleware');
const {
  getContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact
} = require('../controllers/contactController');

// Viewer can read
router.get('/', authMiddleware, getContacts);
router.get('/:id', authMiddleware, getContactById);

// Editor only for write
router.post('/', authMiddleware, requireEditor, createContact);
router.put('/:id', authMiddleware, requireEditor, updateContact);
router.delete('/:id', authMiddleware, requireEditor, deleteContact);

module.exports = router;