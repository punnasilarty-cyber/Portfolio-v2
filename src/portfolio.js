// ข้อมูลพอร์ต คัดมาจาก Punnasin-Portfolio (src/content.ts + site.json/works.json บน gh-pages เมื่อ 2026-12-18)
// แก้ข้อมูลที่ไฟล์นี้ที่เดียว ห้ามแต่งเรื่องที่ไม่จริง

export const profile = {
  name: "Punnasin Namwat",
  thaiName: "ปุณณศิลป์ นามวัฒน์",
  intro: "นักเรียนชั้นมัธยมศึกษาปีที่ 4 สายการเรียนวิทย์–เทคโนโลยี โรงเรียนสุรวิทยาคาร",
  about: [
    "สวัสดีครับ ผมชื่อปุณณศิลป์ นามวัฒน์ (อาร์ตี้) ปัจจุบันเรียนอยู่ชั้นมัธยมศึกษาปีที่ 4 สายการเรียนวิทย์–เทคโนโลยี โรงเรียนสุรวิทยาคาร",
    "ผมสนใจคอมพิวเตอร์ เทคโนโลยี และคณิตศาสตร์ โดยเฉพาะการนำเทคโนโลยีมาใช้ให้เกิดประโยชน์ ผมจึงฝึกคิดอย่างเป็นขั้นตอนและแก้ปัญหาให้ตรงจุด เพื่อสร้างผลงานหรือเครื่องมือที่ช่วยอำนวยความสะดวกได้จริง",
    "เว็บนี้รวบรวมผลงานและสิ่งที่ผมได้ลองลงมือทำ ขอบคุณที่เข้ามาเยี่ยมชมครับ",
  ],
};

export const oldSite = "https://punnasilarty-cyber.github.io/portfolio/";

// Instagram ถูกซ่อนในเว็บเดิม (site.json ค่าเป็น "?") จึงไม่ใส่
export const contacts = [
  { name: "อีเมล", value: "punnasilarty@gmail.com", href: "mailto:punnasilarty@gmail.com" },
  { name: "Facebook", value: "Punnasin Namwat", href: "https://www.facebook.com/hopecore.or.real" },
  { name: "Discord", value: "csx.z" },
];

export const education = [
  { level: "ประถมศึกษาปีที่ 1–6", school: "โรงเรียนสังขะวิทยาคม", period: "2560 – 2565", logo: "schools/sangkha.png", website: "https://skwsc.ac.th/2026/", motto: "เลิศคุณธรรม ล้ำวิทยา พัฒนาสังคม" },
  { level: "มัธยมศึกษาปีที่ 1–3", school: "โรงเรียนสุรวิทยาคาร", period: "2566 – 2568", logo: "schools/sura.png", website: "https://sura.ac.th/", motto: "นตฺถิ ปญฺญาสมา อาภา: แสงสว่างเสมอด้วยปัญญาไม่มี" },
  { level: "มัธยมศึกษาปีที่ 4–6", school: "โรงเรียนสุรวิทยาคาร", period: "2569 – 2571 (คาดว่าจบ)", logo: "schools/sura.png", website: "https://sura.ac.th/", motto: "ความประพฤตินำหน้า วิชาตามหลัง", program: "สายการเรียน วิทย์–เทคโนโลยี", why: "ชอบคอมและเทคโนโลยี", current: true },
];

const term = "IS2 · ภาคเรียนที่ 2 ปีการศึกษา 2569";

// ผลงานที่มีรูป แสดงเป็นแถวใหญ่
export const works = [
  { title: "อินโฟกราฟิก: สระน้ำสะอาด เริ่มได้จากพวกเราทุกคน", kind: term, summary: "สรุปผลโครงงานกลุ่มเรื่องปัญหาการเน่าเสียของสระน้ำโรงเรียนสุรวิทยาคาร จากแบบสอบถามนักเรียน 30 คน ปัญหาที่ค่าเฉลี่ยสูงสุดคือการทิ้งขยะไม่ลงถัง (4.04)", image: "works/1795790969563.jpg", ratio: 1600 / 900 },
  { title: "แผ่นพับ: ร่วมกันดูแลแหล่งน้ำของเรา", kind: term, summary: "สรุปผล อภิปรายผล และข้อเสนอแนะ เช่น มีถังขยะให้เพียงพอ จัดระบบบำบัดน้ำเสีย และให้ทุกคนช่วยกันดูแลสระน้ำ", image: "works/1795790969564.jpg", ratio: 1536 / 1024 },
];

