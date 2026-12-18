# Portfolio v2

พอร์ตโฟลิโอของปุณณศิลป์ นามวัฒน์ — Next.js (static export) + Tailwind CSS 4

```
npm install
npm run build
npx serve out
```

- ข้อมูลในหน้าแก้ที่ `src/portfolio.js` คำแปลอังกฤษที่ `src/en.json` (ใช้ข้อความไทยเป็นคีย์)
- เอกสารอยู่ใน `public/docs` รูปทีละหน้าแปลงจาก PDF
- แก้เนื้อหาจากหน้าเว็บได้ที่ `/edit/` (ล็อกอินด้วย GitHub token) ข้อมูลที่แก้เก็บเป็น `site.json` และ `uploads/` ในสาขา gh-pages
- ขึ้นเว็บด้วย `bash scripts/deploy.sh` (เก็บของที่แก้จากหน้าเว็บไว้ ไม่ทับ)
