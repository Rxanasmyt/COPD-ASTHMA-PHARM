export const CLINICS = ["COPD", "Asthma"] as const;
export const VISIT_TYPES = ["OPD", "ER", "Admit"] as const;

export const CONTROLLER_DRUGS = [
  { id: "anoro", name: "Anoro Ellipta (UMECLIDINIUM+Vilanterol)", puffs: 30 },
  { id: "budesonide", name: "Budesonide MDI 200 mcg", puffs: 200 },
  { id: "seretide_mdi", name: "Seretide MDI 25/250 mcg", puffs: 120 },
  { id: "seretide_accu", name: "Seretide Accuhaler 50/250 mcg", puffs: 60 },
  { id: "symbicort", name: "Symbicort Turbuhaler 160/4.5 mcg", puffs: 60 },
];

export const RELIEVER_DRUGS = [
  { id: "ventolin", name: "Ventolin MDI 100 mcg", puffs: 200 },
  { id: "berodual", name: "Berodual MDI", puffs: 200 },
];

export const USAGE_FREQUENCIES = [
  "1 puff OD",
  "1 puff BID",
  "2 puff BID",
  "1 puff TID",
  "1 puff QID",
  "PRN for SOB",
];

export const ADHERENCE_LEVELS = [
  { label: "100% : ใช้ยาทุกวัน", value: 100 },
  { label: "95% : ลืมใช้ยา ~1-3 ครั้ง/เดือน", value: 95 },
  { label: "90% : ลืมใช้ยา ~4–6 ครั้ง/เดือน", value: 90 },
  { label: "80% : ลืมใช้ยา ~2–3 ครั้ง/สัปดาห์", value: 80 },
  { label: "70% : ลืมใช้ยา ~4–6 ครั้ง/สัปดาห์", value: 70 },
  { label: "50% : ใช้ยาแต่ใช้ผิด", value: 50 },
  { label: "0% : ไม่ใช้ยาเลย", value: 0 },
];

export const TECHNIQUE_FAIL_REASONS = [
  "ไม่พ่นลมหายใจออกก่อนสูดยา",
  "สูดยาไม่ลึก/ไม่แรงพอ",
  "กดยากับการสูดไม่สัมพันธ์กัน (MDI)",
  "ไม่กลั้นหายใจหลังสูดยา",
  "ไม่ทำความสะอาดปากหลังใช้ (ICS)",
  "เปิดฝาครอบยาไม่ถูกต้อง",
];

export const DRP_TYPES = [
  "เทคนิคการใช้ยาพ่นไม่ถูกต้อง",
  "ความร่วมมือในการใช้ยาต่ำ",
  "สงสัยใช้ SABA เกินความจำเป็น",
  "อาการไม่พึงประสงค์จากยา",
  "ข้อห้ามใช้ / Drug interaction",
];

export const DRP_TECHNIQUE_DETAILS = [
  "ไม่พ่นลมหายใจออกก่อนสูดยา",
  "สูดยาไม่ลึก/ไม่แรงพอ",
  "กดยากับการสูดไม่สัมพันธ์กัน (MDI)",
  "ไม่กลั้นหายใจหลังสูดยา",
  "ไม่ทำความสะอาดปากหลังใช้ (ICS)",
  "เปิดฝาครอบยาไม่ถูกต้อง",
];

export const DRP_ADHERENCE_DETAILS = [
  "ลืมใช้ยาพ่น",
  "ไม่มียาพ่นใช้/ยาหมด",
  "ไม่เข้าใจวิธีใช้ยาพ่น",
  "ใช้ยาไม่ถูกต้องตามแพทย์สั่ง",
  "เกิด ADR ทำให้ไม่สามารถใช้ยาพ่น",
];

export const INTERVENTION_TYPES = [
  "สอนเทคนิคการใช้ยาพ่นใหม่",
  "แนะนำความสำคัญของยา Controller",
  "เสนอปรับเพิ่มขนาดยา (Step-up)",
  "เสนอปรับลดขนาดยา (Step-down)",
  "เสนอเปลี่ยนรูปแบบยาพ่นให้เหมาะสม",
  "จัดการอาการไม่พึงประสงค์",
  "ประสานงานส่งต่อแพทย์",
  "จัดทำอุปกรณ์ช่วยจำการใช้ยา"
];
