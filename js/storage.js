/* global monogatari */

// Persistent Storage Variable
// Everything in here is written into every save file and restored on load.
monogatari.storage ({
	player: {
		name: ''
	},
	inventory: [],   // item ids the player has collected (see data.js > VN.ITEMS)
	flags: []        // story flags, e.g. ['unlocked_door'] (an array on purpose)
});
