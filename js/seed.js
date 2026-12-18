/* 初始数据：食材库 / 动作库 / 五分化模板
   营养值均为「每 100g 可食部」，取自 USDA / 中国食物成分表的常见近似值。
   同一食材的「生 / 熟」用 pair + pairK 关联：1g 本品 = pairK g 配对品。 */

export const SEED_FOODS = [
  /* ---------- 主食 ---------- */
  { id: 'f_rice_raw',    name: '大米（生）',      cat: '主食', kcal: 346, p: 7.9, f: 0.9, c: 77.2, fiber: 0.7, pair: 'f_rice_cooked', pairK: 2.4, v: 3, serving: { label: '1 碗', grams: 130 }, servings: [{ label: '2 碗', grams: 260 }] },
  { id: 'f_rice_cooked', name: '米饭（熟）',      cat: '主食', kcal: 144, p: 3.3, f: 0.4, c: 32.2, fiber: 0.3, pair: 'f_rice_raw', pairK: 0.4167 },
  { id: 'f_noodle_raw',  name: '挂面（干）',      cat: '主食', kcal: 348, p: 10.5, f: 1.1, c: 71.5, fiber: 2.2, pair: 'f_noodle_cooked', pairK: 2.8 },
  { id: 'f_noodle_cooked', name: '面条（熟）',    cat: '主食', kcal: 124, p: 3.8, f: 0.4, c: 25.5, fiber: 0.8 },
  { id: 'f_pasta_raw',   name: '意面（干）',      cat: '主食', kcal: 371, p: 13.0, f: 1.5, c: 75.0, fiber: 3.2, pair: 'f_pasta_cooked', pairK: 2.35 },
  { id: 'f_pasta_cooked', name: '意面（熟）',     cat: '主食', kcal: 158, p: 5.8, f: 0.9, c: 30.9, fiber: 1.8 },
  { id: 'f_bread_wheat', name: '全麦面包',        cat: '主食', kcal: 247, p: 13.0, f: 3.4, c: 41.0, fiber: 7.0, serving: { label: '1 片', grams: 35 } },
  { id: 'f_bread_white', name: '白面包',          cat: '主食', kcal: 265, p: 9.0, f: 3.2, c: 49.0, fiber: 2.7, v: 3, serving: { label: '1 片', grams: 30 }, servings: [{ label: '2 片', grams: 60 }, { label: '3 片', grams: 90 }, { label: '4 片', grams: 120 }, { label: '5 片', grams: 150 }] },
  { id: 'f_oats',        name: '燕麦片（干）',    cat: '主食', kcal: 389, p: 16.9, f: 6.9, c: 66.3, fiber: 10.6, serving: { label: '1 份', grams: 60 } },
  { id: 'f_hercules',    name: 'Геркулес 燕麦片', cat: '主食', kcal: 352, p: 12.3, f: 6.2, c: 61.8, fiber: 8.0, v: 2, serving: { label: '1 份', grams: 60 } },
  { id: 'f_grechka',     name: '荞麦（干）',      cat: '主食', kcal: 343, p: 12.6, f: 3.3, c: 62.1, fiber: 10.0, v: 2 },
  { id: 'f_grechka_cooked', name: '荞麦（熟）',   cat: '主食', kcal: 110, p: 4.0, f: 1.0, c: 20.0, fiber: 2.5, v: 2 },
  { id: 'f_potato_raw',  name: '土豆（生）',      cat: '主食', kcal: 77, p: 2.0, f: 0.1, c: 17.5, fiber: 2.2, pair: 'f_potato_cooked', pairK: 0.885 },
  { id: 'f_potato_cooked', name: '土豆（熟）',    cat: '主食', kcal: 87, p: 2.3, f: 0.1, c: 20.0, fiber: 1.8 },
  { id: 'f_sweetpotato', name: '红薯（生）',      cat: '主食', kcal: 86, p: 1.6, f: 0.1, c: 20.1, fiber: 3.0 },
  { id: 'f_corn',        name: '甜玉米粒（熟）',  cat: '主食', kcal: 96, p: 3.4, f: 1.5, c: 21.0, fiber: 2.4 },
  { id: 'f_mantou',      name: '馒头',            cat: '主食', kcal: 223, p: 7.0, f: 1.1, c: 47.0, fiber: 1.3 },
  { id: 'f_quinoa',      name: '藜麦（干）',      cat: '主食', kcal: 368, p: 14.1, f: 6.1, c: 64.2, fiber: 7.0 },
  { id: 'f_congee',      name: '白粥',            cat: '主食', kcal: 46, p: 1.1, f: 0.3, c: 9.9, fiber: 0.3 },
  { id: 'f_riceflour',   name: '米粉（干）',      cat: '主食', kcal: 350, p: 7.5, f: 0.5, c: 79.0, fiber: 1.0 },

  /* ---------- 肉蛋 ---------- */
  { id: 'f_chicken_breast', name: '鸡胸肉（生）', cat: '肉蛋', kcal: 120, p: 22.5, f: 2.6, c: 0, fiber: 0, pair: 'f_chicken_cooked', pairK: 0.75 },
  { id: 'f_chicken_cooked', name: '鸡胸肉（熟）', cat: '肉蛋', kcal: 160, p: 30.0, f: 3.5, c: 0, fiber: 0 },
  { id: 'f_chicken_thigh', name: '鸡腿肉（去皮生）', cat: '肉蛋', kcal: 119, p: 19.5, f: 4.3, c: 0, fiber: 0 },
  { id: 'f_egg',         name: '鸡蛋（水煮）',    cat: '肉蛋', kcal: 155, p: 12.6, f: 10.6, c: 1.1, fiber: 0, v: 2, serving: { label: '1 个', grams: 70 } },
  { id: 'f_egg_white',   name: '鸡蛋白',          cat: '肉蛋', kcal: 52, p: 10.9, f: 0.2, c: 0.7, fiber: 0, v: 2, serving: { label: '1 个', grams: 40 } },
  { id: 'f_egg_yolk',    name: '鸡蛋黄',          cat: '肉蛋', kcal: 322, p: 15.9, f: 26.5, c: 3.6, fiber: 0 },
  { id: 'f_beef_loin',   name: '牛里脊（生）',    cat: '肉蛋', kcal: 133, p: 21.0, f: 5.0, c: 0, fiber: 0 },
  { id: 'f_beef_brisket', name: '牛腩（生）',     cat: '肉蛋', kcal: 250, p: 17.0, f: 20.0, c: 0, fiber: 0 },
  { id: 'f_pork_loin',   name: '猪里脊（生）',    cat: '肉蛋', kcal: 143, p: 20.2, f: 6.2, c: 0, fiber: 0 },
  { id: 'f_pork_belly',  name: '猪五花（生）',    cat: '肉蛋', kcal: 395, p: 14.0, f: 37.0, c: 0, fiber: 0 },
  { id: 'f_lamb',        name: '羊腿肉（生）',    cat: '肉蛋', kcal: 206, p: 17.0, f: 15.0, c: 0, fiber: 0 },
  { id: 'f_turkey',      name: '火鸡胸（生）',    cat: '肉蛋', kcal: 111, p: 23.0, f: 1.5, c: 0, fiber: 0 },
  { id: 'f_wing',        name: '鸡翅（生）',      cat: '肉蛋', kcal: 202, p: 18.0, f: 14.0, c: 0, fiber: 0 },
  { id: 'f_bacon',       name: '培根',            cat: '肉蛋', kcal: 541, p: 37.0, f: 42.0, c: 1.4, fiber: 0 },
  { id: 'f_ham',         name: '火腿（熟）',      cat: '肉蛋', kcal: 145, p: 21.0, f: 6.0, c: 1.5, fiber: 0 },
  { id: 'f_sausage',     name: '香肠',            cat: '肉蛋', kcal: 301, p: 12.0, f: 27.0, c: 2.0, fiber: 0 },

  /* ---------- 水产 ---------- */
  { id: 'f_salmon',      name: '三文鱼（生）',    cat: '水产', kcal: 208, p: 20.4, f: 13.4, c: 0, fiber: 0 },
  { id: 'f_tuna_can',    name: '金枪鱼罐头（水浸）', cat: '水产', kcal: 116, p: 25.5, f: 0.8, c: 0, fiber: 0, serving: { label: '1 罐', grams: 120 } },
  { id: 'f_tilapia',     name: '罗非鱼（生）',    cat: '水产', kcal: 96, p: 20.0, f: 1.7, c: 0, fiber: 0 },
  { id: 'f_shrimp',      name: '虾（生）',        cat: '水产', kcal: 99, p: 20.3, f: 1.4, c: 0.2, fiber: 0 },
  { id: 'f_cod',         name: '鳕鱼（生）',      cat: '水产', kcal: 82, p: 17.8, f: 0.7, c: 0, fiber: 0 },
  { id: 'f_squid',       name: '鱿鱼（生）',      cat: '水产', kcal: 92, p: 15.6, f: 1.4, c: 3.1, fiber: 0 },
  { id: 'f_fish_stick',  name: '裹粉鱼排（冷冻）', cat: '水产', kcal: 152, p: 12.0, f: 6.0, c: 12.0, fiber: 0.5, v: 2 },

  /* ---------- 奶制品 ---------- */
  { id: 'f_milk_whole',  name: '全脂牛奶',        cat: '奶制品', kcal: 61, p: 3.2, f: 3.3, c: 4.8, fiber: 0, serving: { label: '1 杯', grams: 250 } },
  { id: 'f_milk_skim',   name: '脱脂牛奶',        cat: '奶制品', kcal: 34, p: 3.4, f: 0.1, c: 5.0, fiber: 0, serving: { label: '1 杯', grams: 250 } },
  { id: 'f_milk_prostokvashino', name: 'Простоквашино 牛奶 930ml', cat: '奶制品', kcal: 68, p: 3.3, f: 4.0, c: 4.7, fiber: 0, v: 2, serving: { label: '1 瓶', grams: 930 } },
  { id: 'f_yogurt_greek', name: '希腊酸奶（0 脂）', cat: '奶制品', kcal: 59, p: 10.0, f: 0.4, c: 3.6, fiber: 0, serving: { label: '1 杯', grams: 170 } },
  { id: 'f_yogurt',      name: '原味酸奶（全脂）', cat: '奶制品', kcal: 61, p: 3.5, f: 3.3, c: 4.7, fiber: 0 },
  { id: 'f_cheddar',     name: '切达奶酪',        cat: '奶制品', kcal: 403, p: 25.0, f: 33.0, c: 1.3, fiber: 0 },
  { id: 'f_cream_cheese', name: '奶油奶酪',       cat: '奶制品', kcal: 342, p: 6.0, f: 34.0, c: 4.0, fiber: 0 },
  { id: 'f_butter',      name: '黄油',            cat: '奶制品', kcal: 717, p: 0.9, f: 81.0, c: 0.1, fiber: 0 },
  { id: 'f_tvorog',      name: 'Творог 奶渣（5%）', cat: '奶制品', kcal: 121, p: 17.0, f: 5.0, c: 3.0, fiber: 0, v: 2, serving: { label: '1 盒', grams: 200 } },

  /* ---------- 豆制品 ---------- */
  { id: 'f_tofu_firm',   name: '北豆腐',          cat: '豆制品', kcal: 116, p: 12.2, f: 6.5, c: 1.9, fiber: 0.5 },
  { id: 'f_tofu_silk',   name: '内酯豆腐',        cat: '豆制品', kcal: 50, p: 5.0, f: 3.0, c: 2.0, fiber: 0.4 },
  { id: 'f_soybean',     name: '黄豆（干）',      cat: '豆制品', kcal: 390, p: 35.0, f: 16.0, c: 34.0, fiber: 15.5 },
  { id: 'f_blackbean',   name: '黑豆（干）',      cat: '豆制品', kcal: 341, p: 36.0, f: 1.6, c: 33.0, fiber: 10.2 },
  { id: 'f_soymilk',     name: '无糖豆浆',        cat: '豆制品', kcal: 33, p: 3.0, f: 1.8, c: 1.2, fiber: 0.6 },
  { id: 'f_chickpea',    name: '鹰嘴豆（熟）',    cat: '豆制品', kcal: 164, p: 8.9, f: 2.6, c: 27.4, fiber: 7.6 },
  { id: 'f_lentil',      name: '扁豆（熟）',      cat: '豆制品', kcal: 116, p: 9.0, f: 0.4, c: 20.1, fiber: 7.9 },

  /* ---------- 蔬菜 ---------- */
  { id: 'f_broccoli',    name: '西兰花',          cat: '蔬菜', kcal: 34, p: 2.8, f: 0.4, c: 6.6, fiber: 2.6 },
  { id: 'f_spinach',     name: '菠菜',            cat: '蔬菜', kcal: 23, p: 2.9, f: 0.4, c: 3.6, fiber: 2.2 },
  { id: 'f_lettuce',     name: '生菜',            cat: '蔬菜', kcal: 15, p: 1.4, f: 0.2, c: 2.9, fiber: 1.3 },
  { id: 'f_tomato',      name: '番茄',            cat: '蔬菜', kcal: 18, p: 0.9, f: 0.2, c: 3.9, fiber: 1.2, serving: { label: '1 个', grams: 150 } },
  { id: 'f_cucumber',    name: '黄瓜',            cat: '蔬菜', kcal: 15, p: 0.7, f: 0.1, c: 3.6, fiber: 0.5 },
  { id: 'f_onion',       name: '洋葱',            cat: '蔬菜', kcal: 40, p: 1.1, f: 0.1, c: 9.3, fiber: 1.7 },
  { id: 'f_carrot',      name: '胡萝卜',          cat: '蔬菜', kcal: 41, p: 0.9, f: 0.2, c: 9.6, fiber: 2.8 },
  { id: 'f_pepper',      name: '青椒',            cat: '蔬菜', kcal: 20, p: 0.9, f: 0.2, c: 4.6, fiber: 1.7 },
  { id: 'f_mushroom',    name: '蘑菇（白）',      cat: '蔬菜', kcal: 22, p: 3.1, f: 0.3, c: 3.3, fiber: 1.0 },
  { id: 'f_cabbage',     name: '白菜',            cat: '蔬菜', kcal: 13, p: 1.5, f: 0.2, c: 2.2, fiber: 1.2 },
  { id: 'f_asparagus',   name: '芦笋',            cat: '蔬菜', kcal: 20, p: 2.2, f: 0.1, c: 3.9, fiber: 2.1 },
  { id: 'f_zucchini',    name: '西葫芦',          cat: '蔬菜', kcal: 17, p: 1.2, f: 0.3, c: 3.1, fiber: 1.0 },
  { id: 'f_cauliflower', name: '花菜',            cat: '蔬菜', kcal: 25, p: 1.9, f: 0.3, c: 5.0, fiber: 2.0 },
  { id: 'f_celery',      name: '芹菜',            cat: '蔬菜', kcal: 16, p: 0.7, f: 0.2, c: 3.0, fiber: 1.6 },
  { id: 'f_bean',        name: '豆角',            cat: '蔬菜', kcal: 31, p: 1.8, f: 0.1, c: 7.0, fiber: 3.4 },
  { id: 'f_eggplant',    name: '茄子',            cat: '蔬菜', kcal: 25, p: 1.0, f: 0.2, c: 5.9, fiber: 3.0 },

  /* ---------- 水果 ---------- */
  { id: 'f_banana',      name: '香蕉',            cat: '水果', kcal: 89, p: 1.1, f: 0.3, c: 22.8, fiber: 2.6, v: 3, serving: { label: '1 根', grams: 120 }, servings: [{ label: '2 根', grams: 240 }] },
  { id: 'f_apple',       name: '苹果',            cat: '水果', kcal: 52, p: 0.3, f: 0.2, c: 13.8, fiber: 2.4, serving: { label: '1 个', grams: 180 } },
  { id: 'f_orange',      name: '橙子',            cat: '水果', kcal: 47, p: 0.9, f: 0.1, c: 11.8, fiber: 2.4 },
  { id: 'f_blueberry',   name: '蓝莓',            cat: '水果', kcal: 57, p: 0.7, f: 0.3, c: 14.5, fiber: 2.4 },
  { id: 'f_strawberry',  name: '草莓',            cat: '水果', kcal: 32, p: 0.7, f: 0.3, c: 7.7, fiber: 2.0 },
  { id: 'f_grape',       name: '葡萄',            cat: '水果', kcal: 69, p: 0.7, f: 0.2, c: 18.1, fiber: 0.9 },
  { id: 'f_kiwi',        name: '猕猴桃',          cat: '水果', kcal: 61, p: 1.1, f: 0.5, c: 14.7, fiber: 3.0 },
  { id: 'f_watermelon',  name: '西瓜',            cat: '水果', kcal: 30, p: 0.6, f: 0.2, c: 7.6, fiber: 0.4 },
  { id: 'f_pear',        name: '梨',              cat: '水果', kcal: 57, p: 0.4, f: 0.1, c: 15.2, fiber: 3.1 },
  { id: 'f_avocado',     name: '牛油果',          cat: '水果', kcal: 160, p: 2.0, f: 14.7, c: 8.5, fiber: 6.7, serving: { label: '1 个', grams: 150 } },

  /* ---------- 坚果油脂 ---------- */
  { id: 'f_peanut',      name: '花生（生）',      cat: '坚果油脂', kcal: 567, p: 25.8, f: 49.2, c: 16.1, fiber: 8.5 },
  { id: 'f_almond',      name: '杏仁',            cat: '坚果油脂', kcal: 579, p: 21.2, f: 49.9, c: 21.6, fiber: 12.5 },
  { id: 'f_walnut',      name: '核桃',            cat: '坚果油脂', kcal: 654, p: 15.2, f: 65.2, c: 13.7, fiber: 6.7 },
  { id: 'f_cashew',      name: '腰果',            cat: '坚果油脂', kcal: 553, p: 18.2, f: 43.8, c: 30.2, fiber: 3.3 },
  { id: 'f_peanut_butter', name: '花生酱',        cat: '坚果油脂', kcal: 588, p: 25.0, f: 50.0, c: 20.0, fiber: 6.0 },
  { id: 'f_peanut_butter_pure', name: '花生酱（纯花生）', cat: '坚果油脂', kcal: 551, p: 26.3, f: 45.2, c: 9.9, fiber: 6.0, v: 2, serving: { label: '抹面包 1 次', grams: 23 } },
  { id: 'f_olive_oil',   name: '橄榄油',          cat: '坚果油脂', kcal: 884, p: 0, f: 100, c: 0, fiber: 0, serving: { label: '1 汤匙', grams: 14 } },
  { id: 'f_canola_oil',  name: '菜籽油',          cat: '坚果油脂', kcal: 884, p: 0, f: 100, c: 0, fiber: 0, serving: { label: '1 汤匙', grams: 14 } },
  { id: 'f_coconut_oil', name: '椰子油',          cat: '坚果油脂', kcal: 862, p: 0, f: 100, c: 0, fiber: 0 },
  { id: 'f_sesame',      name: '芝麻',            cat: '坚果油脂', kcal: 573, p: 17.7, f: 49.7, c: 23.4, fiber: 11.8 },
  { id: 'f_flaxseed',    name: '亚麻籽',          cat: '坚果油脂', kcal: 534, p: 18.3, f: 42.2, c: 28.9, fiber: 27.3 },

  /* ---------- 补剂 ---------- */
  { id: 'f_whey',        name: '乳清蛋白粉',      cat: '补剂', kcal: 370, p: 77.0, f: 4.1, c: 6.5, fiber: 0, v: 2, serving: { label: '1 勺', grams: 30 } },
  { id: 'f_protein_bar', name: '蛋白棒',          cat: '补剂', kcal: 346, p: 40.0, f: 12.0, c: 30.0, fiber: 5.0, v: 2, serving: { label: '1 根', grams: 50 } },
  { id: 'f_mass_gainer', name: '增肌粉',          cat: '补剂', kcal: 380, p: 20.0, f: 4.0, c: 68.0, fiber: 2.0, serving: { label: '1 勺', grams: 100 } },
  { id: 'f_creatine',    name: '肌酸（一水）',    cat: '补剂', kcal: 0, p: 0, f: 0, c: 0, fiber: 0, serving: { label: '1 勺', grams: 5 } },

  /* ---------- 饮品 ---------- */
  { id: 'f_coffee',      name: '黑咖啡',          cat: '饮品', kcal: 2, p: 0.1, f: 0, c: 0, fiber: 0 },
  { id: 'f_cola',        name: '可乐',            cat: '饮品', kcal: 42, p: 0, f: 0, c: 10.6, fiber: 0, serving: { label: '1 罐', grams: 330 } },
  { id: 'f_cola_zero',   name: '无糖可乐',        cat: '饮品', kcal: 0.3, p: 0, f: 0, c: 0, fiber: 0, serving: { label: '1 罐', grams: 330 } },
  { id: 'f_juice',       name: '橙汁',            cat: '饮品', kcal: 45, p: 0.7, f: 0.2, c: 10.4, fiber: 0.2 },
  { id: 'f_beer',        name: '啤酒',            cat: '饮品', kcal: 43, p: 0.5, f: 0, c: 3.6, fiber: 0, serving: { label: '1 罐', grams: 330 } },
  { id: 'f_sports_drink', name: '运动饮料',       cat: '饮品', kcal: 26, p: 0, f: 0, c: 6.5, fiber: 0 },

  /* ---------- 零食 / 外卖 ---------- */
  { id: 'f_chips',       name: '薯片',            cat: '零食外卖', kcal: 536, p: 7.0, f: 34.0, c: 53.0, fiber: 4.4 },
  { id: 'f_chocolate',   name: '牛奶巧克力',      cat: '零食外卖', kcal: 535, p: 7.6, f: 29.7, c: 59.4, fiber: 3.4 },
  { id: 'f_cookie',      name: '饼干',            cat: '零食外卖', kcal: 480, p: 6.0, f: 22.0, c: 64.0, fiber: 2.0 },
  { id: 'f_icecream',    name: '冰淇淋',          cat: '零食外卖', kcal: 207, p: 3.5, f: 11.0, c: 24.0, fiber: 0.7 },
  { id: 'f_fried_rice',  name: '蛋炒饭',          cat: '零食外卖', kcal: 163, p: 5.0, f: 6.5, c: 21.0, fiber: 0.8, serving: { label: '1 份', grams: 400 } },
  { id: 'f_ramen',       name: '拉面（含汤）',    cat: '零食外卖', kcal: 110, p: 5.5, f: 3.5, c: 14.0, fiber: 1.2, serving: { label: '1 碗', grams: 500 } },
  { id: 'f_burger',      name: '牛肉汉堡',        cat: '零食外卖', kcal: 254, p: 13.0, f: 12.0, c: 24.0, fiber: 1.6, serving: { label: '1 个', grams: 200 } },
  { id: 'f_pizza',       name: '披萨（芝士）',    cat: '零食外卖', kcal: 266, p: 11.0, f: 10.0, c: 33.0, fiber: 2.3, serving: { label: '1 片', grams: 100 } },
  { id: 'f_fried_chicken', name: '炸鸡',          cat: '零食外卖', kcal: 290, p: 18.0, f: 19.0, c: 13.0, fiber: 0.5, serving: { label: '1 份', grams: 150 } },
  { id: 'f_rice_bowl',   name: '鸡肉盖饭',        cat: '零食外卖', kcal: 150, p: 7.0, f: 5.0, c: 19.0, fiber: 0.7, serving: { label: '1 份', grams: 450 } },
  { id: 'f_sandwich',    name: '火腿芝士三明治',  cat: '零食外卖', kcal: 230, p: 11.0, f: 8.0, c: 28.0, fiber: 2.0, serving: { label: '1 个', grams: 180 } },
  { id: 'f_sushi',       name: '寿司',            cat: '零食外卖', kcal: 150, p: 5.0, f: 2.0, c: 28.0, fiber: 0.6, serving: { label: '6 个', grams: 180 } }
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
