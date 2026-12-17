'use strict';
/* global monogatari, Monogatari, VN */

/**
 * =============================================================================
 * systems.js — the game systems added on top of Monogatari
 *
 *   1. Items / evidence screen          (quick-menu button "Items")
 *   2. Room investigation               (script line:  'investigate Study')
 *   3. Chapter title cards              (script line:  'chapter prologue')
 *   4. Our Memories (replay + cutscenes) (script line: 'memory chapter prologue'
 *                                                   or 'memory cutscene cg_1')
 *   5. Main-menu Continue button + Thai/English switch
 *
 * You normally do not need to edit this file: content lives in data.js and the
 * story lives in script.js.
 * =============================================================================
 **/

(function () {

	const UI = VN.UI;

	// extra UX styles (Skip highlight, shortcut hint) live in style/ux.css
	(function () {
		const l = document.createElement('link');
		l.rel = 'stylesheet'; l.href = './style/ux.css';
		document.head.appendChild(l);
	})();
	const layerId = 'vn-layer';

	/* -----------------------------------------------------------------------
	 * Small helpers
	 * --------------------------------------------------------------------- */
	function h (tag, props, children) {
		const node = document.createElement(tag);
		Object.keys(props || {}).forEach((k) => {
			if (k === 'class') node.className = props[k];
			else if (k === 'text') node.textContent = props[k];
			else if (k === 'html') node.innerHTML = props[k];
			else if (k.startsWith('on')) node.addEventListener(k.slice(2), props[k]);
			else node.setAttribute(k, props[k]);
		});
		(children || []).forEach((c) => c && node.appendChild(c));
		return node;
	}

	function layer () {
		let l = document.getElementById(layerId);
		if (!l) {
			l = h('div', { id: layerId });
			(document.getElementById('monogatari') || document.body).appendChild(l);
		}
		return l;
	}

	function wavy (width) {
		// the hand-drawn looking wavy rule used under titles
		const pts = [];
		for (let x = 0; x <= width; x += 6) {
			pts.push(x + ',' + (6 + Math.sin(x / 7) * 2.2 + Math.sin(x / 3.1) * 0.8).toFixed(1));
		}
		return '<svg class="vn-wavy" width="' + width + '" height="12" viewBox="0 0 ' + width +
			' 12" aria-hidden="true"><polyline points="' + pts.join(' ') +
			'" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
	}
	VN.wavy = wavy;

	// Pause the story while one of our overlays is open (counted, so nesting works)
	let blocks = 0;
	let onBlockHook = null;   // set by the Skip/Auto section: stops fast-forward when an overlay opens
	function block () { blocks++; monogatari.global('block', true); if (blocks === 1 && onBlockHook) onBlockHook(); }
	function unblock () { blocks = Math.max(0, blocks - 1); if (blocks === 0) monogatari.global('block', false); }

	/* -----------------------------------------------------------------------
	 * Game state kept INSIDE every save file (inventory + story flags)
	 * --------------------------------------------------------------------- */
	const inventory = () => (monogatari.storage('inventory') || []).slice();
	// NOTE: flags are an ARRAY of names (the engine deep-merges objects when it
	// resets / loads a game, which would leak flags between saves; arrays are replaced)
	const flags = () => (monogatari.storage('flags') || []).slice();
	const hasItem = (id) => inventory().indexOf(id) > -1;
	const hasFlag = (name) => flags().indexOf(name) > -1;

	function setFlag (name) {
		if (!hasFlag(name)) monogatari.storage({ flags: flags().concat(name) });
	}
	function addItem (id) {
		if (!VN.ITEMS[id] || hasItem(id)) return false;
		monogatari.storage({ inventory: inventory().concat(id) });
		return true;
	}
	function removeItem (id) {
		monogatari.storage({ inventory: inventory().filter((i) => i !== id) });
	}
	VN.api = { inventory, hasItem, addItem, removeItem, setFlag, hasFlag };

	function toast (text) {
		const t = h('div', { class: 'vn-toast', text: text });
		layer().appendChild(t);
		setTimeout(() => t.classList.add('out'), 2200);
		setTimeout(() => t.remove(), 2800);
	}

	/* -----------------------------------------------------------------------
	 * Memories (kept across playthroughs, NOT inside a save file)
	 * --------------------------------------------------------------------- */
	const memKey = () => 'vn_memories_' + monogatari.setting('Name');
	function memories () {
		try { return JSON.parse(localStorage.getItem(memKey())) || { chapters: {}, cutscenes: {} }; }
		catch (e) { return { chapters: {}, cutscenes: {} }; }
	}
	function unlockMemory (kind, id) {
		const m = memories(); m[kind][id] = true;
		try { localStorage.setItem(memKey(), JSON.stringify(m)); } catch (e) { /* storage not available */ }
	}


	/* -----------------------------------------------------------------------
	 * Story helpers (used by js/story.js)
	 * ----------------------------------------------------------------------- */
	// Dialogue / narration with Thai + English side by side
	VN.say = (who, en, th) => who + ' ' + VN.T(en, th);
	VN.narr = (en, th) => VN.T(en, th);

	/* stage({ left: 'aoi', center: null, right: 'kai:happy' })
	 * Puts exactly those characters on stage: listed characters are shown in
	 * their slot (optional ':expression'), everyone else is hidden.
	 * It just builds a script line:  'stage left=aoi center=- right=kai:happy'   */
	VN.stage = function (cast) {
		cast = cast || {};
		return 'stage ' + ['left', 'center', 'right'].map((slot) => slot + '=' + (cast[slot] || '-')).join(' ');
	};

	const stageLog = {};   // remembers what each stage line did, so Back can undo it

	class Stage extends Monogatari.Action {
		static matchString ([action]) { return action === 'stage'; }
		constructor (parts) {
			super();
			this.cast = {};
			parts.slice(1).forEach((p) => {
				const kv = p.split('=');
				if (kv[1] && kv[1] !== '-') this.cast[kv[0]] = kv[1];
			});
		}
		key () { return this.engine.state('label') + ':' + this.engine.state('step'); }
		plan () {
			const shown = {};
			document.querySelectorAll('game-screen [data-character]').forEach((el) => {
				if (el.getAttribute('data-visibility') === 'invisible') return;
				shown[el.getAttribute('data-character')] = {
					slot: el.getAttribute('data-position') || 'center', sprite: el.getAttribute('data-sprite')
				};
			});
			const want = {};
			const ops = [];
			Object.keys(this.cast).forEach((slot) => {
				const bits = this.cast[slot].split(':');
				const id = bits[0];
				const c = this.engine.character(id);
				if (!c) { console.error('stage: unknown character "' + id + '"'); return; }
				const sprite = bits[1] || Object.keys(c.sprites || {})[0] || 'normal';
				want[id] = true;
				if (!shown[id] || shown[id].slot !== slot || shown[id].sprite !== sprite) {
					ops.push('show character ' + id + ' ' + sprite + ' at ' + slot + ' with fadeIn');
				}
			});
			Object.keys(shown).forEach((id) => { if (!want[id]) ops.unshift('hide character ' + id + ' with fadeOut'); });
			return ops;
		}
		runOps (ops, cycle) {
			return ops.reduce((chain, stmt) => chain.then(() => {
				const a = this.engine.prepareAction(stmt, { cycle: cycle });
				if (!a) return null;
				if (cycle === 'Application') return a.willApply().then(() => a.apply(false)).then(() => a.didApply());
				return a.willRevert().then(() => a.revert()).then(() => a.didRevert());
			}).catch((e) => console.warn('stage:', e)), Promise.resolve());
		}
		apply () {
			const ops = this.plan();
			stageLog[this.key()] = ops;
			return this.runOps(ops, 'Application');
		}
		didApply () { return Promise.resolve({ advance: true }); }
		willRevert () { return Promise.resolve(); }
		revert () {
			const ops = (stageLog[this.key()] || []).slice().reverse();
			return this.runOps(ops, 'Reversal');
		}
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	Stage.id = 'Stage';
	monogatari.registerAction(Stage);

	/* =======================================================================
	 * 1. ITEMS SCREEN  (Court-Record style)
	 *    openItems({ present: fn })  -> with `present`, picking an item calls fn(id)
	 * ===================================================================== */
	let itemsPanel = null;

	function closeItems () {
		if (!itemsPanel) return;
		itemsPanel.remove(); itemsPanel = null; unblock();
	}

	function openItems (opts) {
		if (itemsPanel) return;
		opts = opts || {};
		block();
		const ids = inventory();
		let selected = ids[0] || null;

		const list = h('div', { class: 'vn-items-list', role: 'listbox' });
		const detail = h('div', { class: 'vn-items-detail' });
		const actions = h('div', { class: 'vn-items-actions' });

		function renderDetail () {
			detail.innerHTML = '';
			actions.innerHTML = '';
			if (!selected) {
				detail.appendChild(h('p', { class: 'vn-muted', text: UI.noItems }));
				return;
			}
			const it = VN.ITEMS[selected];
			detail.appendChild(h('img', { class: 'vn-items-big', src: 'assets/ui/items/' + it.icon, alt: '' }));
			detail.appendChild(h('h3', { text: it.name }));
			detail.appendChild(h('p', { text: it.desc }));
			if (opts.present) {
				actions.appendChild(h('button', {
					class: 'vn-btn', type: 'button', text: '[ ' + UI.present + ' ]',
					onclick: () => { const id = selected; closeItems(); opts.present(id); }
				}));
			}
		}

		function renderList () {
			list.innerHTML = '';
			if (!ids.length) list.appendChild(h('p', { class: 'vn-muted', text: UI.empty }));
			ids.forEach((id) => {
				const it = VN.ITEMS[id];
				const b = h('button', {
					class: 'vn-item' + (id === selected ? ' selected' : ''), type: 'button', role: 'option',
					'aria-selected': id === selected ? 'true' : 'false',
					onclick: () => { selected = id; renderList(); renderDetail(); }
				}, [
					h('img', { src: 'assets/ui/items/' + it.icon, alt: '' }),
					h('span', { text: it.name })
				]);
				list.appendChild(b);
			});
		}

		renderList(); renderDetail();

		itemsPanel = h('div', { class: 'vn-panel vn-items', role: 'dialog', 'aria-label': UI.itemsTitle }, [
			h('div', { class: 'vn-corner tl' }), h('div', { class: 'vn-corner br' }),
			h('h2', { class: 'vn-title', text: '[ ' + UI.itemsTitle + ' ]' }),
			h('div', { class: 'vn-items-body' }, [list, h('div', { class: 'vn-items-right' }, [detail, actions])]),
			h('button', { class: 'vn-btn vn-done', type: 'button', text: '[ ' + UI.close + ' ]', onclick: closeItems })
		]);
		layer().appendChild(itemsPanel);
	}
	VN.openItems = openItems;

	/* Quick-menu button (works in the story as well as in investigations) */
	(function () {
		const qm = (monogatari.configuration('quick-menu') || {}).buttons || [];
		const at = qm.findIndex((b) => b.string === 'AutoPlay');
		const buttons = qm.slice();
		buttons.forEach((b) => { if (b.string === 'Load') b.data = { action: 'vn-load' }; });
		buttons.splice(at > -1 ? at : buttons.length, 0, {
			string: 'Items', icon: 'fas fa-briefcase', data: { action: 'vn-items' }
		});
		// no Skip button (the engine's built-in one is disabled)
		const without = buttons.filter((b) => b.string !== 'Skip');
		monogatari.configuration('quick-menu', { buttons: without });
	})();
	monogatari.registerListener('vn-items', { callback: () => openItems() });

	/* =======================================================================
	 * 2. INVESTIGATION  — script line:  'investigate Study'
	 * ===================================================================== */
	function runInvestigation (id) {
		const cfg = VN.INVESTIGATIONS[id];
		if (!cfg) { console.error('Unknown investigation: ' + id); return Promise.resolve({}); }

		return new Promise((resolve) => {
			block();
			let locId = cfg.start;
			let mode = 'examine';
			let busy = false;
			let lines = [], lineIndex = 0, onLinesDone = null;

			const bg = h('img', { class: 'vn-inv-bg', alt: '' });
			const spots = h('div', { class: 'vn-inv-spots' });
			const place = h('div', { class: 'vn-inv-place' });
			const say = h('div', { class: 'vn-inv-say', 'aria-live': 'polite' });
			const sayText = h('p', { class: 'vn-inv-text' });
			const sayNext = h('span', { class: 'vn-inv-next', text: '▼', 'aria-hidden': 'true' });
			const choices = h('div', { class: 'vn-inv-choices' });
			say.appendChild(sayText); say.appendChild(sayNext); say.appendChild(choices);

			const cmds = h('div', { class: 'vn-inv-cmds', role: 'toolbar' });
			const cmdButtons = {};
			[['examine', UI.examine], ['talk', UI.talk]].forEach((c) => {
				const b = h('button', {
					class: 'vn-cmd', type: 'button', 'data-cmd': c[0], text: c[1],
					onclick: () => setMode(c[0])
				});
				cmdButtons[c[0]] = b; cmds.appendChild(b);
			});
			const itemsBtn = h('button', { class: 'vn-cmd', type: 'button', text: UI.items, onclick: () => openItems() });
			const leaveBtn = h('button', { class: 'vn-cmd vn-leave', type: 'button', text: UI.leave, onclick: tryLeave });
			cmds.appendChild(itemsBtn); cmds.appendChild(leaveBtn);

			const root = h('div', { class: 'vn-invest', role: 'application' }, [bg, spots, place, say, cmds]);
			layer().appendChild(root);

			let presenting = null; // item id waiting for a target

			function loc () { return VN.LOCATIONS[locId]; }

			function showLines (arr, done) {
				lines = arr.slice(); lineIndex = 0; onLinesDone = done || null;
				choices.innerHTML = ''; busy = true; root.classList.add('talking');
				nextLine();
			}
			function nextLine () {
				if (lineIndex >= lines.length) {
					busy = false; root.classList.remove('talking');
					const cb = onLinesDone; onLinesDone = null; lines = [];
					if (cb) cb();
					return;
				}
				sayText.textContent = lines[lineIndex++];
				sayNext.style.visibility = 'visible';
			}
			function say1 (text) { choices.innerHTML = ''; busy = false; root.classList.remove('talking'); sayText.textContent = text; sayNext.style.visibility = 'hidden'; }

			function hint () {
				if (mode === 'present' && presenting) return VN.T('Present ', 'ยื่น ') + VN.ITEMS[presenting].name + VN.T(' to…', ' ให้กับ…');
				return { examine: UI.pickSpot, move: UI.pickExit, talk: UI.pickTalk, present: UI.pickItem }[mode];
			}

			function setMode (m) {
				if (busy) return;
				mode = m; presenting = null;
				Object.keys(cmdButtons).forEach((k) => cmdButtons[k].classList.toggle('active', k === m));
				root.setAttribute('data-mode', m);
				if (m === 'move') { showExits(); return; }
				if (m === 'present') {
					if (!inventory().length) { say1(UI.noItems); return; }
					say1(UI.pickItem);
					openItems({ present: (itemId) => { presenting = itemId; say1(hint()); } });
					return;
				}
				say1(hint());
			}

			function render () {
				const L = loc();
				bg.setAttribute('src', 'assets/scenes/' + L.scene);
				place.textContent = '[ ' + L.name + ' ]';
				spots.innerHTML = '';
				L.hotspots.forEach((s) => {
					const b = h('button', {
						class: 'vn-spot' + (s.type === 'person' ? ' person' : ''), type: 'button',
						'aria-label': s.name,
						style: 'left:' + s.x + '%;top:' + s.y + '%;width:' + s.w + '%;height:' + s.h + '%',
						onclick: () => onSpot(s)
					}, [s.sprite ? h('img', { class: 'vn-spot-person', src: 'assets/characters/' + s.sprite, alt: '' }) : null, h('span', { class: 'vn-spot-label', text: s.name })]);
					spots.appendChild(b);
				});
				updateLeave();
			}

			function missing () { return []; }   // leaving is always allowed
			function updateLeave () { leaveBtn.classList.toggle('locked', missing().length > 0); }

			function exitLocked (e) { return e.needsFlag && !hasFlag(e.needsFlag); }

			function showExits () {
				choices.innerHTML = ''; sayText.textContent = UI.pickExit; sayNext.style.visibility = 'hidden';
				(loc().exits || []).forEach((e) => {
					choices.appendChild(h('button', {
						class: 'vn-cmd vn-exit' + (exitLocked(e) ? ' locked' : ''), type: 'button', text: e.label,
						onclick: () => {
							if (exitLocked(e)) { showLines([e.lockedText || UI.locked], () => { showExits(); }); return; }
							locId = e.to; render(); setMode('examine');
						}
					}));
				});
				if (!(loc().exits || []).length) say1(UI.nothing);
			}

			function onSpot (s) {
				if (busy) return;
				const key = 'ex_' + locId + '_' + s.id;
				if (mode === 'present') {
					if (!presenting) { say1(UI.pickItem); return; }
					const item = presenting; presenting = null;
					const reply = s.present && s.present[item];
					if (reply) {
						showLines(reply, () => {
							if (s.presentSets && s.presentSets[item]) setFlag(s.presentSets[item]);
							setMode('examine');
						});
					} else { showLines([UI.noRelevant], () => setMode('examine')); }
					return;
				}
				if (mode === 'talk') {
					showLines(s.talk || [s.type === 'person' ? UI.nothing : UI.noTalk], () => setMode('talk'));
					return;
				}
				if (mode === 'move') { return; }
				// examine
				const first = !hasFlag(key);
				const text = (first || !s.again) ? (s.examine || [UI.nothing]) : s.again;
				showLines(text, () => {
					if (first) {
						setFlag(key);
						if (s.sets) setFlag(s.sets);
						if (s.gives && addItem(s.gives)) toast(UI.obtained + ': ' + VN.ITEMS[s.gives].name);
					}
					updateLeave();
					if (s.jump) { finish(s.jump); }
				});
			}

			function tryLeave () {
				if (busy) return;
				const m = missing();
				if (m.length) { showLines([cfg.hint || UI.nothing], () => say1(hint())); return; }
				finish();
			}

			function finish (jumpLabel) {
				document.removeEventListener('keydown', onKey);
				root.remove(); unblock();
				resolve({ jump: jumpLabel });
			}

			function advance () { if (busy) nextLine(); }
			root.addEventListener('click', (e) => {
				if (busy && !e.target.closest('.vn-cmd')) { e.stopPropagation(); advance(); }
			}, true);
			function onKey (e) {
				if (itemsPanel) return;
				if (busy && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); e.stopPropagation(); advance(); }
			}
			document.addEventListener('keydown', onKey, true);

			render(); setMode('examine');
		});
	}

	/* The 'investigate <id>' script action */
	class Investigate extends Monogatari.Action {
		static matchString ([action]) { return action === 'investigate'; }
		constructor ([action, id]) { super(); this.id = id; }
		apply () {
			return runInvestigation(this.id).then((r) => { this.result = r || {}; });
		}
		didApply () {
			if (this.result && this.result.jump) {
				this.engine.run('jump ' + this.result.jump, false);
				return Promise.resolve({ advance: false });
			}
			return Promise.resolve({ advance: true });
		}
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	Investigate.id = 'Investigate';
	monogatari.registerAction(Investigate);

	/* 'item add letter'  /  'item remove letter' */
	class ItemAction extends Monogatari.Action {
		static matchString ([action]) { return action === 'item'; }
		constructor ([action, verb, id]) { super(); this.verb = verb; this.itemId = id; }
		apply () {
			if (this.verb === 'add') { this.added = addItem(this.itemId); if (this.added) toast(UI.obtained + ': ' + VN.ITEMS[this.itemId].name); }
			else if (this.verb === 'remove') { this.had = hasItem(this.itemId); removeItem(this.itemId); }
			return Promise.resolve();
		}
		didApply () { return Promise.resolve({ advance: true }); }
		revert () {
			if (this.verb === 'add' && this.added) removeItem(this.itemId);
			if (this.verb === 'remove' && this.had) addItem(this.itemId);
			return Promise.resolve();
		}
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	ItemAction.id = 'ItemAction';
	monogatari.registerAction(ItemAction);

	/* 'flag set door_open' */
	class FlagAction extends Monogatari.Action {
		static matchString ([action]) { return action === 'flag'; }
		constructor ([action, verb, name]) { super(); this.name = name; }
		apply () { setFlag(this.name); return Promise.resolve(); }
		didApply () { return Promise.resolve({ advance: true }); }
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	FlagAction.id = 'FlagAction';
	monogatari.registerAction(FlagAction);

	/* =======================================================================
	 * 3. CHAPTER TITLE CARD — 'chapter prologue'
	 * ===================================================================== */
	function showChapterCard (id) {
		const c = VN.CHAPTERS[id];
		if (!c || !c.title) return Promise.resolve();
		return new Promise((resolve) => {
			block();
			const card = h('div', { class: 'vn-chapter' }, [
				h('div', { class: 'vn-chapter-inner' }, [
					h('h1', { text: '[ ' + c.title + ' ]' }),
					h('div', { html: wavy(300) }),
					h('small', { text: c.sub || '' })
				])
			]);
			layer().appendChild(card);
			requestAnimationFrame(() => card.classList.add('in'));
			let ended = false;
			function end () {
				if (ended) return; ended = true;
				card.classList.remove('in'); card.classList.add('out');
				setTimeout(() => { card.remove(); unblock(); resolve(); }, 700);
			}
			card.addEventListener('click', end);
			setTimeout(end, 3200);
		});
	}

	class ChapterAction extends Monogatari.Action {
		static matchString ([action]) { return action === 'chapter'; }
		constructor ([action, id]) { super(); this.chapterId = id; }
		apply () { unlockMemory('chapters', this.chapterId); return showChapterCard(this.chapterId); }
		didApply () { return Promise.resolve({ advance: true }); }
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	ChapterAction.id = 'ChapterAction';
	monogatari.registerAction(ChapterAction);


	/* =======================================================================
	 * CONTENT WARNING — 'warning' (shown once per browser, before the story)
	 * ===================================================================== */
	function showWarning () {
		// shown on every New Story; skipped only when replaying from Our Memories
		if (VN.skipWarning) { VN.skipWarning = false; return Promise.resolve(true); }
		return new Promise((resolve) => {
			block();
			const done = (go) => {
				card.classList.remove('in'); card.classList.add('out');
				setTimeout(() => { card.remove(); unblock(); resolve(go); }, 500);
			};
			const card = h('div', { class: 'vn-chapter vn-warning' }, [
				h('div', { class: 'vn-chapter-inner' }, [
					h('h1', { text: '[ ' + VN.UI.cwTitle + ' ]' }),
					h('div', { html: wavy(300) }),
					h('p', { text: VN.UI.cwBody }),
					h('div', { class: 'vn-warning-btns' }, [
						h('button', { type: 'button', class: 'vn-btn', text: '[ ' + VN.UI.cwContinue + ' ]',
							onclick: () => done(true) }),
						h('button', { type: 'button', class: 'vn-btn', text: '[ ' + VN.UI.cwBack + ' ]', onclick: () => done(false) })
					])
				])
			]);
			layer().appendChild(card);
			requestAnimationFrame(() => card.classList.add('in'));
		});
	}

	class WarningAction extends Monogatari.Action {
		static matchString ([action]) { return action === 'warning'; }
		constructor () { super(); this.cancelled = false; }
		apply () {
			return showWarning().then((go) => {
				if (!go) { this.cancelled = true; setTimeout(() => monogatari.run('end', false), 50); }
			});
		}
		// when the player chose "Back to menu" the story must not move on
		didApply () { return Promise.resolve({ advance: !this.cancelled }); }
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	WarningAction.id = 'WarningAction';
	monogatari.registerAction(WarningAction);

	/* 'memory chapter prologue' / 'memory cutscene cg_1' */
	class MemoryAction extends Monogatari.Action {
		static matchString ([action]) { return action === 'memory'; }
		constructor ([action, kind, id]) { super(); this.kind = kind === 'cutscene' ? 'cutscenes' : 'chapters'; this.memId = id; }
		apply () {
			unlockMemory(this.kind, this.memId);
			const cs = this.kind === 'cutscenes' && VN.CUTSCENES[this.memId];
			if (cs) toast(VN.T('New memory: ', 'ความทรงจำใหม่: ') + cs.title);
			return Promise.resolve();
		}
		didApply () { return Promise.resolve({ advance: true }); }
		didRevert () { return Promise.resolve({ advance: true, step: true }); }
	}
	MemoryAction.id = 'MemoryAction';
	monogatari.registerAction(MemoryAction);

	/* =======================================================================
	 * 4. OUR MEMORIES screen (opened from the main menu)
	 * ===================================================================== */
	let memPanel = null;

	function closeMemories () { if (memPanel) { memPanel.remove(); memPanel = null; } }

	// a real click on "New Story" always clears the replay flag
	document.addEventListener('click', (e) => {
		if (e.isTrusted && e.target.closest && e.target.closest('[data-action="start"]')) VN.skipWarning = false;
	}, true);

	function startReplay (label) {
		closeMemories();
		monogatari.state({ label: label, step: 0 });
		VN.skipWarning = true;   // no content warning on replays
		const startBtn = document.querySelector('[data-action="start"]');
		if (startBtn) startBtn.click();
	}

	function openMemories () {
		if (memPanel) return;
		const m = memories();
		const replayList = h('div', { class: 'vn-mem-list' });
		Object.keys(VN.CHAPTERS).forEach((id) => {
			const c = VN.CHAPTERS[id];
			const open = !!((m.chapters[id] || c.always) && c.label);
			const b = h('button', {
				class: 'vn-mem-row' + (open ? '' : ' locked'), type: 'button',
				text: open ? c.list : c.list, 'aria-disabled': open ? 'false' : 'true',
				onclick: () => { if (open) startReplay(c.label); }
			});
			replayList.appendChild(b);
		});

		const grid = h('div', { class: 'vn-mem-grid' });
		Object.keys(VN.CUTSCENES).concat(['_', '_', '_', '_']).slice(0, Math.max(6, Object.keys(VN.CUTSCENES).length)).forEach((id) => {
			const cs = VN.CUTSCENES[id];
			const open = !!(cs && m.cutscenes[id]);
			const tile = h('button', {
				class: 'vn-mem-tile' + (open ? '' : ' locked'), type: 'button',
				'aria-label': open ? cs.title : UI.locked,
				onclick: () => { if (open) viewCutscene(cs); }
			});
			if (open) tile.appendChild(h('img', { src: 'assets/gallery/' + cs.file, alt: cs.title }));
			grid.appendChild(tile);
		});

		memPanel = h('div', { class: 'vn-panel vn-memories', role: 'dialog', 'aria-label': UI.memories }, [
			h('div', { class: 'vn-corner tl' }), h('div', { class: 'vn-corner br' }),
			h('h2', { class: 'vn-title', text: UI.memories }),
			h('div', { class: 'vn-mem-cols' }, [
				h('div', { class: 'vn-mem-col left' }, [h('h3', { text: UI.replay }), replayList]),
				h('div', { class: 'vn-mem-col right' }, [h('h3', { text: UI.cutscene }), grid])
			]),
			h('button', { class: 'vn-btn vn-done', type: 'button', text: '[ ' + UI.done + ' ]', onclick: closeMemories })
		]);
		layer().appendChild(memPanel);
	}

	function viewCutscene (cs) {
		const box = h('div', { class: 'vn-lightbox', onclick: () => box.remove() }, [
			h('img', { src: 'assets/gallery/' + cs.file, alt: cs.title }),
			h('p', { text: cs.title })
		]);
		layer().appendChild(box);
	}

	monogatari.registerListener('vn-memories', { callback: openMemories });

	/* =======================================================================
	 * 4b. LOAD screen (grid of saves + detail panel). Used by the main menu and
	 *     by the quick-menu Load button.
	 * ===================================================================== */
	let loadPanel = null;
	function closeLoad () { if (loadPanel) { loadPanel.remove(); loadPanel = null; unblock(); } }

	function fmtDate (t) {
		if (!t) return '';
		try { return new Date(t).toLocaleString(VN.lang === 'Thai' ? 'th-TH' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' }); }
		catch (e) { return new Date(t).toLocaleString(); }
	}
	function sceneUrl (id) {
		if (!id) return '';
		try { const f = monogatari.asset('scenes', id); return f ? 'assets/scenes/' + f : ''; } catch (e) { return ''; }
	}

	function openLoad () {
		if (loadPanel) return;
		block();   // Auto / Skip must not run behind the Load panel
		let tab = 'manual';
		let saves = [];
		let selected = null;
		let confirming = false;

		const tabs = h('div', { class: 'vn-tabs', role: 'tablist' });
		const grid = h('div', { class: 'vn-load-grid' });
		const side = h('div', { class: 'vn-load-side' });
		const note = h('p', { class: 'vn-muted vn-load-note', text: UI.deleteNote });

		function visible () { return saves.filter((x) => (tab === 'auto') === x.auto); }

		function thumb (sv, cls) {
			const d = h('div', { class: cls });
			const u = sceneUrl(sv.image);
			if (u) d.appendChild(h('img', { src: u, alt: '' }));
			return d;
		}

		function renderTabs () {
			tabs.innerHTML = '';
			[['manual', UI.saves], ['auto', UI.autosaves]].forEach((t) => {
				tabs.appendChild(h('button', {
					class: 'vn-tab' + (tab === t[0] ? ' on' : ''), type: 'button', role: 'tab',
					'aria-selected': tab === t[0] ? 'true' : 'false', text: t[1],
					onclick: () => { tab = t[0]; selected = null; confirming = false; renderAll(); }
				}));
			});
		}

		function renderGrid () {
			grid.innerHTML = '';
			const list = visible();
			if (!list.length) { grid.appendChild(h('p', { class: 'vn-muted', text: UI.noSaves })); return; }
			list.forEach((sv) => {
				grid.appendChild(h('button', {
					class: 'vn-slot' + (selected && selected.key === sv.key ? ' selected' : ''), type: 'button',
					onclick: () => { selected = sv; confirming = false; renderGrid(); renderSide(); }
				}, [
					thumb(sv, 'vn-slot-thumb'),
					h('strong', { text: sv.name }),
					h('small', { text: fmtDate(sv.time) })
				]));
			});
		}

		function renderSide () {
			side.innerHTML = '';
			if (!selected) { side.appendChild(h('p', { class: 'vn-muted', text: UI.pickSave })); return; }
			const sv = selected;
			side.appendChild(thumb(sv, 'vn-side-thumb'));
			side.appendChild(h('h3', { text: sv.name }));
			side.appendChild(h('p', { class: 'vn-muted', text: fmtDate(sv.time) + (sv.label ? ' · ' + sv.label + (sv.step !== undefined ? ' #' + sv.step : '') : '') }));
			if (!confirming) {
				side.appendChild(h('button', { class: 'vn-wide primary', type: 'button', text: UI.loadBtn, onclick: () => { closeLoad(); monogatari.loadFromSlot(sv.key); } }));
				side.appendChild(h('button', { class: 'vn-wide', type: 'button', text: UI.deleteBtn, onclick: () => { confirming = true; renderSide(); } }));
			} else {
				side.appendChild(h('p', { text: UI.confirmDelete }));
				side.appendChild(h('button', { class: 'vn-wide primary', type: 'button', text: UI.yes, onclick: () => {
					Promise.resolve(monogatari.Storage.remove(sv.key)).then(() => {
						saves = saves.filter((x) => x.key !== sv.key); selected = null; confirming = false;
						renderAll(); refreshContinue();
					});
				} }));
				side.appendChild(h('button', { class: 'vn-wide', type: 'button', text: UI.no, onclick: () => { confirming = false; renderSide(); } }));
			}
		}

		function renderAll () { renderTabs(); renderGrid(); renderSide(); }

		loadPanel = h('div', { class: 'vn-panel vn-load', role: 'dialog', 'aria-label': UI.loadTitle }, [
			h('div', { class: 'vn-corner tl' }), h('div', { class: 'vn-corner br' }),
			h('button', { class: 'vn-back', type: 'button', text: '← ' + UI.back, onclick: closeLoad }),
			h('h2', { class: 'vn-title', text: '[ ' + UI.loadTitle + ' ]' }),
			tabs,
			h('div', { class: 'vn-load-body' }, [grid, side]),
			note
		]);
		layer().appendChild(loadPanel);
		renderAll();

		listSaves().then((all) => {
			saves = all;
			selected = visible()[0] || null;
			if (!selected && saves.length) { tab = saves[0].auto ? 'auto' : 'manual'; selected = visible()[0] || null; }
			renderAll();
		});
	}
	monogatari.registerListener('vn-load', { callback: openLoad });

	/* =======================================================================
	 * 5. MAIN MENU  — New Story / Continue / Our Memories / Settings
	 * ===================================================================== */
	monogatari.configuration('main-menu', {
		buttons: [
			{ string: 'NewStory', data: { action: 'start' } },
			{ string: 'ContinueGame', data: { action: 'vn-continue' } },
			{ string: 'Load', data: { action: 'vn-load' } },
			{ string: 'OurMemories', data: { action: 'vn-memories' } },
			{ string: 'Settings', data: { action: 'open-screen', open: 'settings' } }
		]
	});

	// Interface strings for the engine's own components + our menu keys
	monogatari.translation('English', {
		NewStory: UI.newStory, ContinueGame: UI.continue_, OurMemories: UI.memories, Items: UI.items
	});
	if (VN.lang === 'Thai') {
		monogatari.translation('English', {
			Back: 'ย้อนกลับ', Hide: 'ซ่อน', Log: 'บันทึกบทสนทนา', AutoPlay: 'อัตโนมัติ', Save: 'บันทึก',
			Load: 'โหลด', Settings: 'ตั้งค่า', Quit: 'ออก', Skip: 'ข้าม', Items: UI.items, Credits: 'เครดิต',
			SaveInSlot: 'บันทึกในช่อง', LoadSlots: 'เกมที่บันทึกไว้', NoSavedGames: 'ยังไม่มีเกมที่บันทึกไว้'
		});
	}

	// Continue = load the most recent save (manual or auto)
	monogatari.registerListener('vn-continue', {
		callback: () => { latestSave().then((key) => { if (key) monogatari.loadFromSlot(key); }); }
	});

	/* All saves (manual + auto), newest first */
	function listSaves () {
		const manual = monogatari.setting('SaveLabel') + '_';
		const auto = monogatari.setting('AutoSaveLabel') + '_';
		return Promise.resolve(monogatari.Storage.keys()).then((keys) => {
			const mine = (keys || []).filter((k) => String(k).indexOf(manual) === 0 || String(k).indexOf(auto) === 0);
			return Promise.all(mine.map((k) => Promise.resolve(monogatari.Storage.get(k)).then((v) => {
				v = v || {};
				const st = (v.game && v.game.state) || {};
				return {
					key: k, auto: String(k).indexOf(auto) === 0, name: v.name || k,
					time: v.date ? new Date(v.date).getTime() : 0, date: v.date || '',
					image: v.image || '', label: st.label || '', step: st.step
				};
			})));
		}).then((all) => all.sort((a, b) => b.time - a.time)).catch(() => []);
	}
	function latestSave () {
		return listSaves().then((all) => (all.length ? all[0].key : null));
	}

	// Grey the Continue button out when there is nothing to continue
	function refreshContinue () {
		latestSave().then((key) => {
			document.querySelectorAll('[data-action="vn-continue"]').forEach((b) => {
				b.classList.toggle('locked', !key);
				b.setAttribute('aria-disabled', key ? 'false' : 'true');
			});
		});
	}
	VN.refreshContinue = refreshContinue;

	/* Language switch (called from the Settings screen) */
	VN.setLanguage = function (lang) {
		try { localStorage.setItem('vn_lang', lang); } catch (e) { /* ignore */ }
		if (lang === VN.lang) return;
		const done = () => location.reload();
		// mid-game: keep a temporary save so the story resumes at the same line after reload
		if (monogatari.global('playing')) {
			let finished = false;
			const go = () => { if (!finished) { finished = true; done(); } };
			try {
				const id = 'langswitch';
				Promise.resolve(monogatari.saveTo('SaveLabel', id, 'Language switch')).then(() => {
					try { sessionStorage.setItem('vn_resume', monogatari.setting('SaveLabel') + '_' + id); } catch (e) { /* ignore */ }
					go();
				}).catch(go);
				setTimeout(go, 1500);
			} catch (e) { go(); }
		} else done();
	};
	function resumeAfterLanguage () {
		let key = null;
		try { key = sessionStorage.getItem('vn_resume'); sessionStorage.removeItem('vn_resume'); } catch (e) { /* ignore */ }
		if (!key) return;
		Promise.resolve(monogatari.loadFromSlot(key)).then(() => {
			try { monogatari.Storage.remove(key); } catch (e) { /* ignore */ }
			refreshContinue();
			// a loaded game waits for a click before showing its line: redo the current one
			setTimeout(() => {
				const t = document.querySelector('text-box [data-content="text"]');
				if (t && !t.textContent.trim()) {
					try { monogatari.state({ step: Math.max(0, monogatari.state('step') - 1) }); monogatari.run(monogatari.label()[monogatari.state('step')], false); monogatari.state({ step: monogatari.state('step') }); } catch (e) { /* ignore */ }
				}
			}, 700);
		}).catch(() => {});
	}

	/* Settings screen buttons */
	document.addEventListener('click', (e) => {
		const b = e.target.closest('[data-vn-lang]');
		if (b) { VN.setLanguage(b.getAttribute('data-vn-lang')); }
	});
	// Escape closes our panels first. Capture phase + stopImmediatePropagation so
	// the engine's own Esc shortcut (open / close Settings) does not also fire.
	window.addEventListener('keydown', (e) => {
		if (e.key !== 'Escape') return;
		let handled = true;
		if (itemsPanel) closeItems(); else if (memPanel) closeMemories(); else if (loadPanel) closeLoad();
		else if (logOpen()) toggleLog();
		else if (monogatari.global('distraction_free')) toggleHide();
		else if (monogatari.global('playing') && ['save', 'load'].some((n) => visible(document.querySelector('[data-screen="' + n + '"]')))) monogatari.showScreen('game');
		else handled = false;   // game <-> Settings stays the engine's job
		if (handled) { e.stopImmediatePropagation(); e.preventDefault(); }
	}, true);

	/* Fill colour of the settings sliders (grey = value, white = rest) */
	function updateRanges () {
		document.querySelectorAll('input[type=range]').forEach((r) => {
			const min = parseFloat(r.min || 0), max = parseFloat(r.max || 100), v = parseFloat(r.value || 0);
			r.style.setProperty('--p', (max > min ? ((v - min) / (max - min)) * 100 : 0) + '%');
		});
	}
	document.addEventListener('input', updateRanges);
	document.addEventListener('click', () => setTimeout(updateRanges, 80));

	// main.js calls this once the engine is ready
	/* Auto-play speed. The engine's own slider is inverted and changes the
	 * value on mouse-over, which could leave Auto waiting ~55 s per line.
	 * Ours: slider 1..10, right = faster. Delay (seconds) = (11 - value) / 2,
	 * so 10 = 0.5 s ... 1 = 5 s. Default is 8 = 1.5 s. */
	const autoDelay = (v) => (11 - v) / 2;
	const autoValue = (d) => Math.round(11 - d * 2);
	function syncAutoSlider () {
		let pref = monogatari.preference('AutoPlaySpeed');
		// one-time reset of the older (slower) default
		try {
			if (localStorage.getItem('vn_auto_v2') !== '1') {
				localStorage.setItem('vn_auto_v2', '1');
				pref = 1.5; monogatari.preference('AutoPlaySpeed', pref);
			}
		} catch (e) { /* ignore */ }
		if (!(pref >= 0.5 && pref <= 5)) { pref = 1.5; monogatari.preference('AutoPlaySpeed', pref); }
		document.querySelectorAll('[data-vn="auto-speed"]').forEach((r) => { r.value = autoValue(pref); });
		updateRanges();
	}
	document.addEventListener('input', (e) => {
		if (e.target.matches && e.target.matches('[data-vn="auto-speed"]')) {
			monogatari.preference('AutoPlaySpeed', autoDelay(parseInt(e.target.value, 10)));
		}
	});
	document.addEventListener('click', () => setTimeout(syncAutoSlider, 100));

	/* Who is talking? The sprite of the speaker stays bright and everybody
	 * else on stage fades (class .vn-dim). A line with no name (narration) is
	 * Jane's own voice, so she counts as the speaker (VN.NARRATOR). If the
	 * speaker is not on stage nobody is dimmed. */
	VN.NARRATOR = 'jane';
	function applyFocus () {
		const sprites = Array.from(document.querySelectorAll('game-screen [data-character]'));
		const whoEl = document.querySelector('[data-ui="who"]');
		const name = whoEl ? whoEl.textContent.trim() : '';
		let id = VN.NARRATOR;
		if (name) {
			const chars = monogatari.characters();
			id = null;
			Object.keys(chars).forEach((k) => {
				const nm = chars[k].name;
				if (id === null && nm && (nm === name || nm.replace(/<[^>]*>/g, '') === name)) id = k;
			});
			// "???" is Bianca before her name is known: use the sprite on stage with that art
			if (id && chars[id] && chars[id].directory) {
				const dir = chars[id].directory;
				const same = sprites.find((el) => {
					const c = chars[el.getAttribute('data-character')];
					return c && c.directory === dir;
				});
				if (same) id = same.getAttribute('data-character');
			}
		}
		// colour of the name tab = colour of the speaker's hair (jane grey, bianca yellow)
		const chars2 = monogatari.characters();
		const col = (id && chars2[id] && chars2[id].color) || '#b4b6c0';
		document.documentElement.style.setProperty('--spk', col);
		const present = sprites.some((el) => el.getAttribute('data-character') === id);
		sprites.forEach((el) => {
			const me = el.getAttribute('data-character') === id;
			el.classList.toggle('vn-dim', present && !me);
					});
	}
	VN.applyFocus = applyFocus;

	function watchSpeaker () {
		const who = document.querySelector('[data-ui="who"]');
		const game = document.querySelector('[data-screen="game"]');
		if (who) new MutationObserver(applyFocus).observe(who, { childList: true, characterData: true, subtree: true });
		// sprites are direct children of the game screen
		if (game) new MutationObserver(() => setTimeout(applyFocus, 0)).observe(game, { childList: true });
		applyFocus();
	}


	/* =======================================================================
	 * 6. SKIP (read lines only), AUTO guards and KEYBOARD SHORTCUTS
	 *    - every line shown is remembered in localStorage (vn_read_<game>)
	 *    - Skip advances every ~70 ms but stops at the first line not read before,
	 *      at choices / inputs / overlays / chapter cards / the content warning
	 *    - Auto and Skip never run behind an overlay and exclude each other
	 *    - keys: A auto, S skip, H hide UI, L log, Esc close panel
	 * ===================================================================== */
	const readKey = () => 'vn_read_' + monogatari.setting('Name');
	let readSet = null;
	let readTimer = null;
	function readLines () {
		if (readSet) return readSet;
		try { readSet = new Set(JSON.parse(localStorage.getItem(readKey())) || []); }
		catch (e) { readSet = new Set(); }
		return readSet;
	}
	function saveRead () {
		readTimer = null;
		try { localStorage.setItem(readKey(), JSON.stringify(Array.from(readLines()))); } catch (e) { /* storage not available */ }
	}
	function markRead (key) {
		const set = readLines();
		if (set.has(key)) return true;
		set.add(key);
		if (!readTimer) readTimer = setTimeout(saveRead, 600);
		return false;
	}
	window.addEventListener('pagehide', () => { if (readTimer) saveRead(); });
	const stepKey = (label, step) => label + ':' + step;

	function visible (el) { return !!el && el.offsetWidth > 0 && el.offsetHeight > 0; }
	function logOpen () {
		const l = document.querySelector('dialog-log');
		return visible(l);
	}
	function inGame () {
		return !!monogatari.global('playing') && visible(document.querySelector('[data-screen="game"]'));
	}
	// anything that must stop Auto / Skip / shortcuts
	function overlayOpen (exceptLog) {
		if (!inGame()) return true;
		if (blocks > 0 || monogatari.global('block')) return true;
		if (itemsPanel || loadPanel || memPanel) return true;
		if (document.querySelector('.vn-invest, .vn-chapter, .vn-lightbox')) return true;
		if (document.querySelector('choice-container')) return true;
		const modals = Array.from(document.querySelectorAll('.modal')).filter(visible);
		return modals.some((m) => !(exceptLog && m.tagName === 'DIALOG-LOG'));
	}

	let skipOn = false, skipTimer = null, skipNotice = false;
	const SKIP_MS = 70;

	function syncButtons () {
		document.querySelectorAll('[data-action="vn-skip"]').forEach((b) => {
			b.classList.toggle('vn-on', skipOn);
			b.setAttribute('aria-pressed', skipOn ? 'true' : 'false');
		});
		document.querySelectorAll('[data-action="auto-play"]').forEach((b) => {
			b.classList.toggle('vn-on', autoOn());
			b.setAttribute('aria-pressed', autoOn() ? 'true' : 'false');
		});
	}
	function stopSkip (why) {
		const was = skipOn;
		skipOn = false;
		clearTimeout(skipTimer); skipTimer = null;
		syncButtons();
		if (was && why === 'unread') toast(VN.T('Skip stopped: new text', 'หยุดข้าม: เป็นข้อความใหม่'));
	}
	function autoOn () { return monogatari.global('_auto_play_timer') !== null && monogatari.global('_auto_play_timer') !== undefined; }

	function nextIsRead () {
		const label = monogatari.state('label'), step = monogatari.state('step');
		const lines = monogatari.label();
		const cur = lines && lines[step];
		// a jump / call leaves this label: the arrival line is checked when it shows
		if (typeof cur === 'string' && /^(jump|call|end)\b/.test(cur.trim())) return true;
		if (!lines || step + 1 >= lines.length) return true;
		return readLines().has(stepKey(label, step + 1));
	}

	function skipTick () {
		skipTimer = null;
		if (!skipOn) return;
		if (overlayOpen()) { stopSkip(); return; }
		if (monogatari.global('_engine_block')) { skipTimer = setTimeout(skipTick, SKIP_MS); return; }
		if (!nextIsRead()) { stopSkip('unread'); return; }
		const again = () => { if (skipOn && !skipTimer) skipTimer = setTimeout(skipTick, SKIP_MS); };
		monogatari.proceed({ userInitiated: false, skip: true, autoPlay: false }).then(again).catch(again);
	}

	function startSkip () {
		if (skipOn || overlayOpen()) return;
		if (autoOn()) monogatari.autoPlay(false);
		skipOn = true;
		syncButtons();
		skipTimer = setTimeout(skipTick, SKIP_MS);
	}
	function toggleSkip () { if (skipOn) stopSkip(); else startSkip(); }
	function toggleAuto () {
		if (!autoOn() && overlayOpen()) return;
		monogatari.autoPlay(!autoOn());
		syncButtons();
	}
	VN.skip = { toggle: toggleSkip, stop: stopSkip, isOn: () => skipOn, readCount: () => readLines().size };

	onBlockHook = () => stopSkip();

	// Skip button shows "Skip" in the chosen language
	monogatari.translation('English', { VnSkip: VN.T('Skip', 'ข้าม') });

	// replace the engine's own skip / hide listeners (their keys would double-fire ours)
	function takeOverListeners () {
		['skip', 'distraction-free'].forEach((n) => monogatari.unregisterListener(n));
		monogatari.registerListener('distraction-free', { callback: toggleHide });
	}
	function toggleHide () {
		if (!inGame() || (overlayOpen(false) && !monogatari.global('distraction_free'))) return;
		monogatari.distractionFree();
		if (monogatari.global('distraction_free')) {
			stopSkip();
		}
	}
	// the Log button of the quick menu opens / closes the log window
	function toggleLog () {
		const b = document.querySelector('quick-menu [data-action="dialog-log"]');
		if (b) b.click();
	}

	// Wrap the engine so Auto / Skip obey overlays and each other
	function wrapEngine () {
		const origAuto = monogatari.autoPlay.bind(monogatari);
		monogatari.autoPlay = function (on) {
			if (on === true) { stopSkip(); if (overlayOpen()) return; }
			const r = origAuto(on);
			setTimeout(syncButtons, 0);
			return r;
		};
		const origShould = monogatari.shouldProceed.bind(monogatari);
		monogatari.shouldProceed = function (o) {
			o = o || {};
			if (o.autoPlay && !inGame()) { origAuto(false); }    // Auto must not run behind Settings / Save / the menu
			if ((o.autoPlay || o.skip) && overlayOpen()) return Promise.reject('overlay open');
			return origShould(o);
		};
		const origProceed = monogatari.proceed.bind(monogatari);
		monogatari.proceed = function (o) {
			if (o && o.userInitiated) stopSkip();               // any manual advance ends Skip
			return origProceed(o);
		};
		const origRollback = monogatari.rollback.bind(monogatari);
		monogatari.rollback = function () { stopSkip(); return origRollback(); };
	}

	// mark each line when the engine starts running it (state already points at it)
	function trackReading () {
		const el = monogatari.element();
		el.on('willRunAction', () => {
			const key = stepKey(monogatari.state('label'), monogatari.state('step'));
			const seen = markRead(key);
			if (!seen && skipOn) stopSkip('unread');
		});
		// a new game / load / quit ends fast-forward
		document.addEventListener('click', (e) => {
			if (e.target.closest && e.target.closest('[data-action="start"], [data-action="end"], [data-action="vn-continue"]')) {
				stopSkip(); if (autoOn()) monogatari.autoPlay(false);
			}
		}, true);
		monogatari.on('didLoadGame', () => stopSkip());
	}

	function typingTarget (t) {
		if (!t) return false;
		const tag = (t.tagName || '').toUpperCase();
		return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t.isContentEditable;
	}
	// keep the highlight in step when the quick menu is re-rendered
	document.addEventListener('click', () => setTimeout(syncButtons, 50));

	function initReading () { takeOverListeners(); wrapEngine(); syncButtons(); }

	VN.afterInit = function () { refreshContinue(); setTimeout(resumeAfterLanguage, 900); syncAutoSlider(); watchSpeaker(); initReading(); };

})();
