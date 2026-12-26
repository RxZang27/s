# ตักไข่ ถุงเงินเภสัช 🥚
- `index.html` หน้าผู้เล่น · `admin.html` หลังบ้าน · `config.js` ตั้งค่า · `Code.gs` ฐานข้อมูล Google · `music.js` เพลง · `mascot.js` รูปมาสคอต
## Deploy บน GitHub Pages
อัปโหลดทุกไฟล์ขึ้น repo → Settings → Pages → branch `main` / root → เปิด `/` และ `/admin.html` (รหัสหลังบ้านเริ่มต้น 2570 แก้ใน config.js)
## ฐานข้อมูลเรียลไทม์ผ่าน Google Apps Script
1. Google Sheet ใหม่ → Extensions → Apps Script → วางโค้ด `Code.gs` ทับทั้งหมด
2. Deploy → Manage deployments → ✏️ → Version: **New version** → Execute as: Me, Who has access: **Anyone** → Deploy (ถ้าเป็นครั้งแรกให้ New deployment แล้วกด Authorize)
3. ใส่ URL `/exec` ใน `BACKUP_URL` ของ `config.js`
## ฟีเจอร์หลังบ้าน
จำนวนไข่ในอ่าง = จำนวนของรางวัลที่จับได้จริง · ติ๊กนำไปจับ · ปรับจำนวน · อัปโหลดรูปรางวัล · 🔒 ล็อกรางวัล · Dashboard · ย้อนการเปลี่ยนแปลง · ดาวน์โหลด JSON
