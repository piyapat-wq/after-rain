/* global monogatari, VN */

/**
 * =============================================================================
 * story.js — THE PLACE TO WRITE / EDIT THE STORY TEXT (Thai + English)
 *
 * Text is NOT in index.html. It lives in these JS files:
 *   story text (this file)  ........  dialogue and narration, Thai + English
 *   js/data.js  ....................  item names/descriptions, room texts,
 *                                      chapter titles, menu / button labels
 *   js/script.js  ..................  character names (Aoi, Kai, Mei ...)
 *
 * HOW TO WRITE A LINE (English first, Thai second)
 *
 *   S('aoi',  'English text',  'ข้อความภาษาไทย')    a character speaks
 *   N('English text', 'ข้อความภาษาไทย')              narration (no name)
 *
 * If you only write English, Thai players see the English line:
 *   S('aoi', 'English only')
 *
 * WHO IS ON STAGE  (left / center / right)
 *
 *   stage({ left: 'aoi', center: 'mei', right: 'kai' })   all three
 *   stage({ left: 'aoi', right: 'kai' })                  center is empty
 *   stage({ center: 'mei' })                              only the middle
 *   stage({})                                             nobody
 *   stage({ left: 'aoi:happy' })        'name:expression' (sprites in script.js)
 *
 *   stage() shows the listed characters and hides everyone else, so you never
 *   have to write show/hide by hand.
 *
 * OTHER LINES
 *
 *   'show scene study with fadeIn'      change background (assets/scenes)
 *   'chapter prologue'                  chapter title card (VN.CHAPTERS)
 *   'investigate Study'                 room investigation (VN.INVESTIGATIONS)
 *   'item add letter'                   give an item  ('item remove letter')
 *   'flag set door_open'                remember something
 *   'memory cutscene cg_1'              unlock a cutscene in Our Memories
 *   'jump AfterStudy'                   go to another label
 *   'end'                               back to the main menu
 * =============================================================================
 **/

const S = VN.say;
const N = VN.narr;
const stage = VN.stage;

