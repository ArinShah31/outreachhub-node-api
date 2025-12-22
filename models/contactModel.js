// models/contactModel.js  ← FINAL BULLETPROOF VERSION
const { ObjectId } = require('mongodb');

const toClient = (doc) => {
  if (!doc) return null;
  return {
    ...doc,
    id: doc._id.toString(),  // ← always send id as string
    _id: undefined           // ← remove real _id from response
  };
};

const contactModel = {
  async getAll(db, workspaceId) {
    const docs = await db.collection('contacts')
      .find({ workspaceId: new ObjectId(workspaceId) })
      .toArray();
    return docs.map(toClient);
  },

  async getById(db, id, workspaceId) {
    try {
      const doc = await db.collection('contacts').findOne({
        _id: new ObjectId(id),
        workspaceId: new ObjectId(workspaceId)
      });
      return toClient(doc);
    } catch {
      return null;
    }
  },

  async create(db, data, workspaceId) {
    const result = await db.collection('contacts').insertOne({
      ...data,
      workspaceId: new ObjectId(workspaceId),
      createdAt: new Date()
    });
    return toClient({ _id: result.insertedId, ...data });
  },

  async update(db, id, data, workspaceId) {
    await db.collection('contacts').updateOne(
      { _id: new ObjectId(id), workspaceId: new ObjectId(workspaceId) },
      { $set: data }
    );
    return { id, ...data };
  },

  async delete(db, id, workspaceId) {
    try {
      const result = await db.collection('contacts').deleteOne({
        _id: new ObjectId(id),
        workspaceId: new ObjectId(workspaceId)
      });
      return result.deletedCount > 0;
    } catch (err) {
      console.error('Delete error:', err.message);
      return false;
    }
  }
};

module.exports = { contactModel };