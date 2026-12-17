# visual novel template (อัปเดต: ธีมใหม่ + ระบบเก็บของ + สำรวจห้อง)

เปิดเล่นด้วยการดับเบิลคลิก `index.html` (หรือใช้ `yarn serve` / Live Server ใน VS Code ซึ่งแนะนำกว่า)

## ไฟล์ที่เปลี่ยน / เพิ่ม

| ไฟล์ | หน้าที่ |
|---|---|
| `style/main.css` | ธีมทั้งหมด (สี, ฟอนต์, เมนูขั้นบันได, กล่องข้อความ 18%) สีและฟอนต์แก้ได้ที่บล็อก `:root` |
| `js/story.js` | **เขียน/แก้ข้อความเนื้อเรื่อง ไทย+อังกฤษ ที่นี่** (มีคู่มือที่หัวไฟล์) |
| `js/data.js` | **เนื้อหาเกม**: ไอเทม, ห้องสำรวจ, บท, cutscene, ข้อความ UI สองภาษา |
| `js/systems.js` | ตัวระบบ (ไอเทม, สำรวจห้อง, Our Memories, Continue) ปกติไม่ต้องแก้ |
| `js/script.js` | ชื่อตัวละคร/ภาพ sprite, รายชื่อฉาก, เทมเพลตหน้าหลัก/ตั้งค่า |
| `js/storage.js` | ค่าที่ถูกเซฟลงทุกไฟล์เซฟ (`inventory`, `flags`) |
| `assets/fonts/` | Courier Prime + Sarabun (SIL OFL) ใช้ได้ออฟไลน์ รองรับภาษาไทย |
| `assets/scenes`, `assets/characters`, `assets/ui/items`, `assets/gallery` | ภาพ **placeholder** (SVG) ให้แทนที่ด้วยงานจริง |

## แก้ข้อความอยู่ตรงไหน (ไม่ได้อยู่ใน index.html)

| ข้อความ | ไฟล์ |
|---|---|
| บทพูด / บรรยาย ไทย+อังกฤษ | `js/story.js` |
| ชื่อเกมหน้าเมนู, ชื่อปุ่ม/หน้า (Load, Settings, Items ...) | `js/data.js` → `VN.UI` |
| ชื่อและคำอธิบายไอเทม, ข้อความตอนสำรวจห้อง, ชื่อบท | `js/data.js` |
| ชื่อตัวละคร | `js/script.js` → `monogatari.characters` |

เขียนบทพูดแบบ อังกฤษก่อน ไทยตามหลัง (ถ้าไม่ใส่ไทย จะแสดงอังกฤษ):

```js
S('aoi', 'Hello.', 'สวัสดี')          // ตัวละครพูด
N('The rain begins.', 'ฝนเริ่มตก')    // บรรยาย
```

## ตัวละคร ซ้าย / กลาง / ขวา (เลือกให้ปรากฏหรือไม่ปรากฏ)

```js
stage({ left: 'aoi', center: 'mei', right: 'kai' })   // ครบสามตำแหน่ง
stage({ left: 'aoi', right: 'kai' })                  // ตรงกลางว่าง
stage({ center: 'mei' })                              // เหลือคนกลางคนเดียว
stage({})                                             // ไม่มีใครบนฉาก
stage({ left: 'aoi:happy' })                          // ระบุสีหน้า (ชื่อ sprite)
```

`stage` จะแสดงคนที่ระบุ และซ่อนคนอื่นให้เองทั้งหมด ไม่ต้องเขียน show/hide เอง (กด Back ย้อนได้)
ตัวละครใหม่: เพิ่มใน `monogatari.characters({...})` ที่ `js/script.js` แล้วใส่ภาพใน `assets/characters/<โฟลเดอร์>/`
ภาพตัวอย่างทั้งหมดเป็น placeholder ไม่มีตัวหนังสือ แทนที่ด้วยไฟล์จริงโดยใช้ชื่อเดิมได้เลย

## ระบบเก็บของ (Items)