monogatari.script ({

	/* =========================================================================
	 * PROLOGUE: Before the Rain      (label 'Start' = where New Story begins)
	 * Jane is the narrator. 'unk' is Bianca while she is still "???".
	 * ====================================================================== */
	'Start': [
		'warning',
		'chapter prologue',

		// ---- 02:54, Jane's bedroom -----------------------------------------
		'show scene firstscene with fadeIn',
		stage({}),
		N('7th attempts<br>Experimenter: Jane Augustine<br>Subject: Jane Augustine',
		  'การทดลองครั้งที่ 7<br>ผู้ทดลอง: เจน ออกัสติน<br>ผู้ถูกทดลอง: เจน ออกัสติน'),
		N('Time: 02:54<br>Method: -<br>Result: Survived',
		  'เวลา: 02:54<br>วิธีการ: -<br>ผลลัพธ์: รอดชีวิต'),
		N('I woke up again, and I don\'t want to talk about it anymore. The world is an everlasting pain for me and my little life. Yet I can\'t die even though I wish to.',
		  'ฉันตื่นขึ้นมาอีกแล้ว และไม่อยากพูดถึงมันอีก โลกใบนี้คือความเจ็บปวดที่ไม่มีวันจบสำหรับฉันและชีวิตเล็กๆ นี้ แต่ฉันกลับตายไม่ได้ ทั้งที่อยากตาย'),
		'show scene bedroom with fadeIn',
		N('I closed my diary and tossed it back to the drawer, then I laid back to bed.',
		  'ฉันปิดไดอารี่แล้วโยนกลับเข้าลิ้นชัก จากนั้นก็เอนตัวลงนอนบนเตียง'),
		N('My eyes glance at my left wrist, there are three lines of scars on it.',
		  'สายตาของฉันเหลือบไปที่ข้อมือซ้าย มีรอยแผลเป็นสามเส้นอยู่ตรงนั้น'),
		N('It doesn\'t physically hurt anymore, but still, every time I look at it, it always gives my heart a shameful feeling.',
		  'มันไม่เจ็บแล้วในทางกาย แต่ทุกครั้งที่มอง หัวใจก็รู้สึกละอายเสมอ'),
		N('Why did I do this? Is there nothing else better to do?',
		  'ทำไมฉันถึงทำแบบนี้นะ ไม่มีอะไรที่ดีกว่านี้ให้ทำแล้วหรือไง'),
		N('This is the 7th attempt already.',
		  'นี่ก็ครั้งที่ 7 แล้ว'),
		N('Every time I pass out from blood loss, I always wake up in the next hour, with a scar.',
		  'ทุกครั้งที่ฉันสลบไปเพราะเสียเลือด ฉันจะตื่นขึ้นมาอีกทีในชั่วโมงถัดมา พร้อมกับแผลเป็นหนึ่งรอย'),
		N('I\'m not exactly sure if it\'s some kind of magic, or just a normal body function.',
		  'ฉันไม่แน่ใจเหมือนกันว่านี่เป็นเวทมนตร์บางอย่าง หรือเป็นแค่การทำงานปกติของร่างกาย'),
		N('I open my phone to check the calendar, there\'s a class tomorrow morning. It\'s a class which I have to study with other faculty\'s students, since I withdrew from it in the past year.',
		  'ฉันเปิดโทรศัพท์เช็กปฏิทิน พรุ่งนี้เช้ามีเรียน เป็นวิชาที่ต้องเรียนร่วมกับนักศึกษาคณะอื่น เพราะปีก่อนฉันถอนวิชานี้ไป'),
		N('None of my classmates needs to join this subject, and here I am.',
		  'เพื่อนร่วมชั้นของฉันไม่มีใครต้องเรียนวิชานี้เลย แล้วฉันก็ต้องมาอยู่ตรงนี้'),
		N('Enough of today...', 'พอแล้วสำหรับวันนี้...'),
		stage({ center: 'jane:sad' }),
		S('jane', 'I\'ll try it again tomorrow', 'พรุ่งนี้ฉันจะลองอีกครั้ง'),

		// ---- 09:00, Oxford University --------------------------------------
		'show scene oxford with fadeIn',
		stage({}),
		N('9:00, Oxford University', '09:00 มหาวิทยาลัยออกซ์ฟอร์ด'),
		stage({ center: 'jane:normal' }),
		N('I\'m now walking in the pathway to my class alone, at the same time when all of my friends are now either hanging out or still sleeping in their bedroom.',
		  'ตอนนี้ฉันกำลังเดินไปห้องเรียนคนเดียว ขณะที่เพื่อนๆ ทุกคนคงกำลังออกไปเที่ยว หรือไม่ก็ยังนอนอยู่ในห้อง'),
		N('The university is quiet in this Saturday morning, only a few people walk past, mostly a teacher who I can\'t recognize their face.',
		  'มหาวิทยาลัยเงียบสงบในเช้าวันเสาร์ มีคนเดินผ่านไม่กี่คน ส่วนใหญ่เป็นอาจารย์ที่ฉันจำหน้าไม่ได้'),
		N('It\'s a cloudy day, the weather report said there might be rain in the afternoon.',
		  'วันนี้ฟ้าครึ้ม พยากรณ์อากาศบอกว่าตอนบ่ายอาจมีฝน'),
		N('I hope it won\'t rain today, at least until I arrive at my apartment. I\'m tired of walking through the rain without an umbrella again.',
		  'ขอให้ฝนไม่ตกวันนี้ อย่างน้อยก็จนกว่าฉันจะถึงอพาร์ตเมนต์ ฉันเบื่อการเดินตากฝนโดยไม่มีร่มอีกแล้ว'),

		// ---- Classroom ------------------------------------------------------
		'show scene classroom with fadeIn',
		stage({ center: 'jane:flat' }),
		N('. . .', '. . .'),
		N('What even is this class I enrolled in?', 'วิชาที่ฉันลงทะเบียนไว้นี่มันวิชาอะไรกันแน่นะ'),
		N('After listening to the course syllabus, I\'ve realized that it\'s just an unimportant subject for me. But I still have to do it. Of course, I don\'t want to withdraw from this subject again.',
		  'หลังจากฟังคำอธิบายรายวิชา ฉันก็รู้ว่ามันเป็นแค่วิชาที่ไม่สำคัญสำหรับฉัน แต่ยังไงฉันก็ต้องเรียน แน่นอนว่าฉันไม่อยากถอนวิชานี้อีกครั้ง'),
		N('I sat in the last row of the class, since all of the front seats were already taken by the other students. And I also don\'t want to be near them as well.',
		  'ฉันนั่งแถวหลังสุดของห้อง เพราะที่นั่งด้านหน้าถูกนักศึกษาคนอื่นจองไปหมดแล้ว และฉันก็ไม่อยากอยู่ใกล้พวกเขาอยู่แล้วด้วย'),
		N('I chose to be this far from society, hope today can go peacefully for me.',
		  'ฉันเลือกอยู่ห่างจากสังคมขนาดนี้ หวังว่าวันนี้จะผ่านไปอย่างสงบ'),
		stage({ left: 'jane:flat', right: 'bianca:smile' }),
		S('unk', 'Is this seat taken? May I sit here?', 'ที่นั่งนี้มีคนจองไหม ขอนั่งตรงนี้ได้หรือเปล่า'),
		N('I look up at the owner of the voice, there\'s a beautiful woman who looks higher than me, her blond hair tied into a loose bun behind her head. Wearing a white T-shirt and brown pants. And the most annoying part, that damn smug smile.',
		  'ฉันเงยหน้ามองเจ้าของเสียง เป็นผู้หญิงสวยที่ดูสูงกว่าฉัน ผมสีบลอนด์ถูกรวบหลวมๆ ไว้ด้านหลังศีรษะ สวมเสื้อยืดสีขาวกับกางเกงสีน้ำตาล และที่น่ารำคาญที่สุดคือรอยยิ้มกวนๆ นั่น'),
		N('I swear there are hundreds of empty seats in the class, and she happened to ask if she could sit next to me?',
		  'ฉันสาบานได้ว่าในห้องมีที่ว่างเป็นร้อยที่ แต่เธอดันมาขอนั่งข้างฉันเนี่ยนะ'),
		S('jane', 'Uhm... sure, this seat is free...', 'อืม... ได้สิ ที่นั่งนี้ว่างอยู่...'),
		S('unk', 'Oh, thanks god~', 'โอ๊ย ขอบคุณพระเจ้า~'),
		N('I don\'t know why I let her sit there. I want to protest, but it would be better to not initiating an unimportant fight.',
		  'ฉันไม่รู้ว่าทำไมถึงยอมให้เธอนั่ง อยากจะค้าน แต่คงดีกว่าถ้าไม่ก่อเรื่องทะเลาะไร้สาระ'),
		N('Anyway, I should focus on my studies...', 'ช่างเถอะ ฉันควรตั้งใจเรียนมากกว่า...'),
		S('unk', 'So what is your name? Gloomy one.', 'แล้วเธอชื่ออะไรล่ะ คนเศร้าสร้อย'),
		stage({ left: 'jane:flat', right: 'bianca:happy' }),
		S('bianca', 'My name is Bianca, Bianca Beaumont.', 'ฉันชื่อเบียงกา เบียงกา โบมงต์'),
		N('Goddamnit, can\'t it be a peaceful day for me?', 'บ้าเอ๊ย วันนี้จะสงบสุขสักวันไม่ได้เลยหรือไง'),
		S('jane', 'Well... you can call me Jane... Nice to meet you, Bianca', 'ก็... เรียกฉันว่าเจนก็ได้... ยินดีที่ได้รู้จักนะ เบียงกา'),
		N('I\'m just giving a casual answer, hoping that she will stop talking soon.',
		  'ฉันแค่ตอบไปอย่างขอไปที หวังว่าเธอจะเลิกพูดเสียที'),
		S('bianca', 'What faculty are you from, Jane?', 'เธออยู่คณะอะไรเหรอ เจน'),
		S('jane', 'Art and Literature...', 'ศิลปะและวรรณกรรม...'),
		stage({ left: 'jane:flat', right: 'bianca:smile' }),
		S('bianca', 'Art and Literature? My Ex boyfriend is in that faculty too!', 'ศิลปะและวรรณกรรมเหรอ แฟนเก่าฉันก็อยู่คณะนั้นเหมือนกัน!'),
		S('jane', 'I didn\'t ask that...', 'ฉันไม่ได้ถามนะ...'),
		S('bianca', 'But I want to tell you, don\'t worry about it', 'แต่ฉันอยากบอกนี่นา ไม่ต้องกังวลไปหรอก'),
		S('bianca', 'Oh, and I\'m from Architecture Design, if you curious', 'อ้อ แล้วฉันอยู่คณะสถาปัตยกรรมออกแบบนะ เผื่อเธออยากรู้'),
		S('jane', 'But I didn\'t ask that either...', 'แต่ฉันก็ไม่ได้ถามอันนี้เหมือนกัน...'),
		S('bianca', 'But I want to tell that either...', 'แต่ฉันก็อยากบอกอันนี้เหมือนกันอยู่ดี...'),
		N('Fine, I gave up. I\'ll shut myself up then.', 'ก็ได้ ฉันยอมแพ้ งั้นฉันเงียบเองก็แล้วกัน'),
		N('Sigh...', 'ฮ่า...'),
		N('Today is boring...', 'วันนี้น่าเบื่อจริงๆ...'),
		N('What should I do if I can\'t sleep tonight? Playing games? Reading novels? or should I cu-',
		  'ถ้าคืนนี้นอนไม่หลับจะทำอะไรดี เล่นเกม? อ่านนิยาย? หรือว่าฉันควรจะกรี-'),
		stage({ left: 'jane:flat', right: 'bianca:happy' }),
		S('bianca', 'Jane, what\'s your favorite color? mine is anything in earth tone.', 'เจน สีโปรดของเธอคือสีอะไร ของฉันคือสีโทนดินทุกสีเลย'),
		S('jane', '...', '...'),
		S('bianca', 'What about your favorite food? I like downtown pizzeria.', 'แล้วอาหารโปรดล่ะ ฉันชอบร้านพิซซ่าในเมืองนะ'),
		N('.', '.'),
		S('bianca', 'Have you listened to music? What\'s your favorite genre?', 'เธอฟังเพลงไหม แนวเพลงโปรดคืออะไร'),
		N('.', '.'),
		stage({ left: 'jane:flat', right: 'bianca:shocked' }),
		S('bianca', 'Jane. look at this, it\'s so funny!', 'เจน ดูนี่สิ ตลกมากเลย!'),
		N('.', '.'),
		S('bianca', 'Jane, have you watched that new series on Netflix?', 'เจน เธอดูซีรีส์เรื่องใหม่ใน Netflix หรือยัง'),
		N('.', '.'),
		S('bianca', 'Jane!', 'เจน!'),
		N('.', '.'),

		// ---- 16:24, behind the quiet building ------------------------------
		'show scene smoking with fadeIn',
		stage({}),
		N('16:24, Oxford University', '16:24 มหาวิทยาลัยออกซ์ฟอร์ด'),
		stage({ center: 'jane:tired' }),
		N('Finally, the class is ended', 'ในที่สุดคลาสก็จบเสียที'),
		N('Should I go back home now? or should I stay here for a little bit. The sky is still clear right now. Maybe I should stay a little...',
		  'ควรกลับบ้านเลยดีไหม หรือจะอยู่ที่นี่อีกสักพัก ตอนนี้ท้องฟ้ายังโปร่งอยู่ บางทีอยู่อีกหน่อยก็ดี...'),
		N('I pulled a pack of cigarettes out of my skirt\'s pocket as I reached the back of the quiet building.',
		  'ฉันดึงซองบุหรี่ออกมาจากกระเป๋ากระโปรง ตอนที่เดินมาถึงด้านหลังตึกเงียบๆ'),
		stage({}),
		'show scene cigarette with fadeIn',
		N('A cigarette is now in my mouth, then a lighter lighting it up. A short puff, and my head is now a little clearer. It\'s not a good habit, but I want to escape from reality, just for a second...',
		  'บุหรี่มวนหนึ่งอยู่ในปากแล้ว จากนั้นไฟแช็กก็จุดมันขึ้น ควันสั้นๆ ทำให้หัวโล่งขึ้นเล็กน้อย มันไม่ใช่นิสัยที่ดี แต่ฉันอยากหนีจากความจริง แค่ชั่วขณะเดียวก็ยังดี...'),
		'show scene smoking with fadeIn',
		stage({ left: 'jane:surprised', right: 'bianca:happy' }),
		S('bianca', 'Jane! Ahh, I finally found you', 'เจน! อ๊าา ในที่สุดก็หาเจอสักที'),
		N('My hand quickly pulled the cigarette out of my mouth and clutched it tight in my fist',
		  'มือของฉันรีบดึงบุหรี่ออกจากปากแล้วกำมันไว้แน่นในฝ่ามือ'),
		S('jane', 'Don\'t jump-scare me like that! Bloody hell...', 'อย่ามาทำให้ตกใจแบบนี้สิ! บ้าเอ๊ย...'),
		S('jane', 'And how did you even find me here, a stalker?', 'แล้วเธอหาฉันเจอที่นี่ได้ยังไง สตอล์กเกอร์เหรอ'),
		N('A cigarette I clutched in my hand is starting to get hotter and hotter, now I just hope that she\'ll leave me soon.',
		  'บุหรี่ที่ฉันกำอยู่ในมือเริ่มร้อนขึ้นเรื่อยๆ ตอนนี้ฉันได้แต่หวังว่าเธอจะไปเสียที'),
		stage({ left: 'jane:flat', right: 'bianca:smile' }),
		S('bianca', 'Let\'s go to a pizzeria together, shall we?', 'ไปร้านพิซซ่าด้วยกันไหม'),
		S('jane', 'Can I refuse?', 'ปฏิเสธได้ไหม'),
		S('bianca', 'You shouldn\'t, the pizza is so good out there, especially seafood.', 'ไม่ควรนะ พิซซ่าร้านนั้นอร่อยมาก โดยเฉพาะซีฟู้ด'),
		S('bianca', 'Oh, and I can pay for you if you want.', 'อ้อ แล้วฉันเลี้ยงเธอได้นะ ถ้าเธออยาก'),
		S('jane', 'Should\'ve told me sooner, I\'m down.', 'ทำไมไม่บอกเร็วกว่านี้ ไปสิ'),
		N('I dropped a cigarette into the trash can as Bianca turned around. She\'s still beautiful even from the back.',
		  'ฉันทิ้งบุหรี่ลงถังขยะตอนที่เบียงกาหันหลังไป เธอยังคงสวยแม้มองจากด้านหลัง'),
		stage({ center: 'jane:sad' }),
		N('From a normal person\'s perspective, she\'s perfect in every aspect. Her beauty, her positive personality, even her posture.',
		  'ในมุมมองของคนทั่วไป เธอสมบูรณ์แบบทุกด้าน ทั้งความงาม นิสัยที่เป็นบวก แม้แต่ท่าทาง'),
		N('I wonder if someday I can become as good as her. No way I can do that, at least not in this lifetime.',
		  'ฉันสงสัยว่าสักวันฉันจะดีได้เท่าเธอไหม คงเป็นไปไม่ได้ อย่างน้อยก็ไม่ใช่ในชาตินี้'),
		N('Just someone like her deciding to hang out with me like this is already insane, I know I shouldn\'t get my hopes higher than this.',
		  'แค่คนอย่างเธอตัดสินใจมาไปไหนมาไหนกับฉันแบบนี้ก็บ้าพออยู่แล้ว ฉันรู้ว่าไม่ควรหวังให้สูงไปกว่านี้'),
		N('But it already happened... and now I don\'t know what to do.',
		  'แต่มันเกิดขึ้นไปแล้ว... และตอนนี้ฉันไม่รู้ว่าจะทำยังไงดี'),

		// ---- 17:13, Downtown's pizzeria ------------------------------------
		'show scene pizzeria with fadeIn',
		stage({}),
		N('17:13, Downtown\'s pizzeria', '17:13 ร้านพิซซ่าในเมือง'),
		stage({ left: 'jane:flat', right: 'bianca:happy' }),
		S('bianca', 'Jane, try this!', 'เจน ลองนี่สิ!'),
		S('jane', 'Thanks...', 'ขอบคุณ...'),
		N('A slice of seafood pizza is put on my plate by Bianca. It looks delicious and smells so pleasant.',
		  'เบียงกาวางพิซซ่าซีฟู้ดหนึ่งชิ้นลงบนจานของฉัน มันดูน่ากินและกลิ่นหอมมาก'),
		N('I\'m so sure that this pizza will make me forget whatever happened last night completely.',
		  'ฉันมั่นใจเลยว่าพิซซ่านี้จะทำให้ฉันลืมเรื่องเมื่อคืนไปได้หมด'),
		N('And to be honest, if Bianca isn\'t there. I would swallow the whole slice in just 17 seconds. But manners have to come first.',
		  'และพูดตามตรง ถ้าเบียงกาไม่อยู่ตรงนี้ ฉันคงกลืนมันทั้งชิ้นภายใน 17 วินาที แต่มารยาทต้องมาก่อน'),
		N('Warm pizza and the taste of the toppings, this is literally a god\'s blessing. It clears my head and brightens up my mood.',
		  'พิซซ่าอุ่นๆ กับรสชาติของหน้าต่างๆ นี่มันพรจากพระเจ้าชัดๆ มันทำให้หัวโล่งและอารมณ์ดีขึ้น'),
		N('Then a sudden urge to ask her something. A question I have had since the beginning of the day, but don\'t have any chance to ask it out.',
		  'แล้วจู่ๆ ฉันก็อยากถามอะไรบางอย่างขึ้นมา คำถามที่ค้างคาใจมาตั้งแต่เช้า แต่ไม่มีโอกาสถามออกไปสักที'),
		S('jane', 'Bianca... why me?', 'เบียงกา... ทำไมต้องฉัน'),
		S('bianca', 'What do you mean by that?', 'เธอหมายความว่ายังไงเหรอ'),
		S('jane', 'In the morning class, tons of your friends are at the front row, why sit next to me?',
		         'ในคลาสเช้า เพื่อนเธอตั้งหลายคนนั่งอยู่แถวหน้า ทำไมถึงมานั่งข้างฉัน'),
		stage({ left: 'jane:flat', right: 'bianca:blush' }),
		N('I see Bianca taking a slice of pizza into her mouth, before spit it out from how hot it is.',
		  'ฉันเห็นเบียงกาเอาพิซซ่าเข้าปาก แล้วก็คายออกมาเพราะมันร้อนเกินไป'),
		S('bianca', 'Sorry, never thought it would be this hot.', 'โทษที ไม่คิดว่ามันจะร้อนขนาดนี้'),
		S('jane', 'Its fine.', 'ไม่เป็นไร'),
		stage({ left: 'jane:flat', right: 'bianca:normal' }),
		S('bianca', 'Well, none of those are my friends, obviously.', 'ก็... ไม่มีใครในนั้นเป็นเพื่อนฉันหรอก ชัดอยู่แล้ว'),
		N('Oh... so she has a socializing problem like me too? We are both in our second year now, but never talk to classmates.',
		  'อ๋อ... เธอก็มีปัญหาเรื่องเข้าสังคมเหมือนฉันงั้นเหรอ เราสองคนอยู่ปีสองแล้ว แต่ไม่เคยคุยกับเพื่อนร่วมชั้นเลย'),
		S('jane', 'It\'s okay, I understand that feeling.', 'ไม่เป็นไรหรอก ฉันเข้าใจความรู้สึกนั้น'),
		S('bianca', 'What do you mean?', 'เธอหมายความว่ายังไง'),
		S('jane', 'What?', 'อะไรนะ'),
		S('jane', 'You said none of them are your friend, isn\'t that mean...', 'เธอบอกว่าไม่มีใครเป็นเพื่อนเธอ นั่นหมายความว่า...'),
		N('My heart start to flutter, to know that there\'s still someone with the same problem, someone who know how suffering it is to be alone.',
		  'หัวใจของฉันเริ่มเต้นแรง เมื่อรู้ว่ายังมีใครสักคนที่มีปัญหาเดียวกัน คนที่รู้ว่าการอยู่ตามลำพังมันทุกข์ทรมานแค่ไหน'),
		stage({ left: 'jane:surprised', right: 'bianca:smile' }),
		S('bianca', 'No, darling. I\'m an Architecture Design major, they\'re medical students. How could I know them?',
		            'ไม่ใช่จ้ะ ที่รัก ฉันเรียนสถาปัตยกรรมออกแบบ พวกนั้นเป็นนักศึกษาแพทย์ ฉันจะไปรู้จักพวกเขาได้ยังไงล่ะ'),
		N('Wait... What?', 'เดี๋ยวนะ... อะไรนะ?'),
		stage({ left: 'jane:gasp', right: 'bianca:happy' }),
		S('bianca', 'I\'m a lone wolf today, awooogh~', 'วันนี้ฉันเป็นหมาป่าเดียวดาย อู้ววว~'),
		S('jane', '...', '...'),
		N('Wait, so she doesn\'t have the same problem as mine? Of course she doesn\'t. No way a popular girl like her has a socializing problem.',
		  'เดี๋ยวนะ แปลว่าเธอไม่ได้มีปัญหาเดียวกับฉันงั้นเหรอ แน่นอนอยู่แล้ว สาวป๊อปปูลาร์แบบเธอจะมีปัญหาเข้าสังคมได้ยังไง'),
		stage({ left: 'jane:flat', right: 'bianca:smile' }),
		S('bianca', 'And I saw you sitting alone, that\'s kinda sad. So I joined you! Good idea, right?',
		            'แล้วฉันก็เห็นเธอนั่งอยู่คนเดียว มันดูเศร้าๆ ฉันเลยไปนั่งด้วย! ความคิดดีใช่ไหมล่ะ'),
		S('jane', 'Not a bad idea, not good either.', 'ไม่แย่ แต่ก็ไม่ดีเท่าไหร่'),
		stage({ left: 'jane:flat', right: 'bianca:shy' }),
		S('bianca', 'Come onnnnn! I don\'t want to sit alone in the class too, you know?', 'โธ่เอ๊ยยย! ฉันก็ไม่อยากนั่งเรียนคนเดียวเหมือนกันนะ รู้ไหม'),
		S('jane', 'Fair enough... That\'s a valid excuse.', 'ก็จริง... เหตุผลฟังขึ้นอยู่'),
		stage({ left: 'jane:soft', right: 'bianca:happy' }),
		N('We chatted with each other for a while, favorite songs, hobbies, even something personal. Let\'s say that we\'ve become friends really quickly.',
		  'เราคุยกันอยู่พักใหญ่ เรื่องเพลงโปรด งานอดิเรก แม้แต่เรื่องส่วนตัว พูดได้เลยว่าเราสนิทกันเร็วมาก'),
		N('And to be honest... This might be the best moment of my life for this month, or even this year.',
		  'และพูดตามตรง... นี่อาจเป็นช่วงเวลาที่ดีที่สุดในชีวิตของฉันในเดือนนี้ หรืออาจจะทั้งปีเลยก็ได้'),

		// ---- 20:12, Jane's apartment ---------------------------------------
		'show scene bedroom with fadeIn',
		stage({}),
		N('20:12, Jane\'s apartment', '20:12 อพาร์ตเมนต์ของเจน'),
		stage({ center: 'jane:soft' }),
		N('Overall, it\'s a great day for me.', 'โดยรวมแล้ว เป็นวันที่ดีสำหรับฉัน'),
		N('I actually socialize with people, and I can say that Bianca is my friend now.',
		  'ฉันได้เข้าสังคมกับคนอื่นจริงๆ และพูดได้ว่าตอนนี้เบียงกาเป็นเพื่อนของฉันแล้ว'),
		N('Still, I\'m not sure if she counted me as her friend or not. Maybe she is just being friendly, like most talkative people.',
		  'แต่ฉันก็ไม่แน่ใจว่าเธอนับฉันเป็นเพื่อนหรือเปล่า บางทีเธออาจแค่เป็นมิตร เหมือนคนช่างพูดทั่วไป'),
		N('Maybe it\'s just another day for her. Maybe she will just forget it after today.',
		  'บางทีมันอาจเป็นแค่อีกวันหนึ่งของเธอ บางทีเธออาจลืมมันหลังจากวันนี้'),
		stage({ center: 'jane:sad' }),
		N('I get into the bathroom, at the same time it starts to rain outside.',
		  'ฉันเดินเข้าห้องน้ำ ในเวลาเดียวกับที่ฝนเริ่มตกลงมาข้างนอก'),
		N('Despite thinking that she will forget me. But her last word before we split still lingers in my mind.',
		  'ทั้งที่คิดว่าเธอจะลืมฉัน แต่คำพูดสุดท้ายของเธอก่อนเราแยกกันก็ยังก้องอยู่ในใจ'),
		S('bianca', 'See you tomorrow, Jane!', 'เจอกันพรุ่งนี้นะ เจน!'),
		stage({ center: 'jane:soft' }),
		N('Or maybe she won\'t forget me, at least tomorrow.',
		  'หรือบางทีเธออาจไม่ลืมฉัน อย่างน้อยก็พรุ่งนี้'),

		stage({}),
		'end'   // Prologue finished -> back to the main menu
	],



	'TestStart': [
		'chapter test',
		'show scene study with fadeIn',
		N('The air in the old house is heavy. The rain has not started yet.',
		  'อากาศในบ้านหลังเก่าอึดอัดหนักอึ้ง ฝนยังไม่ตกลงมา'),

		stage({ left: 'aoi' }),
		S('aoi', 'This is the place from the letter. Stay close.',
		         'ที่นี่คือสถานที่ในจดหมาย อยู่ใกล้ๆ ฉันไว้นะ'),

		stage({ left: 'aoi', right: 'kai' }),
		S('kai', 'I still say we should not be here.',
		         'ฉันยังคิดว่าเราไม่ควรมาที่นี่อยู่ดี'),

		stage({ left: 'aoi', center: 'mei', right: 'kai' }),
		S('mei', 'Then you can wait outside. I am looking around.',
		         'งั้นนายก็รออยู่ข้างนอกสิ ฉันจะสำรวจดู'),

		S('aoi', 'Mei is right. Let us check the room: the desk, the shelves, anything.',
		         'เมย์พูดถูก ลองตรวจดูในห้อง ทั้งโต๊ะ ชั้นหนังสือ อะไรก็ได้'),

		stage({}),
		N('(Investigation: use Examine, Move, Talk and Present. Find everything to leave.)',
		  '(สำรวจห้อง: ใช้ ตรวจสอบ เคลื่อนที่ พูดคุย และยื่นหลักฐาน หาให้ครบจึงจะออกได้)'),

		'investigate Study',
		'jump AfterStudy'
	],

	'AfterStudy': [
		'show scene hallway with fadeIn',
		stage({ left: 'kai', center: 'aoi', right: 'mei' }),
		S('mei', 'The key fits. And the letter... half of it is missing.',
		         'กุญแจใช้ได้ แล้วจดหมายก็... หายไปครึ่งฉบับ'),
		S('aoi', 'Then the other half is behind the east door.',
		         'งั้นอีกครึ่งก็ต้องอยู่หลังประตูทิศตะวันออก'),
		S('kai', '...Fine. But if it rains, I am leaving.',
		         '...ก็ได้ แต่ถ้าฝนตกฉันกลับนะ'),
		'memory cutscene cg_1',
		stage({}),
		N('Outside, the first drops begin to fall.', 'ข้างนอก หยดฝนแรกเริ่มโปรยลงมา'),
		'end'
	]
});
