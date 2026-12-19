# เว็บรับคำขอใบเสนอราคา มะขามหวาน (ไม่มีค่าใช้จ่าย)

ไฟล์ในโฟลเดอร์นี้
- `index.html` หน้าแรก = แคตตาล็อกพลิกหน้า (รูปอยู่ใน `catalogue/img/`, PDF ใน `catalogue/`)
- `quote/index.html` หน้าเว็บรับคำขอใบเสนอราคา (ฟอร์ม)
- `images/` ใส่รูปสินค้า
- `apps-script/Code.gs` โค้ดที่รับข้อมูลจากฟอร์มไปลง Google Sheets และให้คะแนนลูกค้า
- `names.html` ตัวเลือกชื่อร้าน

## 1. แก้ชื่อร้าน สินค้า และรูป
เปิด `quote/index.html` หาบล็อก `EDIT HERE` ด้านล่างไฟล์
- `SITE.name` / `SITE.mark` ชื่อร้านและตัวอักษรโลโก้
- `PRODUCTS` เพิ่มสินค้าใหม่ = copy บล็อก `{ ... }` หนึ่งก้อนแล้วแก้ข้อความ
- รูป: วางไฟล์ เช่น `images/sweet-tamarind.jpg` แล้วใส่ใน `image: "images/sweet-tamarind.jpg"` ถ้าเว้นว่างจะใช้ภาพวาดแทน
- สเปกตอนนี้: Khanti Size B กล่องละ 13 kg, 1 ตู้ = 1,370 กล่อง (17,810 kg) ถ้าเปลี่ยนให้แก้ใน `specs`
- **ห้ามใส่ราคาในเว็บหรือในโฟลเดอร์นี้** เพราะโฟลเดอร์นี้จะถูกอัปขึ้น GitHub แบบ public ราคาเก็บแยกไว้ที่ `notes/pricing-internal.md`

## 2. ต่อฟอร์มเข้า Google Sheets (ประมาณ 10 นาที)
1. สร้าง Google Sheet ใหม่ (ด้วยบัญชีที่ภีมหรือภามใช้ประจำ)
2. เมนู Extensions → Apps Script ลบโค้ดเดิม แล้ววางเนื้อหา `apps-script/Code.gs` ทั้งหมด กด Save
3. เลือกฟังก์ชัน `setup` แล้วกด Run หนึ่งครั้ง (Google จะขอสิทธิ์ ให้กด Allow) จะได้แท็บ `Leads` พร้อมหัวตาราง ช่อง Status แบบ dropdown และสีตามระดับลูกค้า
4. กด Deploy → New deployment → เลือกชนิด Web app
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Copy URL ที่ได้ (ลงท้ายด้วย `/exec`) ไปใส่ใน `quote/index.html` ตรง `formEndpoint: ""`
6. ถ้าแก้ `Code.gs` ภายหลัง ต้อง Deploy → Manage deployments → Edit → Version: New version ไม่งั้นเว็บจะยังใช้โค้ดเก่า
7. (ไม่บังคับ) ใส่อีเมลใน `NOTIFY_EMAIL` เพื่อให้ส่งอีเมลแจ้งทุกครั้งที่มีลูกค้าระดับ Hot

เปิด Sheet บนมือถือผ่านแอป Google Sheets ได้เลย กดตัวกรองที่คอลัมน์ Tier หรือ Country เพื่อแยกกลุ่มลูกค้า

## 3. คะแนนคัดกรองลูกค้า (0–100)
| ข้อมูล | คะแนน |
|---|---|
| จำนวนตู้ 1 / 2–4 / 5 ขึ้นไป | 15 / 25 / 30 |
| ต้องการ ด่วน / 1–3 เดือน / 3–6 เดือน / แค่ถามราคา | 25 / 20 / 10 / 0 |
| ประเภท Importer หรือ Distributor / Wholesaler หรือ Food manufacturer / Retailer / บุคคล | 20 / 15 / 8 / 0 |
| มีชื่อบริษัท | 5 |
| มีเว็บหรือเพจบริษัท | 10 |
| เลือก FOB หรือ CIF ชัดเจน | 5 |
| ระบุท่าเรือปลายทาง | 5 |

**Hot** 70 ขึ้นไป = ตามทันที, **Warm** 40–69 = ตามภายในไม่กี่วัน, **Cold** ต่ำกว่า 40 = ส่งข้อมูลทั่วไปไปก่อน
ปรับคะแนนได้ในฟังก์ชัน `scoreLead_` ใน `Code.gs`

คอลัมน์ที่กรอกเองใน Sheet: **Status** (New / Contacted / Quoted / Negotiating / Won / Lost / Spam), **Owner** (ใครดูแล), **Next step / notes**

## 4. เอาเว็บขึ้นออนไลน์ฟรี
ทางที่ง่ายที่สุดคือ GitHub Pages
1. สร้าง repository แบบ public บน GitHub แล้วอัปโหลดไฟล์ในโฟลเดอร์นี้ (ไม่ต้องอัป `apps-script/` ก็ได้)
2. Settings → Pages → Source: Deploy from a branch → `main` / root → Save
3. รอสักครู่ จะได้ลิงก์ `https://<username>.github.io/<repo>/`

## 5. ลิงก์ที่ใช้ในสตอรี่ Snapchat
เติม `?src=snap` ท้ายลิงก์ เช่น `https://<username>.github.io/<repo>/?src=snap` (หน้าแคตตาล็อก) หรือ `https://<username>.github.io/<repo>/quote/?src=snap#quote` (ตรงไปที่ฟอร์ม)
คอลัมน์ Source ใน Sheet จะบอกว่าลูกค้ามาจากสตอรี่ ถ้าลงหลายช่องทางให้เปลี่ยนคำได้ เช่น `?src=snap-dec`

## ข้อควรระวัง
- เว็บเป็นสาธารณะ ห้ามใส่ข้อมูลภายในบริษัท ราคาทุน หรือเบอร์ส่วนตัวที่ไม่อยากเปิดเผย
- Google Sheet เป็นของเราคนเดียว ลูกค้าเห็นแค่ฟอร์ม ไม่เห็นข้อมูลใน Sheet
- ฟอร์มมีช่องดักบอทที่ซ่อนไว้แล้ว ถ้ามีสแปมให้ติด Status = Spam
