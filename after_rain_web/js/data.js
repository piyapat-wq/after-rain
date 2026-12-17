/**
 * =============================================================================
 * data.js — everything you edit to add CONTENT (no engine code in here)
 *
 *   VN.T(en, th)   pick the text for the language chosen in Settings
 *   VN.ITEMS       things the player can collect (Items / evidence screen)
 *   VN.LOCATIONS   rooms the player can investigate (clickable hot spots)
 *   VN.INVESTIGATIONS  a group of rooms started by the script line
 *                  'investigate <id>'
 *   VN.CHAPTERS    chapter title cards + the "Replay" list in Our Memories
 *   VN.CUTSCENES   the pictures in the "Cutscene" grid in Our Memories
 *
 * Image files go in:  assets/ui/items/   assets/scenes/   assets/gallery/
 * =============================================================================
 **/

window.VN = window.VN || {};

/* ---------------------------------------------------------------------------
 * Language (Thai / English). The choice is stored by the Settings screen.
 * ------------------------------------------------------------------------- */
VN.lang = (function () {
	try { return localStorage.getItem('vn_lang') === 'Thai' ? 'Thai' : 'English'; }
	catch (e) { return 'English'; }
})();

VN.T = function (en, th) {
	return (VN.lang === 'Thai' && th !== undefined) ? th : en;
};

/* ---------------------------------------------------------------------------
 * ITEMS  (inventory / evidence)
 *   icon: file name inside assets/ui/items/
 * ------------------------------------------------------------------------- */
VN.ITEMS = {
	letter: {
		name: VN.T('Torn Letter', 'จดหมายฉีกขาด'),
		icon: 'letter.svg',
		desc: VN.T(
			'Half of a letter, torn along the fold. It mentions "the rain will wash the rest away" and is signed with a single initial: M.',
			'จดหมายครึ่งฉบับที่ถูกฉีกตามรอยพับ มีข้อความว่า "ฝนจะชะล้างส่วนที่เหลือไปเอง" ลงชื่อด้วยอักษรตัวเดียวว่า M'
		)
	},
	key: {
		name: VN.T('Brass Key', 'กุญแจทองเหลือง'),
		icon: 'key.svg',
		desc: VN.T(
			'A small brass key, worn smooth. The tag reads "East door".',
			'กุญแจทองเหลืองดอกเล็กที่สึกเรียบ ป้ายติดอยู่เขียนว่า "ประตูทิศตะวันออก"'
		)
	}
};

/* ---------------------------------------------------------------------------
 * LOCATIONS  (one room = one background + hot spots + exits)
 *
 * hotspot fields
 *   id, name            unique id and the label shown on hover
 *   x, y, w, h          position and size in PERCENT of the screen (0-100)
 *   type                'object' (default) or 'person' (used by the Talk command)
 *   sprite              optional picture drawn inside the hot spot, e.g. 'kai/normal.svg'
 *                       (a file in assets/characters/)
 *   examine             lines shown when the player picks Examine
 *   again               lines shown on later examinations (optional)
 *   talk                lines shown when the player picks Talk (optional)
 *   gives               item id handed over the first time it is examined
 *   sets                flag name set the first time it is examined
 *   present             { itemId: [lines] } reaction when that item is presented
 *   presentSets         { itemId: 'flagName' } flag set when that item is presented
 *   jump                script label to jump to (leaves the investigation)
 *
 * exits: where the Move command can go.
 *   to          location id        label   button text
 *   needsFlag   exit stays locked until this flag exists (optional)
 *   lockedText  what the player reads while it is locked
 * ------------------------------------------------------------------------- */
