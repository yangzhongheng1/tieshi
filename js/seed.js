/* 初始数据：食材库 / 动作库 / 五分化模板
   营养值均为「每 100g 可食部」，取自 USDA / 中国食物成分表的常见近似值。
   食物库只保留本人实际会吃的，避免搜索时出现不吃的选项。 */

export const SEED_FOODS = [
  /* 只保留本人实际会吃的食物，避免搜索时出现不吃的选项。 */

  /* ---------- 主食 / 碳水 ---------- */
  { id: 'f_rice_raw',    name: '大米（生）',      cat: '主食', kcal: 346, p: 7.9, f: 0.9, c: 77.2, fiber: 0.7, v: 3, serving: { label: '1 碗', grams: 130 }, servings: [{ label: '2 碗', grams: 260 }] },
  { id: 'f_bread_white', name: '白面包',          cat: '主食', kcal: 265, p: 9.0, f: 3.2, c: 49.0, fiber: 2.7, v: 3, serving: { label: '1 片', grams: 30 }, servings: [{ label: '2 片', grams: 60 }, { label: '3 片', grams: 90 }, { label: '4 片', grams: 120 }, { label: '5 片', grams: 150 }] },
  { id: 'f_potato_raw',  name: '土豆（生）',      cat: '主食', kcal: 77, p: 2.0, f: 0.1, c: 17.5, fiber: 2.2 },

  /* ---------- 肉蛋 ---------- */
  { id: 'f_egg',         name: '鸡蛋（水煮）',    cat: '肉蛋', kcal: 155, p: 12.6, f: 10.6, c: 1.1, fiber: 0, v: 2, serving: { label: '1 个', grams: 70 } },
  { id: 'f_chicken_cooked', name: '鸡胸肉（熟）', cat: '肉蛋', kcal: 160, p: 30.0, f: 3.5, c: 0, fiber: 0 },
  { id: 'f_chicken_thigh', name: '鸡腿肉（去皮生）', cat: '肉蛋', kcal: 119, p: 19.5, f: 4.3, c: 0, fiber: 0 },
  { id: 'f_wing',        name: '鸡翅（生）',      cat: '肉蛋', kcal: 202, p: 18.0, f: 14.0, c: 0, fiber: 0 },
  { id: 'f_beef_loin',   name: '牛里脊（вырезка，生）', cat: '肉蛋', kcal: 133, p: 21.0, f: 5.0, c: 0, fiber: 0, v: 3 },
  { id: 'f_beef_brisket', name: '牛腩（грудинка，生）', cat: '肉蛋', kcal: 250, p: 17.0, f: 20.0, c: 0, fiber: 0, v: 3 },
  { id: 'f_beef_shoulder', name: '牛肩肉（лопатка，生）', cat: '肉蛋', kcal: 180, p: 20.0, f: 11.0, c: 0, fiber: 0 },
  { id: 'f_beef_shank',  name: '牛腱（голяшка，生）', cat: '肉蛋', kcal: 130, p: 20.0, f: 4.0, c: 0, fiber: 0 },
  { id: 'f_beef_round',  name: '牛臀肉（кострец，生）', cat: '肉蛋', kcal: 140, p: 22.0, f: 5.0, c: 0, fiber: 0 },
  { id: 'f_beef_ribeye', name: '牛眼肉（рибай，生）', cat: '肉蛋', kcal: 250, p: 19.0, f: 19.0, c: 0, fiber: 0 },
  { id: 'f_beef_neck',   name: '牛颈肉（шея，生）', cat: '肉蛋', kcal: 190, p: 19.0, f: 12.0, c: 0, fiber: 0 },

  /* ---------- 奶制品 ---------- */
  { id: 'f_milk_prostokvashino', name: 'Простоквашино 牛奶 930ml', cat: '奶制品', kcal: 68, p: 3.3, f: 4.0, c: 4.7, fiber: 0, v: 2, serving: { label: '1 瓶', grams: 930 } },

  /* ---------- 蔬菜 ---------- */
  { id: 'f_carrot',      name: '胡萝卜',          cat: '蔬菜', kcal: 41, p: 0.9, f: 0.2, c: 9.6, fiber: 2.8 },

  /* ---------- 水果 ---------- */
  { id: 'f_banana',      name: '香蕉',            cat: '水果', kcal: 89, p: 1.1, f: 0.3, c: 22.8, fiber: 2.6, v: 3, serving: { label: '1 根', grams: 120 }, servings: [{ label: '2 根', grams: 240 }] },

  /* ---------- 坚果油脂 ---------- */
  { id: 'f_peanut_butter_pure', name: '花生酱（纯花生）', cat: '坚果油脂', kcal: 551, p: 26.3, f: 45.2, c: 9.9, fiber: 6.0, v: 2, serving: { label: '抹面包 1 次', grams: 23 } },
  { id: 'f_olive_oil',   name: '橄榄油',          cat: '坚果油脂', kcal: 884, p: 0, f: 100, c: 0, fiber: 0, serving: { label: '1 汤匙', grams: 14 } },

  /* ---------- 补剂 ---------- */
  { id: 'f_whey',        name: '乳清蛋白粉',      cat: '补剂', kcal: 370, p: 77.0, f: 4.1, c: 6.5, fiber: 0, v: 2, serving: { label: '1 勺', grams: 30 } }
];

