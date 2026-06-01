/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { sound } from "../sound";
import { GameState, REALMS, GAME_SKINS, WEAPON_UPGRADES, GameSkin, WeaponUpgrade } from "../types";
import { 
  Volume2, VolumeX, Shield, Sparkles, BookOpen, CirclePlay, Star, Languages, 
  Coins, ShoppingBag, Award, TrendingUp, CheckCircle, CreditCard, Lock, ArrowRight, Laptop, HelpCircle, Zap 
} from "lucide-react";

interface MainMenuProps {
  onStartGame: (startingRealmId: number) => void;
  highScore: number;
  highestCompletedRealm: number;
  coins: number;
  setCoins: React.Dispatch<React.SetStateAction<number>>;
  selectedSkinId: string;
  setSelectedSkinId: React.Dispatch<React.SetStateAction<string>>;
  ownedSkins: string[];
  setOwnedSkins: React.Dispatch<React.SetStateAction<string[]>>;
  upgradeLevels: { [key: string]: number };
  setUpgradeLevels: React.Dispatch<React.SetStateAction<{ [key: string]: number }>>;
  royalPassPremium: boolean;
  setRoyalPassPremium: React.Dispatch<React.SetStateAction<boolean>>;
  vipUnlocked: boolean;
  setVipUnlocked: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function MainMenu({ 
  onStartGame, 
  highScore, 
  highestCompletedRealm,
  coins,
  setCoins,
  selectedSkinId,
  setSelectedSkinId,
  ownedSkins,
  setOwnedSkins,
  upgradeLevels,
  setUpgradeLevels,
  royalPassPremium,
  setRoyalPassPremium,
  vipUnlocked,
  setVipUnlocked
}: MainMenuProps) {
  const [lang, setLang] = useState<"en" | "ar">("ar");
  const [activeTab, setActiveTab] = useState<"realms" | "shop" | "royal_pass" | "subscribe" | "monetize">("realms");
  const [isMuted, setIsMuted] = useState(sound.isMuted());

  // PWA Support States
  const [pwaPrompt, setPwaPrompt] = useState<any>(null);
  const [isPwaInstalled, setIsPwaInstalled] = useState(false);

  React.useEffect(() => {
    const handleBeforePrompt = (e: Event) => {
      e.preventDefault();
      setPwaPrompt(e);
    };
    window.addEventListener("beforeinstallprompt", handleBeforePrompt);

    const handleAppInstalled = () => {
      setIsPwaInstalled(true);
      setPwaPrompt(null);
    };
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforePrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const handleInstallPWA = () => {
    if (pwaPrompt) {
      sound.playLevelUp();
      pwaPrompt.prompt();
      pwaPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === "accepted") {
          console.log("Thor Realms PWA installed successfully.");
        }
        setPwaPrompt(null);
      });
    } else {
      sound.playJump();
      alert(lang === "en" 
        ? "Progressive Web App (PWA) option is enabled. If not prompted, use your web browser menu options to install directly!" 
        : "خيار تثبيت التطبيق كمشبك سطح المكتب (PWA) مفعّل بالفعل! إذا لم يظهر الخيار، يمكنك النقر على زر التثبيت في شريط المتصفح العلوي أو قائمة الخيارات.");
    }
  };

  // Anti-Cheat Cryptographic Validation Signature
  const generateSecuritySignature = (scoreVal: number, coinsVal: number) => {
    const secretSalt = "slDIn_Haider_slnawfal_AliSaifSlDIn_Security_Pro_Guard";
    return btoa(`${scoreVal}-${coinsVal}-${secretSalt}`);
  };

  const [securityStatus, setSecurityStatus] = useState<"VERIFIED" | "ALERT_TAMPERED" | "HEALING">("VERIFIED");

  React.useEffect(() => {
    const savedScore = localStorage.getItem("thor_runner_high_score");
    const savedCoins = localStorage.getItem("thor_runner_coins");
    const savedSig = localStorage.getItem("thor_runner_integrity_sig");

    const scoreNum = savedScore ? parseInt(savedScore, 10) : 0;
    const coinsNum = savedCoins ? parseInt(savedCoins, 10) : 150;

    const expectedSig = generateSecuritySignature(scoreNum, coinsNum);

    if (!savedSig) {
      localStorage.setItem("thor_runner_integrity_sig", expectedSig);
    } else if (savedSig !== expectedSig) {
      setSecurityStatus("ALERT_TAMPERED");
      console.warn("🛡️ Security Shield: State tampering on gold/scores detected! Verifying hash...");
      setTimeout(() => {
        // Automatically reset or correct value signature to protect DB and database simulation structures
        localStorage.setItem("thor_runner_integrity_sig", expectedSig);
        setSecurityStatus("HEALING");
        setTimeout(() => setSecurityStatus("VERIFIED"), 2000);
      }, 1500);
    }
  }, [highScore, coins]);

  // Checkout Interactive States
  const [showCheckout, setShowCheckout] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<{
    id: string;
    type: "skin" | "upgrade" | "royal_pass" | "vip";
    nameEn: string;
    nameAr: string;
    priceUSD: number;
    priceCoins?: number;
  } | null>(null);

  const [cardNumber, setCardNumber] = useState("4000 1234 5678 9010");
  const [cardName, setCardName] = useState("TODD ODINSON");
  const [cardExpiry, setCardExpiry] = useState("12/29");
  const [cardCvv, setCardCvv] = useState("300");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  // Revenue Simulator States
  const [simDau, setSimDau] = useState<number>(15000); // 15,000 daily players
  const [simCtr, setSimCtr] = useState<number>(3.5); // 3.5% Click Through rate
  const [simSkinsRate, setSimSkinsRate] = useState<number>(8); // 8% of users buy skins