VN.LOCATIONS = {
	study: {
		name: VN.T('The Study', 'ห้องทำงาน'),
		scene: 'study.svg',
		hotspots: [
			{
				id: 'desk', name: VN.T('Desk', 'โต๊ะทำงาน'),
				x: 40, y: 66, w: 34, h: 16,
				examine: [
					VN.T('A heavy oak desk. One drawer is slightly open.', 'โต๊ะไม้โอ๊กตัวหนัก ลิ้นชักหนึ่งเปิดแง้มอยู่'),
					VN.T('Inside the drawer, half of a letter. It has been torn on purpose.', 'ในลิ้นชักมีจดหมายครึ่งฉบับ ถูกฉีกอย่างตั้งใจ')
				],
				again: [VN.T('Nothing else in the drawer.', 'ในลิ้นชักไม่มีอะไรอีกแล้ว')],
				gives: 'letter'
			},
			{
				id: 'shelf', name: VN.T('Bookshelf', 'ชั้นหนังสือ'),
				x: 7, y: 12, w: 20, h: 55,
				examine: [
					VN.T('Rows of old books, all dusty except one gap on the third shelf.', 'หนังสือเก่าเรียงรายเต็มไปด้วยฝุ่น ยกเว้นช่องว่างหนึ่งช่องบนชั้นที่สาม'),
					VN.T('Behind the gap, taped to the wood: a brass key.', 'ด้านหลังช่องว่างมีกุญแจทองเหลืองแปะติดไว้กับไม้')
				],
				again: [VN.T('Just books.', 'มีแต่หนังสือ')],
				gives: 'key'
			},
			{
				id: 'window', name: VN.T('Window', 'หน้าต่าง'),
				x: 40, y: 20, w: 20, h: 33,
				examine: [VN.T('Grey clouds are gathering. It looks like rain.', 'เมฆสีเทาก่อตัวขึ้น ท่าทางฝนกำลังจะตก')]
			},
			{
				id: 'kai', type: 'person', name: 'Kai', sprite: 'kai/normal.svg',
				x: 76, y: 20, w: 11, h: 50,
				examine: [VN.T('Kai keeps glancing at the door.', 'ไคชำเลืองมองประตูอยู่ตลอดเวลา')],
				talk: [
					VN.T('"Find what you need and let\'s go. I don\'t like this place."', '"หาของที่ต้องการให้เจอแล้วไปกันเถอะ ฉันไม่ชอบที่นี่เลย"')
				],
				present: {
					letter: [VN.T('"Where did you get that?! ...Never mind. Put it away."', '"ไปเอามาจากไหน?! ...ช่างเถอะ เก็บไว้เถอะ"')]
				}
			},
			{
				id: 'door', name: VN.T('Door', 'ประตู'),
				x: 88, y: 18, w: 10, h: 62,
				examine: [VN.T('The door to the hallway. It is locked. There is a small brass lock.', 'ประตูไปทางเดิน ล็อกอยู่ มีแม่กุญแจทองเหลืองอันเล็ก')],
				present: {
					key: [VN.T('The key turns. The door to the hallway is open now.', 'กุญแจหมุนเข้าที่ ประตูไปทางเดินเปิดออกแล้ว')]
				},
				presentSets: { key: 'unlocked_door' }
			}
		],
		exits: [
			{
				to: 'hallway', label: VN.T('To the Hallway', 'ไปที่ทางเดิน'),
				needsFlag: 'unlocked_door',
				lockedText: VN.T('The door is locked. There is a small brass lock.', 'ประตูล็อกอยู่ มีแม่กุญแจทองเหลืองอันเล็ก')
			}
		]
	},

	hallway: {
		name: VN.T('The Hallway', 'ทางเดิน'),
		scene: 'hallway.svg',
		hotspots: [
			{
				id: 'east_door', name: VN.T('East door', 'ประตูทิศตะวันออก'),
				x: 44, y: 35, w: 12, h: 37,
				examine: [VN.T('A heavy door at the end of the hall. The rain is getting louder behind it.', 'ประตูบานหนักที่ปลายทางเดิน เสียงฝนดังขึ้นเรื่อยๆ จากด้านหลัง')],
				sets: 'saw_east_door'
			}
		],
		exits: [{ to: 'study', label: VN.T('Back to the Study', 'กลับไปห้องทำงาน') }]
	}
};

/* ---------------------------------------------------------------------------
 * INVESTIGATIONS  (what 'investigate <id>' opens)
 *   start      first location
 *   required   items the player must collect before "Leave" is allowed
 *   hint       shown while Leave is locked
 * ------------------------------------------------------------------------- */
VN.INVESTIGATIONS = {
	Study: {
		start: 'study',
		required: ['letter', 'key'],
		hint: VN.T('There is still something you haven\'t found.', 'ยังมีบางอย่างที่คุณยังหาไม่เจอ')
	}
};

/* ---------------------------------------------------------------------------
 * CHAPTERS  (title cards + the Replay list)
 *   label: script label the replay starts from. Leave out for "not written yet".
 * ------------------------------------------------------------------------- */
VN.CHAPTERS = {
	prologue: { list: VN.T('Prologue', 'บทนำ'), title: VN.T('Before the Rain', 'ก่อนฝนตก'), sub: VN.T('Prologue', 'บทนำ'), label: 'Start' },
	act1:     { list: VN.T('Act I', 'องก์ที่ 1') },
	act2:     { list: VN.T('Act II', 'องก์ที่ 2') },
	act3:     { list: VN.T('Act III', 'องก์ที่ 3') },
	act4:     { list: VN.T('Act IV', 'องก์ที่ 4') },
	act5:     { list: VN.T('Act V', 'องก์ที่ 5') },
	epilogue: { list: VN.T('Epilogue', 'บทส่งท้าย') },
	// Not part of the story: always open from Our Memories, listed last
	test:     { list: 'Test', title: 'Test', sub: VN.T('Placeholder scene', 'ฉากทดสอบ'), label: 'TestStart', always: true }
};

/* ---------------------------------------------------------------------------
 * CUTSCENES  (Our Memories > Cutscene grid). Files live in assets/gallery/
 * Unlock one from the script with:  'memory cutscene cg_1'
 * ------------------------------------------------------------------------- */