- ปุ่ม **Items** ที่ quick menu ใช้ได้ทั้งตอนอ่านเรื่องและตอนสำรวจห้อง
- นิยามไอเทมใน `VN.ITEMS` (`js/data.js`) ภาพไอคอนอยู่ใน `assets/ui/items/`
- ให้/เอาไอเทมคืนจากสคริปต์: `'item add letter'` / `'item remove letter'`
- ไอเทมและ flag ถูกเซฟ/โหลดไปพร้อมไฟล์เซฟ และเรียก Back ย้อนได้
- `'flag set ชื่อ'` จำเหตุการณ์ในเรื่อง

## ระบบสำรวจห้อง (Investigation)

ใช้ในสคริปต์: `'investigate Study'` เรื่องจะหยุดจนผู้เล่นกด **Leave**

คำสั่งในโหมดสำรวจ: **Examine** (ตรวจ), **Move** (ไปห้องอื่น), **Talk** (คุยกับคน), **Present** (ยื่นไอเทมให้สิ่งของ/คน), **Items**

เพิ่มห้องใน `VN.LOCATIONS` (จุดคลิกใช้พิกัด % ของจอ: `x, y, w, h`) และกำหนดชุดสำรวจใน `VN.INVESTIGATIONS`
(`required` = ไอเทมที่ต้องเก็บให้ครบก่อนออกได้) ดูตัวอย่างและคำอธิบายทุกช่องที่หัวไฟล์ `js/data.js`

## Our Memories (ย้อนดู + Cutscene)

- ปลดล็อกบท: อัตโนมัติเมื่อขึ้นการ์ดหัวบท (`'chapter prologue'`) หรือ `'memory chapter prologue'`
- ปลดล็อก cutscene: `'memory cutscene cg_1'` (ไฟล์ใน `assets/gallery/`, ลงทะเบียนใน `VN.CUTSCENES`)
- บทที่มี `label` ใน `VN.CHAPTERS` จะกดย้อนดูได้ ส่วนที่ยังไม่มี label แสดงเป็นช่องล็อก
- ค่าที่ปลดล็อกเก็บใน localStorage ของเบราว์เซอร์ (ไม่ผูกกับไฟล์เซฟ)

## อื่น ๆ

- **Load**: หน้าโหลดแบบกริดสล็อต + แผงรายละเอียด (Load / Delete) มีแท็บ Saves / Auto-saves เปิดได้จากเมนูหลักและเมนูระหว่างเล่น
- **Auto**: ความเร็วปรับที่ Settings → Auto Speed (ขวา = เร็ว)
- **Continue** โหลดไฟล์เซฟล่าสุด (เซฟเอง หรือออโต้เซฟทุก 1 นาที ตั้งที่ `AutoSave` ใน `js/options.js`) ปุ่มจะจางถ้ายังไม่มีเซฟ
- **ภาษา**: ปุ่ม Thai / English ในหน้า Settings (จำค่าแล้วโหลดหน้าใหม่) ข้อความเรื่องเขียนด้วย `VN.T('English', 'ไทย')`
- แถบเสียง "Ambient Noise" ใช้ช่องเสียง `voice` ของเอนจิน
- ถ้าเพิ่มไฟล์ JS/ภาพใหม่ อย่าลืมเพิ่มใน `service-worker.js` (ถ้าเปิดใช้ ServiceWorkers) และเปลี่ยน `version` เมื่อแก้ไฟล์ที่แคช

## Links

[Monogatari](https://monogatari.io/) visual novel engine

## After Rain (Prologue)
- บท Prologue อยู่ใน `js/story.js` label `'Start'` (ไทย/อังกฤษ) จบแล้วต่อด้วย `'jump TestStart'`
- ส่วนทดสอบเดิม (ภาพสีเทา) ถูกเปลี่ยนเป็นหมวด **Test** (label `'TestStart'`, `'AfterStudy'`) อยู่หลัง Prologue
- ฉาก: `assets/scenes/` (bedroom, oxford, classroom, smoking, pizzeria)
- สีหน้า Jane: normal flat tired surprised gasp mutter calm sad soft / Bianca: normal shocked blush smile angry shy happy
  ใช้เช่น `stage({ left: 'jane:flat', right: 'bianca:smile' })`; `unk` = เบียงกาที่ยังแสดงชื่อ ???
