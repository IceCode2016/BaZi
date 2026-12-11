/** Element keys, in generating (相生) order: Wood → Fire → Earth → Metal → Water → Wood. */
export const ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'] as const;
export type Element = (typeof ELEMENTS)[number];

/** Heavenly Stems 天干, index 0..9. */
export const STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'] as const;
/** Earthly Branches 地支, index 0..11. */
export const BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'] as const;

export const STEM_ELEMENT: Element[] = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
export const BRANCH_ELEMENT: Element[] = [
  'water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water',
];

/** True for yang stems/branches (even index). */
export const isYang = (index: number) => index % 2 === 0;

/** Hidden stems 藏干 per branch: [main qi, middle qi, residual qi], as stem indices. */
export const HIDDEN_STEMS: number[][] = [
  [9], // 子 癸
  [5, 9, 7], // 丑 己癸辛
  [0, 2, 4], // 寅 甲丙戊
  [1], // 卯 乙
  [4, 1, 9], // 辰 戊乙癸
  [2, 4, 6], // 巳 丙戊庚
  [3, 5], // 午 丁己
  [5, 3, 1], // 未 己丁乙
  [6, 8, 4], // 申 庚壬戊
  [7], // 酉 辛
  [4, 7, 3], // 戌 戊辛丁
  [8, 0], // 亥 壬甲
];

/** Zodiac animal keys, by branch index. */
export const ANIMALS = ['rat', 'ox', 'tiger', 'rabbit', 'dragon', 'snake', 'horse', 'goat', 'monkey', 'rooster', 'dog', 'pig'] as const;

/** NaYin 纳音, one per pair of the sixty JiaZi, as i18n keys. */
export const NAYIN = [
  'seaGold', 'furnaceFire', 'forestWood', 'roadsideEarth', 'swordMetal', // 海中金 炉中火 大林木 路旁土 剑锋金
  'mountaintopFire', 'ravineWater', 'cityWallEarth', 'whiteWaxMetal', 'willowWood', // 山头火 涧下水 城头土 白蜡金 杨柳木
  'springWater', 'roofEarth', 'thunderFire', 'pineWood', 'riverWater', // 泉中水 屋上土 霹雳火 松柏木 长流水
  'sandMetal', 'mountainFootFire', 'plainWood', 'wallEarth', 'goldFoilMetal', // 沙中金 山下火 平地木 壁上土 金箔金
  'lampFire', 'heavenRiverWater', 'stationEarth', 'hairpinMetal', 'mulberryWood', // 覆灯火 天河水 大驿土 钗钏金 桑柘木
  'creekWater', 'sandEarth', 'heavenFire', 'pomegranateWood', 'oceanWater', // 大溪水 沙中土 天上火 石榴木 大海水
] as const;
export type NaYin = (typeof NAYIN)[number];

/** Pinyin for stems and branches, shown under the characters in non-Chinese languages. */
export const STEM_PINYIN = ['Jiǎ', 'Yǐ', 'Bǐng', 'Dīng', 'Wù', 'Jǐ', 'Gēng', 'Xīn', 'Rén', 'Guǐ'];
export const BRANCH_PINYIN = ['Zǐ', 'Chǒu', 'Yín', 'Mǎo', 'Chén', 'Sì', 'Wǔ', 'Wèi', 'Shēn', 'Yǒu', 'Xū', 'Hài'];