VN.CUTSCENES = {
	cg_1: { file: 'cg_1.svg', title: VN.T('The Torn Letter', 'จดหมายที่ถูกฉีก') },
	cg_2: { file: 'cg_2.svg', title: VN.T('Rain at the East Door', 'ฝนที่ประตูทิศตะวันออก') }
};

/* ---------------------------------------------------------------------------
 * UI strings that are not story text
 * ------------------------------------------------------------------------- */
VN.UI = {
	cwTitle:    VN.T('Content Warning', 'คำเตือนเนื้อหา'),
	cwBody:     VN.T('This story contains self-harm, suicidal thoughts and smoking. Please take care of yourself while reading. If it feels like too much, you can stop at any time.',
	                 'เรื่องนี้มีเนื้อหาเกี่ยวกับการทำร้ายตัวเอง ความคิดอยากตาย และการสูบบุหรี่ โปรดดูแลตัวเองระหว่างอ่าน หากรู้สึกหนักเกินไป หยุดอ่านเมื่อไหร่ก็ได้'),
	cwContinue: VN.T('Continue', 'อ่านต่อ'),
	cwBack:     VN.T('Back to menu', 'กลับเมนู'),
	title:      VN.T('After Rain', 'After Rain'),   // game title on the main menu
	newStory:   VN.T('New Story', 'เริ่มเรื่องใหม่'),
	continue_:  VN.T('Continue', 'เล่นต่อ'),
	memories:   VN.T('Our Memories', 'ความทรงจำของเรา'),
	settings:   VN.T('Settings', 'ตั้งค่า'),
	replay:     VN.T('Replay', 'ย้อนดู'),
	cutscene:   VN.T('Cutscene', 'ฉากพิเศษ'),
	done:       VN.T('Done', 'เสร็จสิ้น'),
	music:      VN.T('Music', 'เพลง'),
	sfx:        VN.T('Sound Effect', 'เสียงเอฟเฟกต์'),
	ambient:    VN.T('Ambient Noise', 'เสียงบรรยากาศ'),
	language:   VN.T('Language', 'ภาษา'),
	items:      VN.T('Items', 'ไอเทม'),
	itemsTitle: VN.T('Evidence & Items', 'หลักฐานและไอเทม'),
	noItems:    VN.T('You have not collected anything yet.', 'ยังไม่ได้เก็บอะไรเลย'),
	locked:     VN.T('Locked', 'ยังล็อกอยู่'),
	obtained:   VN.T('Obtained', 'ได้รับ'),
	examine:    VN.T('Examine', 'ตรวจสอบ'),
	move:       VN.T('Move', 'เคลื่อนที่'),
	talk:       VN.T('Talk', 'พูดคุย'),
	present:    VN.T('Present', 'ยื่นหลักฐาน'),
	leave:      VN.T('Leave', 'ออก'),
	close:      VN.T('Close', 'ปิด'),
	nothing:    VN.T('Nothing special here.', 'ไม่มีอะไรน่าสนใจ'),
	noTalk:     VN.T('There is no one to talk to.', 'ไม่มีใครให้พูดคุยด้วย'),
	noRelevant: VN.T('That doesn\'t seem relevant.', 'ดูเหมือนจะไม่เกี่ยวข้อง'),
	pickItem:   VN.T('Choose an item to present, then click on the target.', 'เลือกไอเทมที่จะยื่น แล้วคลิกที่เป้าหมาย'),
	pickSpot:   VN.T('Click something in the room.', 'คลิกสิ่งของในห้อง'),
	pickTalk:   VN.T('Click a person to talk to.', 'คลิกที่คนที่ต้องการพูดคุย'),
	pickExit:   VN.T('Where to?', 'จะไปที่ไหน?'),
	empty:      VN.T('(empty)', '(ว่าง)'),
	// Load screen
	loadTitle:  VN.T('Load', 'โหลด'),
	back:       VN.T('Back', 'ย้อนกลับ'),
	saves:      VN.T('Saves', 'เซฟ'),
	autosaves:  VN.T('Auto-saves', 'ออโต้เซฟ'),
	noSaves:    VN.T('No saved games', 'ยังไม่มีเกมที่บันทึกไว้'),
	pickSave:   VN.T('Choose a save.', 'เลือกไฟล์เซฟ'),
	loadBtn:    VN.T('Load', 'โหลด'),
	deleteBtn:  VN.T('Delete', 'ลบ'),
	confirmDelete: VN.T('Delete this save?', 'ลบไฟล์เซฟนี้?'),
	yes:        VN.T('Yes', 'ใช่'),
	no:         VN.T('No', 'ไม่'),
	deleteNote: VN.T('Deleting asks for confirmation.', 'การลบจะมีการยืนยันก่อน'),
	autoSpeed:  VN.T('Auto Speed', 'ความเร็วอัตโนมัติ'),
	textSpeed:  VN.T('Text Speed', 'ความเร็วข้อความ')
};
