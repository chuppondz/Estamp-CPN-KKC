# E-stamp Central Khonkaen Campus

เว็บแอป (React + Vite) สำหรับบันทึกเคส E-stamp ค่าที่จอดรถ แทนการกรอกแบบฟอร์มกระดาษแล้วสรุปลง Excel

## ฟีเจอร์

- **บันทึกเคส**: วันที่/เวลา, ทะเบียนรถ (ไม่บังคับ), ใบเสร็จหลายใบต่อเคส (เลือกชื่อร้านแบบค้นหาได้ + จำนวนเงิน)
- **แถบชำระค่าจอดเงินสด** (แยกจากเคส E-stamp): วันที่/เวลา, ทะเบียน, จำนวนเงิน, เหตุผล (เลือก หรือ "อื่นๆ" แล้วระบุ), ผู้บันทึก
- **แถบ The1 Exclusive**: ใส่จำนวนเงิน (บาท) ที่ลูกค้ามาเพิ่มชั่วโมงจอด แล้วกดบันทึก
- **รายการเคส**: ดู/แก้ไข/ลบ ตามวันที่
- **สรุปข้อมูล (รายวัน / รายเดือน / เลือกช่วงวันที่ย้อนหลังจากปฏิทิน)**: จำนวนเคส, จำนวนใบเสร็จ, ยอดใช้จ่ายรวม, ค่าจอดเงินสด, The1 Exclusive, Top 10 ร้านค้า (ยอดรวม + เฉลี่ยต่อใบเสร็จ), เหตุผลชำระเงินสด, ตารางรายวัน (โหมดรายเดือน)
- **Export Excel (.xlsx)**: ชีตสรุป (Top 10 ร้านค้า + ภาพรวม), รายวัน, ร้านค้าทั้งหมด, รายการเคส, รายการใบเสร็จ, รายชั่วโมง, ค่าจอดเงินสด, The1 Exclusive
- **ตั้งค่า**: เพิ่ม/ลบรายชื่อร้าน และรายชื่อผู้บันทึก (เพิ่มชื่อใหม่จากช่องผู้บันทึกในฟอร์มได้ด้วย), ใส่ข้อมูลตัวอย่าง

## การเก็บข้อมูล

- ถ้าตั้งค่า `VITE_SUPABASE_URL` และ `VITE_SUPABASE_ANON_KEY` ไว้ แอปจะเก็บข้อมูลที่ **Supabase**
- ถ้าไม่ได้ตั้งค่า แอปจะเก็บข้อมูลในเบราว์เซอร์ (localStorage) ใช้สำหรับทดลอง/mock-up
- โค้ดส่วนนี้อยู่ที่ `src/lib/store.js`

## ติดตั้ง Supabase (หลังบ้าน)

1. สร้างโปรเจกต์ที่ https://supabase.com (เลือก Region: Southeast Asia (Singapore))
2. ไปที่ **SQL Editor > New query** วางเนื้อหาไฟล์ [`supabase/schema.sql`](supabase/schema.sql) ทั้งไฟล์ แล้วกด **Run** (สร้างตาราง, สิทธิ์ และรายชื่อร้านเริ่มต้น)
3. ไปที่ **Project Settings > API** คัดลอก **Project URL** และ **anon / publishable key**

> ตอนนี้ยังไม่มีระบบ login: ใครมีลิงก์เว็บก็เปิดดูและบันทึกได้ อย่าแชร์ลิงก์ออกนอกทีม
> ห้ามใช้ service_role key ในหน้าเว็บ

### เปิดระบบ login (ภายหลัง)

1. Supabase > **Authentication > Users > Add user** สร้างบัญชีพนักงาน (ติ๊ก Auto Confirm) และปิด **Allow new users to sign up**
2. รันไฟล์ [`supabase/require-login.sql`](supabase/require-login.sql) ใน SQL Editor
3. เพิ่ม environment variable `VITE_REQUIRE_LOGIN=true` ใน Cloudflare Pages แล้ว Retry deployment

## Deploy หน้าเว็บด้วย Cloudflare Pages

1. Cloudflare Dashboard > **Workers & Pages > Create > Pages > Connect to Git** เลือก repo นี้
2. ตั้งค่า build
   - Production branch: `main`
   - Framework preset: `React (Vite)` (หรือ None)
   - Build command: `npm run build`
   - Build output directory: `dist`
3. **Environment variables** (ทั้ง Production และ Preview)
   - `VITE_SUPABASE_URL` = Project URL จาก Supabase
   - `VITE_SUPABASE_ANON_KEY` = anon / publishable key
4. กด **Save and Deploy** หลังจากนี้ทุกครั้งที่ push ขึ้น `main` เว็บจะอัปเดตเอง
   (ถ้าเพิ่ม/แก้ environment variables ภายหลัง ต้องกด Retry deployment ใหม่ เพราะค่าถูกฝังตอน build)

## เริ่มใช้งาน

```bash
npm install
cp .env.example .env.local   # ใส่ค่า Supabase (ถ้าไม่ใส่ จะใช้โหมดเก็บในเบราว์เซอร์)
npm run dev      # เปิดที่ http://localhost:5173
npm run build    # ไฟล์สำหรับ deploy อยู่ใน dist/
```

`VITE_DEMO=1 npm run build` จะเริ่มด้วยข้อมูลตัวอย่างเมื่อยังไม่มีข้อมูล (ใช้ทำ mock-up)

## ปรับแต่ง

- รายชื่อร้านเริ่มต้น: `src/lib/shops.js` (หรือแก้ในหน้า "ตั้งค่า")
- เหตุผลชำระเงินสด: `src/lib/constants.js`