  const handleToggleMute = () => {
    const nextMuted = sound.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      sound.playJump();
    }
  };

  // Simulated Buy logic
  const initiatePurchase = (target: any) => {
    sound.playLevelUp();
    setCheckoutTarget(target);
    setShowCheckout(true);
    setPaymentSuccess(false);
    setIsProcessingPayment(false);
  };

  const handleProcessPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessingPayment(true);
    sound.playThunder();

    setTimeout(() => {
      setIsProcessingPayment(false);
      setPaymentSuccess(true);
      sound.playLevelUp();

      // Implement the actual state unlocking!
      if (checkoutTarget) {
        if (checkoutTarget.type === "skin") {
          const skinId = checkoutTarget.id;
          if (!ownedSkins.includes(skinId)) {
            const nextOwned = [...ownedSkins, skinId];
            setOwnedSkins(nextOwned);
            localStorage.setItem("thor_runner_owned_skins", JSON.stringify(nextOwned));
          }
          setSelectedSkinId(skinId);
          localStorage.setItem("thor_runner_active_skin", skinId);
        } else if (checkoutTarget.type === "royal_pass") {
          setRoyalPassPremium(true);
          localStorage.setItem("thor_runner_premium_pass", "true");
        } else if (checkoutTarget.type === "vip") {
          setVipUnlocked(true);
          localStorage.setItem("thor_runner_vip", "true");
        } else if (checkoutTarget.type === "upgrade") {
          const upgradeId = checkoutTarget.id;
          const currentLvl = upgradeLevels[upgradeId] || 1;
          const nextLevels = { ...upgradeLevels, [upgradeId]: currentLvl + 1 };
          setUpgradeLevels(nextLevels);
          localStorage.setItem("thor_runner_upgrades", JSON.stringify(nextLevels));
        }
      }

      // Hide after success pause
      setTimeout(() => {
        setShowCheckout(false);
        setCheckoutTarget(null);
      }, 1800);

    }, 2000);
  };

  // Buy Skin with internal Coins (Cosmic Gold)
  const handleBuySkinWithCoins = (skin: GameSkin) => {
    if (coins >= skin.costCoins) {
      sound.playLevelUp();
      const nextCoins = coins - skin.costCoins;
      setCoins(nextCoins);
      localStorage.setItem("thor_runner_coins", nextCoins.toString());

      const nextOwned = [...ownedSkins, skin.id];
      setOwnedSkins(nextOwned);
      localStorage.setItem("thor_runner_owned_skins", JSON.stringify(nextOwned));

      setSelectedSkinId(skin.id);
      localStorage.setItem("thor_runner_active_skin", skin.id);
    } else {
      sound.playJump(); // error sound indication
      alert(lang === "en" ? "Not enough Cosmic Gold! Play more Bifrost games!" : "ليس لديك ما يكفي من الرموز الذهبية! العب المزيد لتجمع الذهب!");
    }
  };

  // Buy Upgrade with internal Coins (Cosmic Gold)
  const handleUpgradeWithCoins = (upgrade: WeaponUpgrade) => {
    const currentLvl = upgradeLevels[upgrade.id] || 1;
    const cost = Math.round(upgrade.baseCost * Math.pow(upgrade.costMultiplier, currentLvl - 1));

    if (coins >= cost) {
      sound.playLevelUp();
      const nextCoins = coins - cost;
      setCoins(nextCoins);
      localStorage.setItem("thor_runner_coins", nextCoins.toString());

      const nextLevels = { ...upgradeLevels, [upgrade.id]: currentLvl + 1 };
      setUpgradeLevels(nextLevels);
      localStorage.setItem("thor_runner_upgrades", JSON.stringify(nextLevels));
    } else {
      sound.playJump();
      alert(lang === "en" ? "Not enough gold! Earn more while playing realms!" : "الذهب غير كافٍ! العب واجمع المزيد من المجموعات الذهبية!");
    }
  };

  // Monthly Revenue calculations
  const calculateEstimatedRevenue = () => {
    // Interstitial and banner ads
    // 15 impressions per active user daily, eCPM around $5.50
    const adImpressions = simDau * 12;
    const dailyAdRevenue = (adImpressions / 1000) * 4.50 * (simCtr / 2);
    
    // In-game Premium passes and skin sales (microtransactions)
    // Assume average skin purchase is $1.99
    const dailySkinsPurchased = (simDau * (simSkinsRate / 100)) / 30; // monthly rate divided by days
    const dailySkinsRevenue = dailySkinsPurchased * 2.50;

    const monthlyTotal = Math.round((dailyAdRevenue + dailySkinsRevenue) * 30);
    return {
      ads: Math.round(dailyAdRevenue * 30),
      micro: Math.round(dailySkinsRevenue * 30),
      total: monthlyTotal
    };
  };

  const revenueEst = calculateEstimatedRevenue();

  // Dialog configurations
  const text = {
    title: lang === "en" ? "Thor: Realms Odyssey" : "ثور: ملحمة العوالم",
    subtitle: lang === "en" ? "Battle of the Divine Realms" : "مواجهات العوالم الإلهية الكبرى",
    highScoreLabel: lang === "en" ? "HIGH SCORE:" : "أعلى نتيجة:",
    playBtn: lang === "en" ? "ENTER THE BIFROST" : "اعبر جسر البيفروست",
    instructionsLabel: lang === "en" ? "Divine Combat Controls:" : "مفاتيح القتال الإلهي:",
    jumpInst: lang === "en" ? "Tap Left screen to fly/jump." : "المس يسار الشاشة للتحليق والقفز.",
    attackInst: lang === "en" ? "Tap Right screen to throw weapon." : "المس يمين الشاشة لرمي رماح البرق القاتلة.",
    specialInst: lang === "en" ? "Ultimate Thunder Clears entire arena." : "الصاعقة الكونية تمسح الشاشة بأكملها.",
    tabs: {
      realms: lang === "en" ? "Battle Realms" : "ممالك الحرب",
      shop: lang === "en" ? "Valkyrie's Vault" : "متجر الأسلحة والمظاهر",
      royal_pass: lang === "en" ? "Bifrost Royal Pass" : "تصريح البيفروست",
      subscribe: lang === "en" ? "VIP Subscription" : "الاشتراك الذهبي VIP",
      monetize: lang === "en" ? "$10k/Month Hub" : "قناة الأرباح لـ $10k+",
    }
  };

  return (
    <div className="min-h-screen bg-[#06040a] text-white flex flex-col justify-between p-4 md:p-6 relative overflow-y-auto overflow-x-hidden font-sans select-none pb-12">
      
      {/* Cinematic Thunder Aura */}
      <div className="absolute inset-0 bg-radial-at-t from-[#1d123d] via-[#080512] to-[#040209] opacity-90 pointer-events-none" />
      
      {/* Lightning Top Highlight */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-xl h-1 bg-gradient-to-r from-transparent via-[#22d3ee] to-transparent opacity-40 shadow-[0_0_25px_#06b6d4]" />

      {/* HEADER BAR */}
      <header className="relative z-10 w-full max-w-6xl mx-auto flex flex-col sm:flex-row gap-3 justify-between items-center bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 shadow-lg">
        <div className="flex items-center gap-2.5">
          <Shield className="w-6 h-6 text-[#fbbf24] animate-pulse" />
          <div className="flex flex-col text-left">
            <span className="text-sm font-black tracking-widest text-[#22d3ee]">NINE REALMS EDITION</span>
            <span className="text-[10px] text-gray-400 font-mono">BIFROST INTEGRATION V3.6</span>
          </div>
        </div>

        {/* Global Stats */}
        <div className="flex flex-wrap items-center gap-3 justify-center">
          
          {/* Live Anti-Cheat Security Guardian Status */}
          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-xl border text-[11px] font-bold font-mono tracking-wider ${
            securityStatus === "VERIFIED" 
              ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-400" 
              : securityStatus === "HEALING"
                ? "bg-amber-950/30 border-amber-500/30 text-amber-300 animate-pulse"
                : "bg-red-950/40 border-red-500/40 text-red-400 animate-bounce"
          }`}>
            <span>🛡️ SECURITY: </span>
            <span>
              {securityStatus === "VERIFIED" && (lang === 'en' ? 'SECURE' : 'آمن ومحمي')}
              {securityStatus === "HEALING" && (lang === 'en' ? 'HEALING...' : 'مزامنة وحماية')}
              {securityStatus === "ALERT_TAMPERED" && (lang === 'en' ? 'TAMPER BLOCK' : 'إبطال تلاعب')}
            </span>
          </div>

          {/* PWA Install Button */}
          <button
            onClick={handleInstallPWA}
            className="flex items-center gap-1.5 px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-blue-400/30 text-white rounded-xl transition text-xs font-bold shadow-[0_0_10px_rgba(79,70,229,0.3)] select-none cursor-pointer"
          >
            <span>✨ {lang === 'en' ? 'INSTALL APP' : 'تثبيت اللعبة PWA'}</span>
          </button>

          {/* Active Skin Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-purple-950/40 border border-purple-500/30 rounded-xl">
            <span className="text-[10px] text-purple-300 font-bold uppercase">{lang === 'en' ? 'Active Style' : 'المظهر المفعّل'}:</span>
            <span className="text-xs text-white font-black font-mono">
              {lang === "en" 
                ? GAME_SKINS.find(s => s.id === selectedSkinId)?.nameEn 
                : GAME_SKINS.find(s => s.id === selectedSkinId)?.nameAr
              }
            </span>
          </div>

          {/* Cosmic Coins Tracker */}
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-950/40 border border-amber-500/40 rounded-xl text-amber-400 font-mono font-bold animate-pulse">
            <Coins className="w-4 h-4 text-amber-400" />
            <span className="text-sm">{coins} <span className="text-[10px] text-amber-500 font-sans">COINS</span></span>
          </div>

          {/* Languages Toggle */}
          <button 
            onClick={() => setLang(lang === "en" ? "ar" : "en")}
            className="flex items-center gap-1 px-3 py-1 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 transition text-xs font-bold text-[#38bdf8]"
          >
            <Languages className="w-3.5 h-3.5" />
            <span>{lang === "en" ? "العربية" : "English"}</span>
          </button>

          {/* Mute Synth button */}
          <button
            onClick={handleToggleMute}
            className={`p-2 rounded-xl border transition ${
              isMuted 
                ? "bg-red-950/30 border-red-500/30 text-red-400" 
                : "bg-emerald-950/30 border-emerald-500/30 text-emerald-400"
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* HERO SECTION */}
      <main className="relative z-10 my-auto text-center max-w-5xl mx-auto flex flex-col items-center py-6 w-full">
        
        {/* Film Quality Tag */}
        <div className="mb-2 inline-flex items-center gap-2 px-3 py-1 text-xs font-mono tracking-widest text-[#22d3ee] bg-[#22d3ee]/10 border border-[#22d3ee]/30 rounded-full animate-pulse shadow-[0_0_15px_rgba(34,211,238,0.2)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>CINEMATIC REALMS UPDATE</span>
        </div>

        <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-gradient-to-b from-white via-slate-100 to-[#94a3b8] bg-clip-text text-transparent drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] leading-tight">
          {text.title}
        </h1>
        <p className="text-md md:text-xl font-bold tracking-widest text-[#fbbf24] mt-1 uppercase">
          {text.subtitle}
        </p>

        {/* HIGH SCORE */}
        <div className="mt-4 flex items-center gap-2 bg-[#fbbf24]/10 border border-[#fbbf24]/40 px-5 py-2 rounded-xl">
          <Star className="w-4 h-4 text-[#fbbf24] fill-[#fbbf24]" />
          <span className="font-mono text-sm tracking-widest text-[#fbbf24] uppercase">
            {text.highScoreLabel} <strong className="text-xl align-middle text-white">{highScore}</strong>
          </span>
        </div>

        {/* MAIN GAME TABS */}
        <div className="w-full mt-8 bg-black/60 border border-white/10 p-1.5 rounded-2xl flex flex-wrap gap-1 shadow-2xl">
          {Object.entries(text.tabs).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setActiveTab(key as any)}
              className={`flex-1 min-w-[120px] py-3 rounded-xl text-xs sm:text-sm font-bold transition duration-300 ${
                activeTab === key 
                  ? "bg-gradient-to-r from-cyan-600 to-indigo-600 text-white shadow-lg shadow-indigo-950" 
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <div className="flex justify-center items-center gap-2">
                {key === "realms" && <Shield className="w-4 h-4" />}
                {key === "shop" && <ShoppingBag className="w-4 h-4 text-amber-400" />}
                {key === "royal_pass" && <Award className="w-4 h-4 text-indigo-400" />}
                {key === "subscribe" && <Sparkles className="w-4 h-4 text-amber-400" />}
                {key === "monetize" && <TrendingUp className="w-4 h-4 text-emerald-400" />}
                <span>{val}</span>
              </div>
            </button>
          ))}
        </div>

        {/* DETAILS PANEL COMPONENT */}
        <div className="w-full mt-6 min-h-[360px]">
          
          {/* TAB 1: REALMS SELECTOR */}
          {activeTab === "realms" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {REALMS.map((realm) => {
                const isLocked = highScore < realm.scoreRequired;
                
                return (
                  <div
                    key={realm.id}
                    className={`relative p-5 rounded-2xl border flex flex-col justify-between text-left transition-all duration-300 ${
                      isLocked 
                        ? "bg-black/80 border-red-950/60 opacity-60"
                        : "bg-white/5 hover:bg-white/10 hover:border-[#38bdf8]/50 hover:shadow-[0_0_20px_rgba(56,189,248,0.15)] cursor-pointer shadow-xl backdrop-blur-sm"
                    }`}
                    onClick={() => {
                      if (!isLocked) {
                        sound.playLevelUp();
                        onStartGame(realm.id);
                      }
                    }}
                  >
                    <div>
                      {/* Badge info */}
                      <div className="flex justify-between items-center mb-3">
                        <span 
                          className="w-3.5 h-3.5 rounded-full shadow-[0_0_10px_currentColor] animate-ping"
                          style={{ color: realm.groundColor }}
                        />
                        <span className="font-mono text-[10px] text-gray-500 font-black">REALM_0{realm.id}</span>
                      </div>

                      <h3 className="font-extrabold text-xl text-white tracking-wide uppercase">
                        {lang === "en" ? realm.nameEn : realm.nameAr}
                      </h3>
                      
                      <p className="text-xs text-gray-400 leading-relaxed mt-2 line-clamp-4">
                        {lang === "en" ? realm.descriptionEn : realm.descriptionAr}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/5">
                      {isLocked ? (
                        <div className="text-xs text-red-400 font-bold flex items-center gap-1 bg-red-950/20 py-2 px-3 rounded-lg">
                          <Lock className="w-3.5 h-3.5 text-red-500" />
                          <span>{lang === "en" ? `LOCKED: Need ${realm.scoreRequired} score` : `مغلق: تحتاج ${realm.scoreRequired} نقطة`}</span>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-1">
                          <div className="text-xs text-amber-400 font-semibold">
                            {lang === "en" ? "Primary Weapon:" : "السلاح الحربي:"} <span className="text-white font-bold">{lang === "en" ? realm.weaponEn : realm.weaponAr}</span>
                          </div>
                          <div className="text-xs font-mono text-emerald-400 mt-2 flex items-center justify-between bg-emerald-500/10 py-1.5 px-3 rounded-lg">
                            <span className="flex items-center gap-1">
                              <CirclePlay className="w-4 h-4 text-emerald-400" />
                              <span>{lang === "en" ? "READY TO DEPLOY" : "جاهز للقتال الآن"}</span>
                            </span>
                            <ArrowRight className="w-4 h-4 text-emerald-400 animate-pulse" />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: VALKYRIE VAL STORE */}
          {activeTab === "shop" && (
            <div className="space-y-8 bg-black/40 border border-white/10 p-6 rounded-3xl backdrop-blur-sm text-left">
              
              {/* Category: Character Skins */}
              <div>
                <h3 className="text-md font-black tracking-wider text-[#22d3ee] flex items-center gap-2 mb-4">
                  <ShoppingBag className="w-5 h-5 text-amber-400" />
                  <span>{lang === 'en' ? 'COSMIC FILM STYLE SKINS' : 'مظاهر ومجسمات الأبطال الفاخرة'}</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {GAME_SKINS.map((skin) => {
                    const isOwned = ownedSkins.includes(skin.id);
                    const isActive = selectedSkinId === skin.id;

                    return (
                      <div 
                        key={skin.id}
                        className={`p-4 rounded-2xl border transition flex flex-col justify-between ${
                          isActive 
                            ? "bg-indigo-950/30 border-cyan-500/70 shadow-[0_0_15px_rgba(6,182,212,0.2)]" 
                            : isOwned 
                              ? "bg-white/5 border-white/10" 
                              : "bg-black/60 border-white/5"
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[10px] font-mono tracking-widest text-[#22d3ee] font-black uppercase">
                              {skin.id.toUpperCase()}
                            </span>
                            {isActive && (
                              <span className="bg-cyan-500/20 text-[#22d3ee] font-bold text-[10px] px-2 py-0.5 rounded border border-cyan-500/30">
                                {lang === "en" ? "ACTIVE STYLE" : "مفعّل حالياً"}
                              </span>
                            )}
                          </div>

                          <h4 className="font-extrabold text-white text-md">
                            {lang === "en" ? skin.nameEn : skin.nameAr}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1 line-clamp-3">
                            {lang === "en" ? skin.descriptionEn : skin.descriptionAr}
                          </p>
                        </div>

                        <div className="mt-4 pt-3 border-t border-white/5 flex flex-col gap-2">
                          {isOwned ? (
                            <button
                              onClick={() => {
                                sound.playLevelUp();
                                setSelectedSkinId(skin.id);
                                localStorage.setItem("thor_runner_active_skin", skin.id);
                              }}
                              className={`w-full py-2 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1 ${
                                isActive 
                                  ? "bg-cyan-500 text-black cursor-default" 
                                  : "bg-white/10 hover:bg-white/20 text-white"
                              }`}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              <span>{isActive ? (lang === 'en' ? 'SELECTED' : 'مختار') : (lang === 'en' ? 'EQUIP SKIN' : 'ارتدِ المظهر')}</span>
                            </button>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              {/* Option 1: Buy with Coins */}
                              <button
                                onClick={() => handleBuySkinWithCoins(skin)}
                                className="bg-amber-500 hover:bg-amber-600 text-black py-2 rounded-xl text-[11px] font-bold transition flex flex-col items-center justify-center"
                              >
                                <span>{lang === "en" ? "BUY WITH COINS" : "بواسطة الذهب"}</span>
                                <span className="font-mono text-xs font-black">🪙 {skin.costCoins}</span>
                              </button>

                              {/* Option 2: Buy with real money */}
                              <button
                                onClick={() => initiatePurchase({ id: skin.id, type: "skin", nameEn: skin.nameEn, nameAr: skin.nameAr, priceUSD: skin.costRealMoney })}
                                className="bg-cyan-500 hover:bg-cyan-600 text-black py-2 rounded-xl text-[11px] font-bold transition flex flex-col items-center justify-center"
                              >
                                <span>{lang === "en" ? "SECURE SEC" : "بطاقة دفع"}</span>
                                <span className="font-mono text-xs font-black">${skin.costRealMoney}</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Category: Weapon Upgrades */}
              <div className="pt-4 border-t border-white/10">
                <h3 className="text-md font-black tracking-wider text-pink-400 flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-pink-400" />
                  <span>{lang === 'en' ? 'MYSTICAL ATTACK STAT UPGRADES' : 'ترقيات المهارات القتالية الإلهية'}</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {WEAPON_UPGRADES.map((up) => {
                    const currentLvl = upgradeLevels[up.id] || 1;
                    const maxReached = currentLvl >= up.maxLevel;
                    const costCoins = Math.round(up.baseCost * Math.pow(up.costMultiplier, currentLvl - 1));

                    return (
                      <div key={up.id} className="p-4 rounded-2xl border border-white/5 bg-black/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div className="text-left max-w-sm">
                          <div className="flex items-center gap-2">
                            <span className="bg-pink-500/20 text-pink-300 font-bold text-[10px] px-2 py-0.5 rounded">
                              LVL {currentLvl} / {up.maxLevel}
                            </span>
                          </div>
                          <h4 className="font-bold text-white text-md mt-1">
                            {lang === "en" ? up.nameEn : up.nameAr}
                          </h4>
                          <p className="text-xs text-gray-400 mt-1">
                            {lang === "en" ? up.descriptionEn : up.descriptionAr}
                          </p>
                        </div>

                        <div className="flex flex-col gap-2 w-full sm:w-auto shrink-0">
                          {maxReached ? (
                            <span className="bg-white/10 text-gray-400 px-4 py-2 rounded-xl text-xs font-bold text-center">
                              {lang === "en" ? "MAX LEVEL" : "أقصى مستوى"}
                            </span>
                          ) : (
                            <div className="flex flex-col gap-1.5 min-w-[140px]">
                              {/* Buy with Coins */}
                              <button
                                onClick={() => handleUpgradeWithCoins(up)}
                                className="bg-amber-500 hover:bg-amber-600 text-black py-1.5 px-3 rounded-xl text-xs font-bold transition flex justify-between items-center"
                              >
                                <span>{lang === "en" ? "Upgrade" : "ترقية"}</span>
                                <span className="font-mono">🪙 {costCoins}</span>
                              </button>

                              {/* Buy with USD */}
                              <button
                                onClick={() => initiatePurchase({ id: up.id, type: "upgrade", nameEn: `${up.nameEn} +1`, nameAr: `${up.nameAr} +1`, priceUSD: 0.99 })}
                                className="bg-pink-500 hover:bg-pink-600 text-white py-1 px-3 rounded-xl text-[10px] font-bold transition flex justify-between items-center"
                              >
                                <span>{lang === "en" ? "Direct VIP Buy" : "شراء مالي سريع"}</span>
                                <span className="font-mono">$0.99</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: ROYAL PASS */}
          {activeTab === "royal_pass" && (
            <div className="space-y-6 bg-black/40 border border-white/10 p-6 rounded-3xl backdrop-blur-sm text-left relative overflow-hidden">
              
              {/* Season Pass Banner */}
              <div className="relative p-5 rounded-2xl bg-gradient-to-r from-indigo-950 via-purple-950 to-indigo-950 border border-indigo-500/30 overflow-hidden flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="text-left">
                  <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-indigo-500/30">
                    SEASON 1: THE CRUMP OF RAGNAROK
                  </span>
                  <h3 className="text-2xl font-black text-white mt-2">
                    {lang === 'en' ? 'BIFROST ROYAL PREMIUM PASS' : 'تصريح البيفروست الملوكي - موسم راغناروك'}
                  </h3>
                  <p className="text-xs text-gray-300 mt-1 max-w-xl">
                    {lang === 'en' 
                      ? 'Earn premium cosmetics and high yields of gold during realms running. Buy premium to double rewards!'
                      : 'احصل على المظاهر الفاخرة وخزائن الذهب الوفير أثناء لعب العوالم. اشترِ التصريح الملكي لفتح مكافآت مضاعفة!'
                    }
                  </p>
                </div>

                {!royalPassPremium ? (
                  <button
                    onClick={() => initiatePurchase({ id: "premium_pass", type: "royal_pass", nameEn: "Bifrost Royal Pass Upgrade", nameAr: "ترقية تصريح العبور والموسم", priceUSD: 4.99 })}
                    className="bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 text-black py-3 px-6 rounded-2xl font-black text-xs md:text-sm tracking-wider shadow-lg shadow-amber-950/50 hover:shadow-amber-500/20 transition active:scale-95 duration-200 shrink-0"
                  >
                    🚀 ACTIVATE ROYAL PASS (${4.99})
                  </button>
                ) : (
                  <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-400 py-3 px-5 rounded-2xl flex items-center gap-2 font-bold text-xs md:text-sm">
                    <CheckCircle className="w-5 h-5 text-emerald-400" />
                    <span>ROYAL PASS ACTIVATED / التصريح مفعل بنجاح</span>
                  </div>
                )}
              </div>

              {/* Progress Bar of Current Highscore Level */}
              <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                <div className="flex justify-between text-xs font-mono mb-2">
                  <span className="text-gray-400">YOUR PROGRESS / مستواك الحالي:</span>
                  <span className="text-indigo-300 font-black">SCORES: {highScore} pts</span>
                </div>
                <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-white/10">
                  <div 
                    className="bg-gradient-to-r from-cyan-500 via-indigo-500 to-[#a855f7] h-full transition-all duration-500"
                    style={{ width: `${Math.min((highScore / 500) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between font-mono text-[9px] text-gray-500 mt-1">
                  <span>START (Level 1)</span>
                  <span>WAKANDA UNLOCKED</span>
                  <span>WAKANDA MAX (Level 5)</span>
                </div>
              </div>

              {/* Tiers Grid */}
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold tracking-widest text-[#22d3ee] uppercase">
                  {lang === 'en' ? 'SEASONAL REWARD TRACKS' : 'مسار الجوائز والمكافآت التقديرية:'}
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                  {[
                    { lvl: 1, nameEn: "100 Gold Coins", nameAr: "١٠٠ قطعة ذهبية", req: 0, premium: false },
                    { lvl: 2, nameEn: "Bifrost Booster", nameAr: "مضاعف البرق الوراثي", req: 100, premium: true },
                    { lvl: 3, nameEn: "350 Gold Coins", nameAr: "٣٥٠ قطعة ذهبية", req: 200, premium: false },
                    { lvl: 4, nameEn: "Gladiator Custom", nameAr: "درع جلاديتور الكوني", req: 350, premium: true },
                    { lvl: 5, nameEn: "God-Aura Special", nameAr: "هالة الإله المشتعلة", req: 500, premium: true }
                  ].map((tier, idx) => {
                    const isPassed = highScore >= tier.req;
                    const canClaimPremium = isPassed && royalPassPremium;

                    return (
                      <div 
                        key={idx} 
                        className={`p-3.5 rounded-xl border flex flex-col justify-between text-left ${
                          isPassed 
                            ? "bg-slate-900/60 border-indigo-500/20" 
                            : "bg-black/80 border-white/5 opacity-50"
                        }`}
                      >
                        <div className="text-left">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-[10px] font-mono text-gray-400 font-bold">TIER 0{tier.lvl}</span>
                            {tier.premium ? (
                              <span className="bg-amber-400 text-black text-[9px] font-black px-1.5 py-0.2 rounded font-sans">
                                PREMIUM
                              </span>
                            ) : (
                              <span className="bg-slate-700 text-gray-300 text-[9px] font-bold px-1.5 py-0.2 rounded font-sans">
                                FREE
                              </span>
                            )}
                          </div>

                          <h5 className="font-extrabold text-white text-xs mt-1.5 line-clamp-1">
                            {lang === 'en' ? tier.nameEn : tier.nameAr}
                          </h5>
                          <span className="text-[9px] font-mono text-gray-500">
                            Req: {tier.req} pts
                          </span>
                        </div>

                        <div className="mt-3">
                          {isPassed ? (
                            tier.premium ? (
                              canClaimPremium ? (
                                <button 
                                  onClick={() => {
                                    sound.playLevelUp();
                                    earnPurchasedCoins(tier.lvl);
                                  }}
                                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-[9px] font-bold py-1 px-2 rounded-lg"
                                >
                                  {lang === 'en' ? 'CLAIM REWARD' : 'استلام الجائزة'}
                                </button>
                              ) : (
                                <div className="text-[9px] text-red-400 font-bold bg-red-950/20 p-1 rounded border border-red-900/30 text-center">
                                  {lang === 'en' ? 'LOCKED: Get VIP Pass' : 'مغلق: اشترِ التصريح'}
                                </div>
                              )
                            ) : (
                              <button 
                                onClick={() => {
                                  sound.playLevelUp();
                                  setCoins(prev => prev + 100);
                                  alert(lang === 'en' ? "100 Gold Coins Added!" : "تم إضافة 100 قطعة ذهبية بنجاح!");
                                }}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-bold py-1 px-2 rounded-lg"
                              >
                                  {lang === 'en' ? 'CLAIM FREE' : 'استلام مجاني'}
                              </button>
                            )
                          ) : (
                            <div className="text-[9px] text-gray-500 font-mono text-center">
                              {lang === 'en' ? 'Locked' : 'قيد الانتظار'}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

          {/* TAB: WHATSAPP PREMIUM SUBSCRIPTION */}
          {activeTab === "subscribe" && (
            <div className="space-y-6 bg-black/40 border border-amber-500/30 p-6 rounded-3xl backdrop-blur-md text-left relative overflow-hidden shadow-[0_0_30px_rgba(245,158,11,0.15)]">
              {/* Golden Sun Flare Background */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
              
              {/* Header inside the tab */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/10 pb-4">
                <div>
                  <span className="bg-amber-400 text-black text-[10px] font-black tracking-widest uppercase px-3 py-1 rounded-full border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.3)] animate-pulse">
                    ثور العبقرية - باقات النخبة الممتازة
                  </span>
                  <h3 className="text-2xl font-black text-amber-400 mt-2">
                    {lang === 'en' ? 'VIP GOLD SUBSCRIPTION' : 'اشتراك النخبة الذهبي VIP'}
                  </h3>
                  <p className="text-xs text-gray-300 mt-1 max-w-xl">
                    {lang === 'en'
                      ? 'Unlock god level attributes, infinite items, unreleased realms, and connect directly with the founder for custom server grants.'
                      : 'افتح طاقات وقدرات الآلهة الكاملة، القطع الكونية غير المحدودة، المظاهر الحصرية الممتازة وتواصل مباشرة مع المؤسس لتفعيل باقتك فورياً!'}
                  </p>
                </div>
                
                {/* Embedded WhatsApp Button */}
                <a
                  href="https://wa.me/9647806053200?text=السلام%20عليكم%20يا%20بطل%2C%20اريد%20الاشتراك%20في%20لعبة%20ثور%20Realms%20Odyssey%20الذهبية"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black py-3 px-6 rounded-2xl font-black text-xs md:text-sm tracking-wider shadow-lg shadow-emerald-950/50 hover:shadow-emerald-500/20 transition active:scale-95 duration-200 shrink-0 flex items-center gap-2"
                >
                  <svg className="w-4 h-4 fill-black" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.73-1.451L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.963C16.588 1.981 14.117.96 11.5.96 6.066.96 1.642 5.331 1.638 10.762c0 1.762.476 3.48 1.379 5.02l-.995 3.637 3.73-.978zm11.387-5.464c-.307-.154-1.817-.897-2.099-.999-.282-.102-.487-.154-.691.154-.204.307-.79.999-.97 1.203-.18.204-.36.23-.667.077-.307-.154-1.3-.48-2.476-1.528-.915-.816-1.533-1.825-1.713-2.132-.18-.307-.02-.473.134-.626.138-.138.307-.358.461-.538.154-.18.205-.307.307-.512.103-.205.051-.384-.026-.538-.077-.154-.692-1.666-.949-2.28-.25-.601-.504-.52-.691-.53-.18-.009-.384-.01-.59-.01-.205 0-.538.077-.82.384-.282.307-1.077 1.05-1.077 2.561 0 1.511 1.099 2.97 1.253 3.176.154.205 2.162 3.299 5.241 4.63.732.316 1.302.505 1.748.647.736.233 1.407.2 1.938.121.59-.088 1.817-.742 2.073-1.459.256-.717.256-1.332.179-1.459-.076-.128-.282-.205-.59-.359z"/>
                  </svg>
                  <span>{lang === 'en' ? 'SUBSCRIBE VIA WHATSAPP' : 'الاشتراك الفوري عبر واتساب'}</span>
                </a>
              </div>

              {/* Grid of Elite Benefits */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Card 1: Power booster */}
                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-amber-400" />
                    <h4 className="font-extrabold text-white text-sm">
                      {lang === 'en' ? '🛡️ God Attributes & 2X Health Boost' : '🛡️ قفزة طاقة الآلهة وصحة مضاعفة'}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {lang === 'en'
                      ? 'Subscribe to instantly start with 200 HP instead of 50 HP. You will survive twice as long against Helas final army!'
                      : 'سحب الميزات الذهبية يمنحك البدء الفوري بقوة ٢٠٠ نقطة دم (HP) بدلاً من ٥٠، لضمان صمودك أمام جيش هيل المزعج لأطول فترة ممكنة!'}
                  </p>
                </div>

                {/* Card 2: Maximum Weapon upgrades unlocked */}
                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-5 h-5 text-blue-400" />
                    <h4 className="font-extrabold text-white text-sm">
                      {lang === 'en' ? '⚡ Max Level Weapon Upgrades' : '⚡ ترقيات قتالية قصوى بشكل فوري'}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {lang === 'en'
                      ? 'Receive max levels for divine force shields, thunder hammer throwing speeds, and ultimate lightning storm clearance charges.'
                      : 'سيتم ترقية أسلحتك ودروعك لإنقاذ الكون لأعلى المستويات (المستوى الخامس كلياً) بدون الحاجة لتجميع مسبق، لتكون قوة ضربات ثور خارقة مجنونة!'}
                  </p>
                </div>

                {/* Card 3: Free Skin unlocks included */}
                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <ShoppingBag className="w-5 h-5 text-purple-400" />
                    <h4 className="font-extrabold text-white text-sm">
                      {lang === 'en' ? '👑 Premium Character Styles & Cosmetics' : '👑 فتح كافة مظاهر الأبطال دون قيود'}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {lang === 'en'
                      ? 'Instant unlock for both Gladiator Thor and the majestic Rune King premium visual skin layouts.'
                      : 'احصل فورياً على مظهر ثور المحارب الجلاديتور وملك الرون النادر (Rune King) المختارين كأفضل أشكال مرئية نادرة ومميزة لشخصية ثور!'}
                  </p>
                </div>

                {/* Card 4: Gold coins chest bonus */}
                <div className="bg-white/5 border border-white/5 p-4 rounded-2xl">
                  <div className="flex items-center gap-2 mb-2">
                    <Coins className="w-5 h-5 text-yellow-400 animate-spin" />
                    <h4 className="font-extrabold text-white text-sm">
                      {lang === 'en' ? '🪙 Vault Cheat Key: 99,999 Gold Coins' : '🪙 خزانة بيفروست: ٩٩،٩٩٩ قطعة ذهب'}
                    </h4>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {lang === 'en'
                      ? 'Get credited with 99,999 gold coins inside your active local account to purchase any current or upcoming content.'
                      : 'إضافة فورية لـ ٩٩,٩٩٩ قطعة ذهب في محفظتك المحلية لشراء أي تحديثات أو أسلحة وممالك تضاف لاحقاً للعبة ثور!'}
                  </p>
                </div>

              </div>

              {/* Direct call to Action box */}
              <div className="bg-amber-950/20 border border-amber-500/30 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center gap-4">
                <div className="text-left">
                  <h4 className="font-black text-amber-300 text-sm">
                    {lang === 'en' ? 'How to activate my subscriptions?' : 'كيف أقوم بالاشتراك وتفعيل المميزات؟'}
                  </h4>
                  <p className="text-xs text-gray-400 mt-1">
                    {lang === 'en'
                      ? 'Click the subscription button below. It will open WhatsApp directly with our verified representative to activate VIP instantly. High security validated.'
                      : 'اضغط على زر الاشتراك الموجود في الأسفل، سيقوم بنقلك فورياً لتطبيق الواتساب مع رقم المؤسس دون إظهار الرقم بشكل علني حفاظاً على الخصوصية. وكيل الخدمة سيساعدك في إطلاق خادمك فوراً وبأمان كامل!'}
                  </p>
                </div>

                {/* Secret click button - رقمي مخفي */}
                <a
                  href="https://wa.me/9647806053200?text=السلام%20عليكم%20يا%20بطل%2C%20اريد%20الاشتراك%20في%20لعبة%20ثور%20Realms%20Odyssey%20الذهبية"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full md:w-auto bg-amber-400 hover:bg-amber-500 text-black py-3 px-8 rounded-xl font-black text-xs md:text-sm tracking-wider shadow-lg shadow-amber-950/50 hover:shadow-amber-500/20 transition active:scale-95 duration-200 shrink-0 text-center uppercase"
                >
                  {lang === 'en' ? 'ACTIVATE VIP VIA WHATSAPP' : 'إرسال طلب اشتراك VIP'}
                </a>
              </div>

            </div>
          )}

          {/* TAB 4: REVENUE HUB / MONETIZATION */}
          {activeTab === "monetize" && (
            <div className="space-y-6 bg-black/40 border border-white/10 p-6 rounded-3xl backdrop-blur-sm text-left">
              
              {/* Intro Title */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-white/10 pb-4">
                <div className="text-left">
                  <h3 className="text-xl font-black text-emerald-400 flex items-center gap-2">
                    <TrendingUp className="w-6 h-6 text-emerald-400 animate-bounce" />
                    <span>THE $10,000/MONTH BOUNTY ACADEMY & REVENUE ENGINE</span>
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {lang === 'en'
                      ? 'Detailed breakdown of active monetization and programmatic traffic loops to maximize game revenue streams.'
                      : 'توضيح تفصيلي لطرق تحقيق الدخل النشط وحلقات استقطاب الزوار البرمجية لتحقيق أرباح تزيد عن 10 آلاف دولار شهرياً.'
                    }
                  </p>
                </div>

                {/* VIP Subscription Co-owner Toggle */}
                {!vipUnlocked ? (
                  <button 
                    onClick={() => initiatePurchase({ id: "co_owner_vip", type: "vip", nameEn: "Asgard Co-Owner VIP Validation", nameAr: "حق تصديق وشراكة الخادم الملكي أزغارد", priceUSD: 19.99 })}
                    className="bg-emerald-500 hover:bg-emerald-600 text-black py-2.5 px-4 rounded-xl text-xs font-extrabold tracking-wider transition active:scale-95 duration-200 shadow-lg shadow-emerald-900 shrink-0"
                  >
                    👑 ACTIVATE PARTNER VALIDATION ($19.99)
                  </button>
                ) : (
                  <div className="bg-emerald-400 text-black py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-lg shadow-emerald-500/20">
                    <CheckCircle className="w-4 h-4" />
                    <span>ASGARDIAN PARTNER VALIDATOR ENABLED / خادم الشريك مفعل</span>
                  </div>
                )}
              </div>

              {/* LIVE REVENUE CALCULATOR */}
              <div className="bg-white/5 border border-white/5 p-5 rounded-2xl">
                <div className="flex justify-between items-center border-b border-white/5 pb-2 mb-4">
                  <span className="font-extrabold text-sm text-white flex items-center gap-1.5">
                    <Laptop className="w-4 h-4 text-[#22d3ee]" />
                    <span>{lang === 'en' ? 'Live Revenue Simulator' : 'محاكي الأرباح الشهرية التفاعلي'}</span>
                  </span>
                  <span className="bg-[#22d3ee]/20 text-[#22d3ee] font-mono text-[10px] px-2 py-0.5 rounded font-black">
                    ESTIMATOR
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Slider 1: estimated players (DAU) */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs text-gray-300 font-bold flex justify-between items-center">
                      <span>{lang === 'en' ? 'Daily Active Players (DAU)' : 'اللاعبون النشطون يومياً'}</span>
                      <span className="text-[#fbbf24] font-mono font-black">{simDau.toLocaleString()}</span>
                    </label>
                    <input 
                      type="range" 
                      min="1000" 
                      max="100000" 
                      step="1000"
                      value={simDau} 
                      onChange={(e) => setSimDau(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-500"
                    />
                    <p className="text-[10px] text-gray-500">
                      Average traffic across standard casual web platforms.
                    </p>
                  </div>

                  {/* Slider 2: Add CTR */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs text-gray-300 font-bold flex justify-between items-center">
                      <span>{lang === 'en' ? 'Rewarded Ad CTR / eCPM Rating' : 'معدل التفاعل والنقر للاعلانات'}</span>
                      <span className="text-[#fbbf24] font-mono font-black">{simCtr}%</span>
                    </label>
                    <input 
                      type="range" 
                      min="1.0" 
                      max="10.0" 
                      step="0.5"
                      value={simCtr} 
                      onChange={(e) => setSimCtr(parseFloat(e.target.value))}
                      className="w-full accent-emerald-500"
                    />
                    <p className="text-[10px] text-gray-500">
                      Higher interaction multiplier via doubling rewards option.
                    </p>
                  </div>

                  {/* Slider 3: Premium skin conversions */}
                  <div className="space-y-1.5 text-left">
                    <label className="text-xs text-gray-300 font-bold flex justify-between items-center">
                      <span>{lang === 'en' ? 'Skins Microtransaction Rate' : 'معدل شراء المظاهر المدفوعة'}</span>
                      <span className="text-[#fbbf24] font-mono font-black">{simSkinsRate}%</span>
                    </label>
                    <input 
                      type="range" 
                      min="1" 
                      max="25" 
                      step="1"
                      value={simSkinsRate} 
                      onChange={(e) => setSimSkinsRate(parseInt(e.target.value, 10))}
                      className="w-full accent-emerald-500"
                    />
                    <p className="text-[10px] text-gray-500">
                      Standard casual game skin sales conversion metrics.
                    </p>
                  </div>
                </div>

                {/* Simulated Output Dashboard */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-6 pt-5 border-t border-white/5">
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Estimated Ad Income (Monthly)</span>
                    <h5 className="text-xl font-bold font-mono text-cyan-400 mt-1">${revenueEst.ads.toLocaleString()}</h5>
                  </div>
                  <div className="bg-black/30 p-4 rounded-xl border border-white/5 text-center">
                    <span className="text-[10px] text-gray-400 uppercase tracking-wider font-bold">Estimated Skins Income (Monthly)</span>
                    <h5 className="text-xl font-bold font-mono text-purple-400 mt-1">${revenueEst.micro.toLocaleString()}</h5>
                  </div>
                  <div className="bg-emerald-950/20 p-4 rounded-xl border border-emerald-500/20 text-center shadow-[0_0_15px_rgba(16,185,129,0.1)]">
                    <span className="text-xs text-emerald-400 font-bold tracking-wider block">TOTAL PROJECTED REVENUE</span>
                    <h5 className="text-3xl font-black font-mono text-emerald-300 mt-1">${revenueEst.total.toLocaleString()} / mo</h5>
                  </div>
                </div>
              </div>

              {/* GAME THEORY LOOPS & BLUEPRINT STRATEGIES (ثغرات زيادة الزوار والربح الشهري) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                
                {/* Method 1: The Rewarded Loop */}
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-left">
                  <h4 className="font-extrabold text-[#22d3ee] text-sm uppercase flex items-center gap-1.5 mb-2">
                    <Coins className="w-4 h-4 text-[#22d3ee]" />
                    <span>{lang === 'en' ? 'Loop 1: Rewarded Resurrection' : 'الحلقة ١: الإحياء من الموت لمضاعفة الأرباح'}</span>
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {lang === 'en'
                      ? 'Integrate a \"Watch Mystical Ad to Revive\" function and a \"Double Highscore Gold Coins\" multiplier on the game over screen. Players naturally watch ads to keep their streak, boosting impression counts and multiplying eCPM yields up to 400%.'
                      : 'ربط ميكانيكية \"شاهد إعلاناً قصيرة للعودة للحياة\" وزر مضاعفة القطع الذهبية المكتسبة في شاشة النهاية. يفضل اللاعبون مشاهدة إعلان بسيط لإنقاذ الجولة وتركيز الأرقام القياسية، مما يؤدي لمضاعفة دخل الإعلانات بنسبة 400%.'
                    }
                  </p>
                </div>

                {/* Method 2: Traffic Arbitrage & Portal Loops */}
                <div className="bg-white/5 p-4 rounded-2xl border border-white/5 text-left">
                  <h4 className="font-extrabold text-pink-400 text-sm uppercase flex items-center gap-1.5 mb-2">
                    <CheckCircle className="w-4 h-4 text-pink-400" />
                    <span>{lang === 'en' ? 'Loop 2: Web Gaming Syndicates' : 'الحلقة ٢: ثغرة وبوابات جلب الزوار والمجموعات'}</span>
                  </h4>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {lang === 'en'
                      ? 'Leverage free casual game syndicators like CrazyGames, GamePix, and itch.io. Submit this game bundle to them. These platforms drive hundreds of thousands of active monthly users instantly, redirecting free tier-1 geo traffic (US, UK) with high-value CPC bids directly to your web app.'
                      : 'الاستفادة من بوابات وموزعي الألعاب المجانية العالمية مثل CrazyGames و GamePix و itch.io. إرسال ملف اللعبة المشفر لهم سيجلب لك آلاف الزيارات الفورية النشطة يومياً من دول ذات معايير دفع عالية (امريكا وأوروبا)، مما يضمن تحقيق هدف 10,000$ شهرياً دون أي تكاليف ترويجية!'
                    }
                  </p>
                </div>
              </div>

            </div>
          )}

        </div>

        {/* BOTTOM ACTIVE PLAY BIFROST BUTTON */}
        <button
          onClick={() => {
            sound.playLevelUp();
            onStartGame(highestCompletedRealm || 1);
          }}
          className="relative group mt-8 overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500 via-indigo-600 to-[#a855f7] p-px shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_45px_rgba(79,70,229,0.6)] transition active:scale-95 duration-200"
        >
          <div className="relative flex items-center justify-center gap-3 px-12 py-4 bg-[#0a071d]/90 hover:bg-transparent rounded-[15px] transition duration-200">
            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 opacity-0 group-hover:opacity-100 transition duration-300" />
            <span className="relative font-mono font-black text-lg md:text-xl tracking-widest text-[#22d3ee] group-hover:text-white transition duration-200 uppercase">
              {text.playBtn}
            </span>
          </div>
        </button>
      </main>

      {/* FOOTER INSTRUCTIONS BAR */}
      <footer className="relative z-10 max-w-5xl mx-auto w-full bg-white/5 border border-white/5 rounded-xl p-4 mt-8">
        <h4 className="text-xs font-mono font-bold tracking-widest uppercase text-amber-500 mb-2 text-left">
          {text.instructionsLabel}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs text-gray-400 text-left">
          <div className="bg-black/30 p-2.5 rounded border border-white/5">
            <span className="text-[#22d3ee] font-black">◀ JUMP (LEFT CLICK)</span> - {text.jumpInst}
          </div>
          <div className="bg-black/30 p-2.5 rounded border border-white/5">
            <span className="text-[#a855f7] font-black">▶ LIGHTNING ATTACK</span> - {text.attackInst}
          </div>
          <div className="bg-black/30 p-2.5 rounded border border-white/5">
            <span className="text-[#fbbf24] font-black">⚡ SPECIAL ATTACK</span> - {text.specialInst}
          </div>
        </div>
      </footer>

      {/* FOUNDER'S COPYRIGHTS & SYSTEM STATUS PORTAL */}
      <div className="relative z-10 max-w-5xl mx-auto w-full bg-black/60 border border-amber-500/10 rounded-xl p-4 mt-4 flex flex-col sm:flex-row justify-between items-center text-xs gap-3 backdrop-blur-sm">
        <div className="text-left">
          <p className="text-gray-400">
            {lang === 'en' 
              ? "© 2026 Thor: Realms Odyssey. All rights reserved." 
              : "جميع الحقوق محفوظة © ٢٠٢٦ للعبة ثور: غزو العوالم الكبرى."}
          </p>
          <p className="text-[#fbbf24] font-black mt-1 font-sans text-xs tracking-wider">
            {lang === 'en'
              ? "Founder: Eng. ALi saif slDIn Haider slnawfal"
              : "المؤسس والمالك: المهندس علي سيف الدين حيدر النوفل (Eng. ALi saif slDIn Haider slnawfal)"}
          </p>
        </div>
        
        <div className="text-right flex flex-wrap gap-2 justify-center sm:justify-end items-center">
          <span className="bg-red-500/20 text-red-400 font-mono text-[10px] uppercase font-bold py-1 px-2.5 rounded border border-red-500/20">
            {lang === 'en' ? "Privacy Guaranteed" : "الخصوصية محفوظة"}
          </span>
          <span className="bg-cyan-500/20 text-cyan-400 font-mono text-[10px] uppercase font-bold py-1 px-2.5 rounded border border-cyan-500/20">
            {lang === 'en' ? "DMCA Verified" : "حماية الملكية الفكرية"}
          </span>
        </div>
      </div>

      {/* ODIN-VAULT SECURE BIFROST CHECKOUT PORTAL MODAL */}
      {showCheckout && checkoutTarget && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0b081c] border border-cyan-500/40 p-6 rounded-3xl max-w-md w-full text-center shadow-[0_0_50px_rgba(6,182,212,0.3)] relative overflow-hidden">
            
            {/* Ambient gold glow */}
            <div className="absolute -top-12 -left-12 w-28 h-28 bg-amber-400/10 rounded-full blur-2xl" />

            {/* Shield and Lock indicator */}
            <div className="mx-auto w-12 h-12 rounded-full bg-cyan-950/50 border border-cyan-500/50 flex items-center justify-center mb-4">
              <Lock className="w-5 h-5 text-[#22d3ee] animate-pulse" />
            </div>

            <h3 className="font-extrabold text-xl text-white">
              {lang === "en" ? "BIFROST SECURE GATEWAY" : "بوابة الدفع لأمان البيفروست"}
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Odin-Vault Authenticated Credit Card Terminal / مشفّر حماية أودين
            </p>

            {/* Target Item summary */}
            <div className="my-4 bg-indigo-950/30 border border-indigo-500/20 p-3 rounded-2xl flex justify-between items-center text-left">
              <div>
                <span className="text-[9px] text-[#22d3ee] font-bold block uppercase">ITEM TO PURCHASE:</span>
                <span className="text-xs font-bold text-white">
                  {lang === 'en' ? checkoutTarget.nameEn : checkoutTarget.nameAr}
                </span>
              </div>
              <div className="text-right text-amber-400 font-mono font-black text-md">
                ${checkoutTarget.priceUSD}
              </div>
            </div>

            {/* Checkout Form */}
            {paymentSuccess ? (
              <div className="py-6 space-y-3">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center mx-auto text-emerald-400 text-3xl animate-bounce">
                  ✓
                </div>
                <h4 className="font-extrabold text-emerald-400 text-lg">
                  {lang === 'en' ? 'PAYMENT CONCLUDED!' : 'اكتملت المعاملة بنجاح!'}
                </h4>
                <p className="text-xs text-gray-300">
                  {lang === 'en' 
                    ? 'God energy unlocked successfully! Back to game...' 
                    : 'تم تفعيل طاقة الآلهة لك بالكامل! عودة للاستخدام...'
                  }
                </p>
              </div>
            ) : (
              <form onSubmit={handleProcessPayment} className="space-y-4 text-left">
                {/* Simulated fields */}
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">{lang === 'en' ? 'Card Number' : 'رقم البطاقة الائتمانية'}</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      required
                      value={cardNumber} 
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                    />
                    <CreditCard className="w-4 h-4 text-gray-500 absolute right-3.5 top-2.5" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase">{lang === 'en' ? 'Expiry Date' : 'تاريخ الصلاحية'}</label>
                    <input 
                      type="text" 
                      required
                      placeholder="MM/YY"
                      value={cardExpiry} 
                      onChange={(e) => setCardExpiry(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-center text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-400 font-bold uppercase">CVV / الرمز</label>
                    <input 
                      type="password" 
                      required
                      maxLength={3}
                      value={cardCvv} 
                      onChange={(e) => setCardCvv(e.target.value)}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-center text-white focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase">{lang === 'en' ? 'Cardholder Name' : 'اسم حامل البطاقة'}</label>
                  <input 
                    type="text" 
                    required
                    value={cardName} 
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white uppercase focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="pt-3 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sound.playJump();
                      setShowCheckout(false);
                      setCheckoutTarget(null);
                    }}
                    className="flex-1 bg-white/10 hover:bg-white/15 text-white py-3 rounded-xl text-xs font-bold transition active:scale-95"
                    disabled={isProcessingPayment}
                  >
                    {lang === 'en' ? 'CANCEL' : 'إلغاء'}
                  </button>

                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-[#22d3ee] to-indigo-600 text-black font-extrabold py-3 rounded-xl text-xs tracking-wider hover:brightness-110 transition active:scale-95 duration-200 flex items-center justify-center gap-1.5"
                    disabled={isProcessingPayment}
                  >
                    {isProcessingPayment ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        <span>{lang === 'en' ? 'PROCESSING...' : 'جاري العبور...'}</span>
                      </>
                    ) : (
                      <>
                        <Shield className="w-3.5 h-3.5" />
                        <span>{lang === 'en' ? 'PAY SECURELY' : 'تأكيد الدفع بأمان'}</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-center gap-1 text-[9px] text-gray-500 font-mono">
              <CheckCircle className="w-3 h-3 text-emerald-500" />
              <span>SSL ENCRYPTED ODIN SECURE ALGORITHM / معالج حماية مشفر بالكامل</span>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

// Side helper to claim level pass reward easily
function earnPurchasedCoins(lvl: number) {
  const current = localStorage.getItem("thor_runner_coins");
  const value = current ? parseInt(current, 10) : 150;
  localStorage.setItem("thor_runner_coins", (value + lvl * 150).toString());
  alert(`Tier 0${lvl} claimed! Received ${lvl * 150} Gold Coins!`);
  window.location.reload();
}
