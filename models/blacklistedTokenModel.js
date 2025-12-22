const blacklistedTokenModel = {
  async addToken(db, token, exp) {
    await db.collection('blacklistedTokens').insertOne({
      token,
      expiresAt: new Date(exp * 1000),
    });
  },

  async isBlacklisted(db, token) {
    const result = await db.collection('blacklistedTokens').findOne({
      token,
      expiresAt: { $gt: new Date() }
    });
    return !!result;
  }
};

module.exports = { blacklistedTokenModel };