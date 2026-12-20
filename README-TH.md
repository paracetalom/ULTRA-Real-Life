# เว็บ KHUNTEE (มะขามหวานส่งออก)

เว็บเป็น React + TypeScript + Vite + GSAP ขึ้นออนไลน์ฟรีด้วย GitHub Pages (Deploy from a branch: `main` / root)
แคตตาล็อกพลิกหน้าเดิม (ULTRA Real Life) ยังอยู่ที่ `/catalogue/` และ PDF ที่ `/catalogue/ultra-real-life-catalogue-2027.pdf`

## โครงไฟล์
- `web/` **โค้ดต้นฉบับของเว็บ** แก้ที่นี่เท่านั้น
- `index.html`, `assets/`, `favicon.svg`, `og.jpg` ที่ root คือ **ไฟล์ที่ build แล้ว** ห้ามแก้ด้วยมือ ให้รัน `npm run build` แล้ว commit ใหม่
- `web/src/content/site.ts` **ไฟล์เดียวที่ต้องแก้ข้อมูลธุรกิจ** ชื่อแบรนด์ อีเมล WhatsApp Snapchat LINE ลิงก์ฟอร์ม Google Sheets สเปกสินค้า ตลาด และรายการสินค้า (เพิ่มข้าวในอนาคตได้ที่ `PRODUCTS`)
- `web/src/components/` แต่ละ section ของหน้าเว็บ (Hero, Origin, ProductStory, Specs, Quality, GlobalMap, Inquiry, Footer)
- `web/src/assets/photos/` รูปที่ปรับสีแล้ว สร้างจาก `scripts/grade-photos.py`
- `photos-src/` รูปต้นฉบับที่ลูกค้าส่งมา
- `apps-script/Code.gs` โค้ดรับฟอร์มลง Google Sheets (ไม่ได้ขึ้นเว็บ)
- `catalogue/` แคตตาล็อกพลิกหน้าและ PDF เดิม

**ห้ามใส่ราคาในไฟล์ใดๆ ของ repo นี้** เพราะ repo เป็น public ราคาเก็บไว้ที่ `notes/pricing-internal.md` ในโฟลเดอร์โปรเจกต์เท่านั้น

## แก้ข้อมูลติดต่อ
เปิด `web/src/content/site.ts` แล้วใส่ค่าใน `contact` ช่องไหนเว้นว่าง `""` จะไม่แสดงบนเว็บ
- `whatsapp` ใส่ตัวเลขพร้อมรหัสประเทศ ไม่ต้องมี + เช่น `66812345678`
- `origin` ตอนนี้เขียนว่า Phetchabun, Thailand ช่วยยืนยันกับซัพพลายเออร์

## เปลี่ยนรูป
1. วางรูปใหม่ใน `photos-src/`
2. แก้ชื่อไฟล์และกรอบตัดใน `SOURCES` ของ `scripts/grade-photos.py`
3. รัน `python3 scripts/grade-photos.py` (ต้องมี Python + Pillow + numpy)
4. รัน `python3 scripts/build-relief.py` เพื่อสร้างแผนที่ผิวนูนใน `web/src/assets/relief/` ใหม่ ถ้าข้ามขั้นนี้ แสงเงาจะไม่ตรงกับรูปใหม่

## แสงเงาบนเว็บ
- ส่วนสีมืดใช้โคมไฟดวงเดียวกันทั้งหน้า (`web/src/lib/lamp.ts`) ตามเมาส์ ส่วนบนมือถือโคมเคลื่อนเอง
- รูปที่แสงตกกระทบได้ใช้ `LitPhoto` ปรับความสว่างได้ที่ `LOOK` ในแต่ละ section (`ambient` = ความสว่างพื้น, `strength` = แรงไฟ, `reach` = ระยะไฟ, `height` = ความสูงของเงา)
- ส่วนสีงาช้างใช้ `Sunlight` (เงาใบมะขาม) และเงาตัวเลขหมุนตามการเลื่อน
- เครื่องที่ไม่มี WebGL จะเห็นรูปปกติ
- เครื่องที่ปิด animation ของระบบไว้จะเห็นหน้าแบบนิ่ง (แสงยังตามเมาส์) และกดปุ่ม Turn on animation ได้ เวลาทดสอบให้ดูทั้งสองแบบด้วย `?motion=on` และ `?motion=off` เว็บจะจำค่าล่าสุดไว้

## รันบนเครื่อง
```
npm install
npm run dev      # เปิด http://localhost:5173
npm run build    # สร้างไฟล์จริงลงที่ root ของ repo (index.html + assets/) ต้อง commit ด้วย
```

## เอาขึ้นออนไลน์
GitHub Pages ตั้งไว้เป็น Deploy from a branch → `main` / `(root)` อยู่แล้ว จึงไม่ต้องตั้งค่าเพิ่ม
1. แก้โค้ดใน `web/`
2. รัน `npm run build` (ไฟล์ที่ root จะถูกสร้างใหม่)
3. commit ทั้ง `web/` และไฟล์ที่ build แล้ว แล้ว push เข้า `main`
4. รอ 1–2 นาที แล้วเปิด `https://paracetalom.github.io/ULTRA-Real-Life/` (ตัวพิมพ์ใหญ่เล็กต้องตรง)

## ต่อฟอร์มเข้า Google Sheets (ประมาณ 10 นาที)
1. สร้าง Google Sheet ใหม่ → Extensions → Apps Script วางเนื้อหา `apps-script/Code.gs` ทั้งหมด → Save
2. เลือกฟังก์ชัน `setup` → Run หนึ่งครั้ง (กด Allow)
3. Deploy → New deployment → Web app, Execute as: **Me**, Who has access: **Anyone**
4. Copy URL ที่ลงท้าย `/exec` ไปใส่ `formEndpoint` ใน `web/src/content/site.ts` แล้ว push
5. ถ้าแก้ `Code.gs` ภายหลัง ต้อง Deploy → Manage deployments → Edit → Version: New version

ฟอร์มส่งช่องเหล่านี้: `name, company, country, email, phone (WhatsApp), port, containers, incoterm, grade, product, message, source, page`
หมายเหตุ: ฟอร์มใหม่ไม่มีช่อง "ต้องการเมื่อไร" และ "ประเภทธุรกิจ" ตามที่ brief ระบุ คะแนน Hot/Warm/Cold ใน `scoreLead_` จึงได้สูงสุดน้อยลง ปรับเกณฑ์ได้ใน `Code.gs`

## ลิงก์สำหรับสตอรี่ Snapchat
เติม `?src=snap` ท้ายลิงก์ เช่น `https://paracetalom.github.io/ULTRA-Real-Life/?src=snap#contact` (ตรงไปที่ฟอร์ม) คอลัมน์ Source ใน Sheet จะบอกว่ามาจากสตอรี่
