export interface NursingFlashcard {
  id: string;
  category: string;
  question: string;
  answer: string;
  keyPoint: string;
}

/**
 * Curated General Foundational Nursing Study Flashcards (Textbook Reference Only)
 */
export const NURSING_FLASHCARDS: NursingFlashcard[] = [
  {
    id: 'vitals-normal',
    category: '生命体征',
    question: '成人安静状态下，正常腋温、脉搏、呼吸与血压参考范围分别是多少？',
    answer: '腋温 36.0–37.0 ℃；脉搏 60–100 次/分；呼吸 16–20 次/分；正常血压 < 120/80 mmHg。',
    keyPoint: '测量脉搏与呼吸时避免让受检者刻意控制呼吸节律。',
  },
  {
    id: 'aseptic-zone',
    category: '无菌技术',
    question: '铺好无菌盘后的有效使用时间及无菌持物钳（干式保存）的更换频率？',
    answer: '无菌盘有效期一般不超过 4 小时；干式保存的无菌持物钳及容器每 4 小时更换一次。',
    keyPoint: '无菌包潮湿或疑似污染时必须重新灭菌，不可继续使用。',
  },
  {
    id: 'penicillin-test',
    category: '药物过敏',
    question: '青霉素皮内试验的标准皮试液浓度、注射剂量与观察时间？',
    answer: '标准浓度 200–500 U/mL，皮内注射 0.1 mL（含 20–50 U），20 分钟后观察结果。',
    keyPoint: '停药超过 3 天或更换批号时需按规范重新进行皮试。',
  },
  {
    id: 'iv-drop-formula',
    category: '静脉输液',
    question: '已知输液总量（mL）、计划时间（min）与滴系数（滴/mL），如何计算每分钟滴数？',
    answer: '每分钟滴数 = [ 液体总量(mL) × 滴系数(滴/mL) ] ÷ 输液时间(min)。',
    keyPoint: '常用输液器滴系数为 15 或 20 滴/mL，精密/儿科滴管常用 60 滴/mL。',
  },
  {
    id: 'cpr-params',
    category: '急救基础',
    question: '成人高质量心肺复苏（CPR）的胸外按压频率、深度与按压通气比？',
    answer: '频率 100–120 次/分；深度 5–6 cm；单人或双人成人基础复苏按压与通气比为 30:2。',
    keyPoint: '每次按压后须保证胸廓充分回弹，尽量减少按压中断。',
  },
  {
    id: 'oxygen-conc',
    category: '给氧护理',
    question: '鼻导管吸氧时，氧流量（L/min）与吸入氧浓度（%）的常用估算公式？',
    answer: '吸入氧浓度(%) = 21 + 4 × 氧流量(L/min)。',
    keyPoint: '慢阻肺等 II 型呼吸衰竭常采用低流量（1–2 L/min）、低浓度持续给氧。',
  },
  {
    id: 'potassium-rules',
    category: '水电解质',
    question: '静脉补钾的「四不宜」核心安全原则是什么？',
    answer: '不宜过浓（常 ≤ 0.3%）、不宜过快、不宜过多、不宜过早（见尿补钾，尿量常 > 40 mL/h）。',
    keyPoint: '严禁将高浓度氯化钾直接静脉推注，以防引发严重心律失常。',
  },
  {
    id: 'shock-position',
    category: '体位护理',
    question: '休克患者常采用哪种经典体位？其生理学目的是什么？',
    answer: '中凹卧位：抬高头胸部约 10°–20°（利于呼吸），抬高下肢约 20°–30°（利于静脉回流）。',
    keyPoint: '注意保暖但避免体表局部直接过热，以免外周血管扩张。',
  },
  {
    id: 'pressure-injury',
    category: '皮肤护理',
    question: '压力性损伤 1 期与 2 期的关键肉眼鉴别点是什么？',
    answer: '1 期表现为皮肤完整、指压不变白的局限性红斑；2 期已出现部分皮层缺失或完整/破溃的血清性水疱。',
    keyPoint: '预防核心在于定时翻身减压、保持床单位平整干燥与合理营养。',
  },
  {
    id: 'blood-check',
    category: '输血安全',
    question: '静脉输血前「三查八对」中的核心核对要点及取血后输注前原则？',
    answer: '须双人核对受血者姓名、床号、住院号、血袋号、血型、交叉配血结果、血液种类与剂量；切勿剧烈震荡或自行加温。',
    keyPoint: '开始输血前 15 分钟宜慢速滴注并密切观察有无不良反应。',
  },
  {
    id: 'pupil-observe',
    category: '病情观察',
    question: '正常自然光线下成人瞳孔直径范围？瞳孔缩小与散大分别常见于哪些情况？',
    answer: '正常直径 2–5 mm，双侧等大等圆、对光反射灵敏；< 2 mm 为缩小，> 5 mm 为散大。',
    keyPoint: '双侧瞳孔不等大伴意识改变时需高度警惕颅内压增高或脑疝风险。',
  },
  {
    id: 'glucose-unit',
    category: '指标换算',
    question: '临床血糖单位 mmol/L 与 mg/dL 之间如何快速换算？',
    answer: 'mg/dL ≈ mmol/L × 18（精确系数 18.0182）；反之 mmol/L ≈ mg/dL ÷ 18。',
    keyPoint: '例如空腹血糖 5.6 mmol/L 约合 101 mg/dL。',
  },
];
