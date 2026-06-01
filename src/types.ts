/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum GameState {
  MENU = "MENU",
  PLAYING = "PLAYING",
  GAME_OVER = "GAME_OVER",
  LORE = "LORE"
}

export interface Realm {
  id: number;
  nameEn: string;
  nameAr: string;
  weaponEn: string;
  weaponAr: string;
  scoreRequired: number;
  bgColor1: string;
  bgColor2: string;
  groundColor: string;
  enemyType: "frost_giant" | "thanos_soldier" | "hela_warrior";
  descriptionEn: string;
  descriptionAr: string;
}

export const REALMS: Realm[] = [
  {
    id: 1,
    nameEn: "ASGARD",
    nameAr: "أزغارد",
    weaponEn: "Mjolnir",
    weaponAr: "ميولنير",
    scoreRequired: 0,
    bgColor1: "#1a0b36",
    bgColor2: "#0c051c",
    groundColor: "#e5b80b", // Gold
    enemyType: "frost_giant",
    descriptionEn: "Defend the Golden Realm of Asgard against the Frost Giants of Jotunheim!",
    descriptionAr: "دافع عن مملكة أزغارد الذهبية ضد عمالقة الجليد القادمين من يوتنهايم!"
  },
  {
    id: 2,
    nameEn: "SAKAAR",
    nameAr: "ساكار",
    weaponEn: "Stormbreaker",
    weaponAr: "ستورمبريكر",
    scoreRequired: 200,
    bgColor1: "#0b361a",
    bgColor2: "#051c0d",
    groundColor: "#0cf582", // Tech neon green
    enemyType: "thanos_soldier",
    descriptionEn: "Battle in the Grandmaster's Arena on the trash world of Sakaar. Master the Stormbreaker!",
    descriptionAr: "قاتل في ساحة الغراندماستر على كوكب النفايات ساكار. أتقن قوة فأس ستورمبريكر!"
  },
  {
    id: 3,
    nameEn: "WAKANDA",
    nameAr: "واكاندا",
    weaponEn: "God Mode Unleashed",
    weaponAr: "إطلاق نمط الإله",
    scoreRequired: 500,
    bgColor1: "#3c0b5e",
    bgColor2: "#19032b",
    groundColor: "#a855f7", // Vibrant Wakandan purple
    enemyType: "hela_warrior",
    descriptionEn: "Unleash your ultimate Thunder God power on Wakanda to crush the invading Outriders!",
    descriptionAr: "أطلق طاقة إله الرعد القصوى في واكاندا لسحق غزاة الأوترايدرز!"
  }
];

export interface LeaderboardEntry {
  name: string;
  score: number;
  realmReached: string;
  date: string;
}

// Monetization & Customization configurations
export interface GameSkin {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  costCoins: number;
  costRealMoney: number; // in USD
  colorTint: number; // tint used in Phaser
  isPremiumOnly: boolean;
  unlockedByDefault: boolean;
}

export const GAME_SKINS: GameSkin[] = [
  {
    id: "classic",
    nameEn: "Classic Avenger",
    nameAr: "المنتقم الكلاسيكي",
    descriptionEn: "The legendary Norse God of Thunder in his radiant winged silver helmet and crimson cape.",
    descriptionAr: "إله الرعد النورسي الأسطوري بخوذته الفضية ذات الأجنحة الشهيرة وعباءته القرمزية.",
    costCoins: 0,
    costRealMoney: 0,
    colorTint: 0xffffff,
    isPremiumOnly: false,
    unlockedByDefault: true,
  },
  {
    id: "gladiator",
    nameEn: "Sakaar Gladiator",
    nameAr: "المُصارع الكوني",
    descriptionEn: "Inspired by Thor: Ragnarok. Sleek war-paint, short hair, and twin blazing blue energy broadswords.",
    descriptionAr: "مستوحى من فيلم راغناروك؛ مع وشوم الحرب، شعر قصير، وسيوف مزدوجة ملتهبة بالبرق.",
    costCoins: 800,
    costRealMoney: 1.99,
    colorTint: 0xa5f3fc, // bright light-blue
    isPremiumOnly: false,
    unlockedByDefault: false,
  },
  {
    id: "rune_king",
    nameEn: "Rune King Thor",
    nameAr: "ملك الرموز القديمة",
    descriptionEn: "Omnipotent Cosmic King. Surrounded by glowing gold stars and divine Nordic thunder runes.",
    descriptionAr: "ملك الأزمنة الكونى بقدرات خارقة، محاط بنجوم ذهبية متلألئة ورموز الرعد المقدسة.",
    costCoins: 2000,
    costRealMoney: 3.99,
    colorTint: 0xfef08a, // glowing gold
    isPremiumOnly: true,
    unlockedByDefault: false,
  }
];

export interface WeaponUpgrade {
  id: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  maxLevel: number;
  baseCost: number;
  costMultiplier: number;
}

export const WEAPON_UPGRADES: WeaponUpgrade[] = [
  {
    id: "lightning_speed",
    nameEn: "Thunder Bolt Speed",
    nameAr: "سرعة صاعقة البرق",
    descriptionEn: "Reduces the attack cooldown rate of thrown divine lightning spears.",
    descriptionAr: "يقلل من وقت الانتظار الفاصل لإلقاء رماح البرق المدمرة.",
    maxLevel: 5,
    baseCost: 250,
    costMultiplier: 1.5,
  },
  {
    id: "force_shield",
    nameEn: "Odin-Force Shield",
    nameAr: "درع قوة أودين الخارق",
    descriptionEn: "Increases the duration of the invincible Bifrost energy protective shield.",
    descriptionAr: "يزيد من مدة بقاء درع البيفروست الطاقي الحامي من كل الضربات.",
    maxLevel: 5,
    baseCost: 300,
    costMultiplier: 1.6,
  }
];

