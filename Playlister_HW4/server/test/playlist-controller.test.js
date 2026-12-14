const assert = require('node:assert/strict');
const { test } = require('node:test');
const Playlist = require('../models/playlist-model');
const User = require('../models/user-model');
const controller = require('../controllers/playlist-controller');

function response() {
    return {
        statusCode: 200,
        status(code) { this.statusCode = code; return this; },
        json(body) { this.body = body; return this; }
    };
}

function fixtures(t) {
    const user = { _id: '507f1f77bcf86cd799439011', email: 'test@example.invalid', playlists: [] };
    const playlist = { _id: '507f1f77bcf86cd799439012', ownerEmail: user.email, name: 'Test', songs: [] };
    user.save = t.mock.fn(async () => user);
    playlist.save = t.mock.fn(async () => playlist);
    for (const [model, methods] of [[User, ['findOne']], [Playlist, ['findOne', 'findById', 'find', 'findOneAndDelete']]]) {
        for (const method of methods) {
            t.mock.method(model, method, async (...args) => {
                assert.equal(args.some(arg => typeof arg === 'function'), false);
                return model === User ? user : method === 'find' ? [playlist] : playlist;
            });
        }
    }
    t.mock.method(Playlist.prototype, 'save', async function () { return this; });
    return {
        user, playlist,
        req: { userId: user._id, params: { id: playlist._id }, body: { playlist: { name: 'Updated', songs: [] } } }
    };
}

for (const name of Object.keys(controller)) {
    test(`${name} awaits the migrated database operations`, async (t) => {
        const { req, playlist } = fixtures(t);
        const res = response();
        await controller[name](req, res);
        assert.equal(res.statusCode, name === 'createPlaylist' ? 201 : 200);
        assert.ok(res.body);
        if (name === 'getPlaylistPairs') {
            assert.deepEqual(res.body.idNamePairs, [{ _id: playlist._id, name: 'Test' }]);
        }
        if (name === 'updatePlaylist') {
            assert.equal(playlist.name, 'Updated');
            assert.equal(playlist.save.mock.callCount(), 1);
        }
    });
}

test('a failed delete never reports success', async (t) => {
    const { req } = fixtures(t);
    const log = t.mock.method(console, 'error', () => {});
    t.mock.method(Playlist, 'findOneAndDelete', async () => { throw new Error('Database unavailable'); });
    const res = response();
    await controller.deletePlaylist(req, res);
    assert.equal(res.statusCode, 404);
    assert.equal(log.mock.callCount(), 1);
});

test('a failed user save is handled during creation', async (t) => {
    const { req, user } = fixtures(t);
    t.mock.method(console, 'error', () => {});
    user.save = async () => { throw new Error('Database unavailable'); };
    const res = response();
    await controller.createPlaylist(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.errorMessage, 'Playlist Not Created!');
});

test('owner checks still reject another user', async (t) => {
    const { req, playlist } = fixtures(t);
    req.userId = 'another-user';
    const res = response();
    await controller.updatePlaylist(req, res);
    assert.equal(res.statusCode, 400);
    assert.equal(playlist.save.mock.callCount(), 0);
});