// ไฟล์รายงาน: PDF/Word และรูปทีละหน้าใน public/docs (แปลงจาก PDF ถ้าแก้รายงานต้องแปลงใหม่)
const report = (id, count) => ({
  pdf: `docs/${id}.pdf`,
  docx: `docs/${id}.docx`,
  pages: Array.from({ length: count }, (_, i) => `docs/${id}-${i + 1}.jpg`),
});
export const reports = [
  { title: "ส่วนหน้ารายงาน", summary: "ปก บทคัดย่อ กิตติกรรมประกาศ และสารบัญ", ...report("front", 5) },
  { title: "เนื้อหารายงาน", summary: "เนื้อหาบทที่ 1–5 อ้างอิง และประวัติผู้ศึกษา ฉบับแก้ 001", ...report("report", 13) },
];

export const survey = {
  title: "ผลแบบสอบถาม: ปัญหาสระน้ำเน่าเสีย",
  note: "ค่าเฉลี่ยตามตารางในรายงาน คะแนนเต็ม 5 ระดับ 3.50 – 4.49 แปลว่า “มาก”",
  items: [
    { label: "การทิ้งขยะไม่ลงถัง", mean: 4.04 },
    { label: "จำเป็นต้องมีมาตรการบำบัดน้ำเสียเร่งด่วน", mean: 4.02 },
    { label: "กลิ่นเหม็นและยุงหรือแมลงรบกวน", mean: 3.94 },
    { label: "กระทบทัศนียภาพและความเป็นระเบียบ", mean: 3.92 },
    { label: "น้ำเสียจากอาคารหรือร้านค้าไหลลงสระ", mean: 3.86 },
    { label: "ขาดการดูแลและทำความสะอาดสม่ำเสมอ", mean: 3.74 },
    { label: "กังวลว่าเป็นแหล่งสะสมเชื้อโรค", mean: 3.7 },
  ],
};

export const learning = {
  interests: "คอมพิวเตอร์ · เทคโนโลยี · คณิตศาสตร์",
  skills: [
    { name: "เก็บข้อมูล", proof: "แบบสอบถามโครงงานกลุ่ม" },
    { name: "วิเคราะห์", proof: "จัดอันดับปัญหาด้วยค่าเฉลี่ย" },
    { name: "สื่อสาร", proof: "แผ่นพับให้คนทั่วไปเข้าใจ" },
    { name: "เทคโนโลยี", proof: "ทำเว็บพอร์ตโฟลิโอของตัวเอง" },
  ],
  goal: "นำเทคโนโลยีมาสร้างผลงานหรือเครื่องมือที่ช่วยอำนวยความสะดวกได้จริง",
};

// เกียรติบัตรและกิจกรรม: เพิ่มจากหน้าแก้ไขเว็บ (/edit/) หมวดที่ว่างจะไม่แสดงบนเว็บ
export const certificates = [];
export const activities = [];

// หัวข้อต่าง ๆ บนหน้าเว็บ แก้จากหน้าต่างแก้ไขได้
export const ui = {
  heroLabel: "PORTFOLIO",
  aboutTitle: "เกี่ยวกับฉัน",
  educationTitle: "ประวัติการศึกษา",
  worksTitle: "การสื่อสารและการนำเสนอ (IS2)",
  worksSub: "โครงงานกลุ่ม: ปัญหาการเน่าเสียของสระน้ำโรงเรียนสุรวิทยาคาร",
  activitiesTitle: "กิจกรรม",
  certificatesTitle: "เกียรติบัตร",
  contactTitle: "ติดต่อ",
};

// ส่วนที่เปิดหรือซ่อนได้
export const show = { about: true, education: true, works: true, survey: false, learning: false };
