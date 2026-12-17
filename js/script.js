/* global monogatari, VN */

/**
 * =============================================================================
 * script.js — assets, characters, story and screen templates
 *
 * The STORY TEXT is in js/story.js. Menu / item / room texts are in js/data.js.
 * =============================================================================
 **/

const T = VN.T;   // T('English', 'ไทย')  — picks the language chosen in Settings
const UI = VN.UI;

// Define the messages used in the game.
monogatari.action ('message').messages ({
	'Help': {
		title: 'Help',
		subtitle: 'Some useful Links',
		body: `
			<p><a href='https://developers.monogatari.io/documentation/'>Documentation</a> - Everything you need to know.</p>
			<p><a href='https://monogatari.io/demo/'>Demo</a> - A simple Demo.</p>
		`
	}
});

// Define the notifications used in the game
monogatari.action ('notification').notifications ({
	'Welcome': {
		title: 'Welcome',
		body: 'This is the Monogatari VN Engine',
		icon: ''
	}
});

// Define the Particles JS Configurations used in the game
monogatari.action ('particles').particles ({

});

// Define the canvas objects used in the game
monogatari.action ('canvas').objects ({

});

// Credits of the people involved in the creation of this awesome game
monogatari.configuration ('credits', {
    '' : {
        project: '<a href="https://github.com/dkessner/visual_novel_template" target="_blank">https://github.com/dkessner/visual_novel_template</a>',
        'Monogatari visual novel engine': '<a href="https://monogatari.io/" target="_blank">https://monogatari.io</a>'
    }
});

// Images available in the engine's own gallery screen
monogatari.assets ('gallery', {

});

// Music, voices, sounds and videos (files go in assets/music, assets/voices ...)
monogatari.assets ('music', {

});

monogatari.assets ('voices', {

});

monogatari.assets ('sounds', {

});

monogatari.assets ('videos', {

});

// Images shown with 'show image <id>' (files in assets/images)
monogatari.assets ('images', {
    alice23: "Lewis-Carroll-Alice-Under-Ground-23.jpg",
    alice24: "Lewis-Carroll-Alice-Under-Ground-24.jpg"
});

// Backgrounds for 'show scene <id>' (files in assets/scenes)
monogatari.assets ('scenes', {
	// After Rain
	bedroom: 'bedroom.jpg',
	oxford: 'oxford.jpg',
	classroom: 'classroom.jpg',
	smoking: 'smoking.jpg',
	firstscene: 'first_scene.jpg',
	cigarette: 'cigarette.jpg',
	pizzeria: 'pizzeria.jpg',
	// Test (placeholders)
	study: 'study.svg',
	hallway: 'hallway.svg'
});


/**
 * Characters. Each one can have several sprites (expressions):
 *   directory -> assets/characters/<directory>/
 *   sprites   -> { expressionName: 'file.png' }
 * Swap the placeholder .svg files for your own .png art and keep the names.
 */
const janeSprites = { normal: 'normal.png', flat: 'flat.png', tired: 'tired.png', surprised: 'surprised.png', gasp: 'gasp.png', mutter: 'mutter.png', calm: 'calm.png', sad: 'sad.png', soft: 'soft.png' };
const biancaSprites = { normal: 'normal.png', shocked: 'shocked.png', blush: 'blush.png', smile: 'smile.png', angry: 'angry.png', shy: 'shy.png', happy: 'happy.png' };

monogatari.characters ({
	jane: { name: 'Jane', color: '#aeb1bb', directory: 'jane', sprites: janeSprites },
	bianca: { name: T('Bianca', 'เบียงกา'), color: '#efc84e', directory: 'bianca', sprites: biancaSprites },
	// Bianca before she gives her name (same art, name shown as ???)
	unk: { name: '???', color: '#efc84e', directory: 'bianca', sprites: biancaSprites },
	aoi: { name: 'Aoi', color: '#e8e4dc', directory: 'aoi', sprites: { normal: 'normal.svg' } },
	kai: { name: T('Kai', 'ไค'), color: '#c3c8d0', directory: 'kai', sprites: { normal: 'normal.svg' } },
	mei: { name: T('Mei', 'เมย์'), color: '#e0cfc8', directory: 'mei', sprites: { normal: 'normal.svg' } }
});


/**
 * The story itself lives in js/story.js
 */

/**
 * Main screen: a quiet title + the stepped menu (buttons are defined in
 * systems.js: New Story, Continue, Our Memories, Settings).
 */
monogatari.component ('main-screen').template (() => {
	return `
		<div class="vn-main-title">
			<h1>[ ${UI.title} ]</h1>
		</div>
		<main-menu></main-menu>
	`;
});

/**
 * Settings screen. The data-action / data-content attributes are used by the
 * engine, keep them. "Ambient Noise" uses the engine's Voice volume channel.
 */
monogatari.component ('settings-screen').template (() => {
	return `
		<div class="vn-settings">
			<h2 class="vn-title">[ ${UI.settings} ]</h2>
			<div data-settings="audio" class="vn-rows" data-content="audio-settings">
				<label class="vn-row"><span>${UI.music}</span>
					<input type="range" min="0.0" max="1.0" step="0.02" data-action="set-volume" data-target="music"></label>
				<label class="vn-row"><span>${UI.sfx}</span>
					<input type="range" min="0.0" max="1.0" step="0.02" data-action="set-volume" data-target="sound"></label>
				<label class="vn-row"><span>${UI.ambient}</span>
					<input type="range" min="0.0" max="1.0" step="0.02" data-action="set-volume" data-target="voice"></label>
			</div>
			<div class="vn-rows">
				<label class="vn-row" data-settings="text-speed"><span>${UI.textSpeed}</span>
					<input type="range" min="1" max="50" step="1" data-action="set-text-speed"></label>
				<label class="vn-row"><span>${UI.autoSpeed}</span>
					<input type="range" min="1" max="10" step="1" data-vn="auto-speed"></label>
			</div>
			<div class="vn-wavy-wrap">${VN.wavy(420)}</div>
			<div class="vn-row vn-lang">
				<span>${UI.language} :</span>
				<span class="vn-lang-choice">
					<button type="button" data-vn-lang="Thai" class="${VN.lang === 'Thai' ? 'on' : ''}">Thai</button>
					<em>/</em>
					<button type="button" data-vn-lang="English" class="${VN.lang === 'English' ? 'on' : ''}">English</button>
				</span>
			</div>
			<button type="button" class="vn-btn vn-done" data-action="back">[ ${UI.done} ]</button>
		</div>
	`;
});
