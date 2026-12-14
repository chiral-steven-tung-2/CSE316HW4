const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { test } = require('node:test');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const auth = require('../auth');

test('JWT 9 preserves ObjectId sessions and rejects forged signatures', (t) => {
    const previous = process.env.JWT_SECRET;
    process.env.JWT_SECRET = randomBytes(32).toString('hex');
    t.after(() => {
        if (previous === undefined) delete process.env.JWT_SECRET;
        else process.env.JWT_SECRET = previous;
    });
    const userId = new mongoose.Types.ObjectId();
    const token = auth.signToken(userId);
    assert.equal(auth.verifyUser({ cookies: { token } }), userId.toString());
    const forged = jwt.sign({ userId }, randomBytes(32).toString('hex'));
    assert.equal(auth.verifyUser({ cookies: { token: forged } }), null);
});
