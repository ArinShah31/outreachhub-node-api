const { contactModel } = require('../models/contactModel');

const getContacts = async (req, res) => {
  const contacts = await contactModel.getAll(req.app.locals.db, req.workspaceId);
  res.json(contacts);
};

const getContactById = async (req, res) => {
  const contact = await contactModel.getById(req.app.locals.db, req.params.id, req.workspaceId);
  if (!contact) return res.status(404).json({ message: 'Contact not found' });
  res.json(contact);
};

const createContact = async (req, res) => {
  const contact = await contactModel.create(req.app.locals.db, req.body, req.workspaceId);
  res.status(201).json(contact);
};

const updateContact = async (req, res) => {
  const contact = await contactModel.update(req.app.locals.db, req.params.id, req.body, req.workspaceId);
  res.json(contact);
};

const deleteContact = async (req, res) => {
  await contactModel.delete(req.app.locals.db, req.params.id, req.workspaceId);
  res.json({ message: 'Contact deleted' });
};

module.exports = {
  getContacts,
  getContactById,
  createContact,
  updateContact,
  deleteContact
};