export const MUSCLES = ['胸', '背', '腿', '肩', '手', '核心'];

export const SEED_EXERCISES = [
  /* 胸 */
  { id: 'e_bench_bb',   name: '杠铃卧推',     muscle: '胸', equip: '杠铃', compound: true },
  { id: 'e_bench_db',   name: '哑铃卧推',     muscle: '胸', equip: '哑铃', compound: true },
  { id: 'e_incline_db', name: '上斜哑铃卧推', muscle: '胸', equip: '哑铃', compound: true },
  { id: 'e_incline_bb', name: '上斜杠铃卧推', muscle: '胸', equip: '杠铃', compound: true },
  { id: 'e_fly_cable',  name: '绳索夹胸',     muscle: '胸', equip: '绳索', compound: false },
  { id: 'e_dip',        name: '双杠臂屈伸',   muscle: '胸', equip: '自重', compound: true },
  { id: 'e_pushup',     name: '俯卧撑',       muscle: '胸', equip: '自重', compound: true },
  { id: 'e_press_machine', name: '器械推胸',  muscle: '胸', equip: '器械', compound: true },

  /* 背 */
  { id: 'e_pullup',     name: '引体向上',     muscle: '背', equip: '自重', compound: true },
  { id: 'e_pulldown',   name: '高位下拉',     muscle: '背', equip: '器械', compound: true },
  { id: 'e_row_bb',     name: '杠铃划船',     muscle: '背', equip: '杠铃', compound: true },
  { id: 'e_row_cable',  name: '坐姿绳索划船', muscle: '背', equip: '绳索', compound: true },
  { id: 'e_row_db',     name: '单臂哑铃划船', muscle: '背', equip: '哑铃', compound: true },
  { id: 'e_pulldown_straight', name: '直臂下压', muscle: '背', equip: '绳索', compound: false },
  { id: 'e_row_tbar',   name: 'T 杠划船',     muscle: '背', equip: '杠铃', compound: true },

  /* 腿 */
  { id: 'e_squat',      name: '深蹲',         muscle: '腿', equip: '杠铃', compound: true },
  { id: 'e_squat_front', name: '前蹲',        muscle: '腿', equip: '杠铃', compound: true },
  { id: 'e_legpress',   name: '腿举',         muscle: '腿', equip: '器械', compound: true },
  { id: 'e_rdl',        name: '罗马尼亚硬拉', muscle: '腿', equip: '杠铃', compound: true },
  { id: 'e_deadlift',   name: '硬拉',         muscle: '腿', equip: '杠铃', compound: true },
  { id: 'e_legcurl',    name: '腿弯举',       muscle: '腿', equip: '器械', compound: false },
  { id: 'e_legext',     name: '腿屈伸',       muscle: '腿', equip: '器械', compound: false },
  { id: 'e_bulgarian',  name: '保加利亚分腿蹲', muscle: '腿', equip: '哑铃', compound: true },
  { id: 'e_calf',       name: '站姿提踵',     muscle: '腿', equip: '器械', compound: false },

  /* 肩 */
  { id: 'e_ohp_bb',     name: '站姿杠铃推举', muscle: '肩', equip: '杠铃', compound: true },
  { id: 'e_ohp_db',     name: '哑铃肩推',     muscle: '肩', equip: '哑铃', compound: true },
  { id: 'e_lateral',    name: '侧平举',       muscle: '肩', equip: '哑铃', compound: false },
  { id: 'e_facepull',   name: '面拉',         muscle: '肩', equip: '绳索', compound: false },
  { id: 'e_rear_fly',   name: '反向飞鸟',     muscle: '肩', equip: '哑铃', compound: false },
  { id: 'e_shrug',      name: '耸肩',         muscle: '肩', equip: '哑铃', compound: false },
  { id: 'e_arnold',     name: '阿诺德推举',   muscle: '肩', equip: '哑铃', compound: true },

  /* 手臂 */
  { id: 'e_curl_bb',    name: '杠铃弯举',     muscle: '手', equip: '杠铃', compound: false },
  { id: 'e_curl_db',    name: '哑铃弯举',     muscle: '手', equip: '哑铃', compound: false },
  { id: 'e_curl_hammer', name: '锤式弯举',    muscle: '手', equip: '哑铃', compound: false },
  { id: 'e_pushdown',   name: '绳索下压',     muscle: '手', equip: '绳索', compound: false },
  { id: 'e_cgbp',       name: '窄距卧推',     muscle: '手', equip: '杠铃', compound: true },
  { id: 'e_overhead_ext', name: '过顶臂屈伸', muscle: '手', equip: '哑铃', compound: false },
  { id: 'e_preacher',   name: '牧师凳弯举',   muscle: '手', equip: '器械', compound: false },

  /* 核心 */
  { id: 'e_crunch',     name: '卷腹',         muscle: '核心', equip: '自重', compound: false },
  { id: 'e_legraise',   name: '悬垂举腿',     muscle: '核心', equip: '自重', compound: false },
  { id: 'e_plank',      name: '平板支撑',     muscle: '核心', equip: '自重', compound: false }
];

/* 五分化模板：每个训练日的默认动作 */
export const SPLITS = {
  '胸': { key: '胸', label: '胸', sub: '推类为主', exercises: ['e_bench_bb', 'e_incline_db', 'e_bench_db', 'e_fly_cable', 'e_dip'] },
  '背': { key: '背', label: '背', sub: '拉类为主', exercises: ['e_pullup', 'e_pulldown', 'e_row_bb', 'e_row_cable', 'e_row_db'] },
  '腿': { key: '腿', label: '腿', sub: '蹲 / 髋为主', exercises: ['e_squat', 'e_legpress', 'e_rdl', 'e_legcurl', 'e_legext', 'e_calf'] },
  '肩': { key: '肩', label: '肩', sub: '推举 + 侧平举', exercises: ['e_ohp_bb', 'e_ohp_db', 'e_lateral', 'e_facepull', 'e_rear_fly'] },
  '手': { key: '手', label: '手', sub: '二头 + 三头', exercises: ['e_curl_bb', 'e_curl_db', 'e_hammer', 'e_pushdown', 'e_cgbp', 'e_overhead_ext'] }
};

export const SPLIT_ORDER = ['胸', '背', '腿', '肩', '手'];
