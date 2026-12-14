const Playlist = require('../models/playlist-model')
const User = require('../models/user-model');
/*
    This is our back-end API. It provides all the data services
    our database needs. Note that this file contains the controller
    functions for each endpoint.
    
    @author McKilla Gorilla
*/
createPlaylist = async (req, res) => {
    const body = req.body;
    console.log("createPlaylist body: " + JSON.stringify(body));

    if (!body) {
        return res.status(400).json({
            success: false,
            error: 'You must provide a Playlist',
        })
    }

    const playlist = new Playlist(body);
    console.log("playlist: " + playlist.toString());
    if (!playlist) {
        return res.status(400).json({ success: false, error: err })
    }

    try {
        const user = await User.findOne({ _id: req.userId });
        if (!user) {
            return res.status(404).json({ errorMessage: 'User not found!' });
        }
        console.log("user found: " + JSON.stringify(user));
        user.playlists.push(playlist._id);
        return await user
            .save()
            .then(() => {
                return playlist
                    .save()
                    .then(() => {
                        return res.status(201).json({
                            playlist: playlist
                        })
                    })
                    .catch(error => {
                        return res.status(400).json({
                            errorMessage: 'Playlist Not Created!'
                        })
                    })
            });
    } catch (error) {
        console.error(error);
        return res.status(400).json({ errorMessage: 'Playlist Not Created!' });
    }
}
deletePlaylist = async (req, res) => {
    console.log("delete Playlist with id: " + JSON.stringify(req.params.id));
    console.log("delete " + req.params.id);
    try {
        const playlist = await Playlist.findById(req.params.id);
        console.log("playlist found: " + JSON.stringify(playlist));
        if (!playlist) {
            return res.status(404).json({
                errorMessage: 'Playlist not found!',
            })
        }

        // DOES THIS LIST BELONG TO THIS USER?
        async function asyncFindUser(list) {
            const user = await User.findOne({ email: list.ownerEmail });
            if (!user) {
                return res.status(404).json({ errorMessage: 'User not found!' });
            }
                console.log("user._id: " + user._id);
                console.log("req.userId: " + req.userId);
                if (user._id == req.userId) {
                    console.log("correct user!");
                    await Playlist.findOneAndDelete({ _id: req.params.id });
                    return res.status(200).json({ success: true });
                }
                else {
                    console.log("incorrect user!");
                    return res.status(400).json({ 
                        errorMessage: "authentication error" 
                    });
                }
        }
        return await asyncFindUser(playlist);
    } catch (error) {
        console.error(error);
        return res.status(404).json({ errorMessage: 'Playlist not found!' });
    }
}
getPlaylistById = async (req, res) => {
    console.log("Find Playlist with id: " + JSON.stringify(req.params.id));

    try {
        const list = await Playlist.findById(req.params.id);
        if (!list) {
            return res.status(404).json({ success: false, errorMessage: 'Playlist not found!' });
        }
        console.log("Found list: " + JSON.stringify(list));

        // DOES THIS LIST BELONG TO THIS USER?
        async function asyncFindUser(list) {
            const user = await User.findOne({ email: list.ownerEmail });
            if (!user) {
                return res.status(404).json({ success: false, errorMessage: 'User not found!' });
            }
                console.log("user._id: " + user._id);
                console.log("req.userId: " + req.userId);
                if (user._id == req.userId) {
                    console.log("correct user!");
                    return res.status(200).json({ success: true, playlist: list })
                }
                else {
                    console.log("incorrect user!");
                    return res.status(400).json({ success: false, description: "authentication error" });
                }
        }
        return await asyncFindUser(list);
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error });
    }
}
getPlaylistPairs = async (req, res) => {
    console.log("getPlaylistPairs");
    try {
        const user = await User.findOne({ _id: req.userId });
        if (!user) {
            return res.status(404).json({ success: false, errorMessage: 'User not found!' });
        }
        console.log("find user with id " + req.userId);
        async function asyncFindList(email) {
            console.log("find all Playlists owned by " + email);
            const playlists = await Playlist.find({ ownerEmail: email });
                console.log("found Playlists: " + JSON.stringify(playlists));
                if (!playlists) {
                    console.log("!playlists.length");
                    return res
                        .status(404)
                        .json({ success: false, error: 'Playlists not found' })
                }
                else {
                    console.log("Send the Playlist pairs");
                    // PUT ALL THE LISTS INTO ID, NAME PAIRS
                    let pairs = [];
                    for (let key in playlists) {
                        let list = playlists[key];
                        let pair = {
                            _id: list._id,
                            name: list.name
                        };
                        pairs.push(pair);
                    }
                    return res.status(200).json({ success: true, idNamePairs: pairs })
                }
        }
        return await asyncFindList(user.email);
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error });
    }
}
getPlaylists = async (req, res) => {
    try {
        const playlists = await Playlist.find({});
        if (!playlists.length) {
            return res
                .status(404)
                .json({ success: false, error: `Playlists not found` })
        }
        return res.status(200).json({ success: true, data: playlists })
    } catch (error) {
        console.error(error);
        return res.status(400).json({ success: false, error });
    }
}
updatePlaylist = async (req, res) => {
    const body = req.body
    console.log("updatePlaylist: " + JSON.stringify(body));
    console.log("req.body.name: " + req.body.name);

    if (!body) {
        return res.status(400).json({
            success: false,
            error: 'You must provide a body to update',
        })
    }

    try {
        const playlist = await Playlist.findOne({ _id: req.params.id });
        console.log("playlist found: " + JSON.stringify(playlist));
        if (!playlist) {
            return res.status(404).json({
                message: 'Playlist not found!',
            })
        }

        // DOES THIS LIST BELONG TO THIS USER?
        async function asyncFindUser(list) {
            const user = await User.findOne({ email: list.ownerEmail });
            if (!user) {
                return res.status(404).json({ success: false, errorMessage: 'User not found!' });
            }
                console.log("user._id: " + user._id);
                console.log("req.userId: " + req.userId);
                if (user._id == req.userId) {
                    console.log("correct user!");
                    console.log("req.body.name: " + req.body.name);

                    list.name = body.playlist.name;
                    list.songs = body.playlist.songs;
                    return list
                        .save()
                        .then(() => {
                            console.log("SUCCESS!!!");
                            return res.status(200).json({
                                success: true,
                                id: list._id,
                                message: 'Playlist updated!',
                            })
                        })
                        .catch(error => {
                            console.log("FAILURE: " + JSON.stringify(error));
                            return res.status(404).json({
                                error,
                                message: 'Playlist not updated!',
                            })
                        })
                }
                else {
                    console.log("incorrect user!");
                    return res.status(400).json({ success: false, description: "authentication error" });
                }
        }
        return await asyncFindUser(playlist);
    } catch (error) {
        console.error(error);
        return res.status(404).json({ error, message: 'Playlist not updated!' });
    }
}
module.exports = {
    createPlaylist,
    deletePlaylist,
    getPlaylistById,
    getPlaylistPairs,
    getPlaylists,
    updatePlaylist
}