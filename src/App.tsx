/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import MainMenu from "./components/MainMenu";
import GameCanvas from "./components/GameCanvas";
import { GameState, REALMS, GAME_SKINS, GameSkin } from "./types";
import { sound } from "./sound";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  
  // Game highscore state
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem("thor_runner_high_score");
    return saved ? parseInt(saved, 10) : 0;
  });

  // Cosmic Gold/Coins State
  const [coins, setCoins] = useState<number>(() => {
    const saved = localStorage.getItem("thor_runner_coins");
    return saved ? parseInt(saved, 10) : 150; // Give 150 starting coins as welcome gift
  });

  // Skins unlocked and active config
  const [selectedSkinId, setSelectedSkinId] = useState<string>(() => {
    return localStorage.getItem("thor_runner_active_skin") || "classic";
  });

  const [ownedSkins, setOwnedSkins] = useState<string[]>(() => {
    const saved = localStorage.getItem("thor_runner_owned_skins");
    return saved ? JSON.parse(saved) : ["classic"];
  });

  // Weapon Upgrade levels config
  const [upgradeLevels, setUpgradeLevels] = useState<{ [key: string]: number }>(() => {
    const saved = localStorage.getItem("thor_runner_upgrades");
    return saved ? JSON.parse(saved) : { lightning_speed: 1, force_shield: 1 };
  });

  // Royal Pass State
  const [royalPassPremium, setRoyalPassPremium] = useState<boolean>(() => {
    return localStorage.getItem("thor_runner_premium_pass") === "true";
  });

  // VIP Status indicating dynamic commercial simulator activation
  const [vipUnlocked, setVipUnlocked] = useState<boolean>(() => {
    return localStorage.getItem("thor_runner_vip") === "true";
  });

  const [startingRealmId, setStartingRealmId] = useState<number>(1);

  // Auto calculate highest completed/unlocked realm based on high score
  const getHighestUnlockedRealm = () => {
    let unl = 1;
    if (highScore >= 500) unl = 3;
    else if (highScore >= 200) unl = 2;
    return unl;
  };

  const updateHighScore = (score: number) => {
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem("thor_runner_high_score", score.toString());
    }
  };

  // Give coins when gold is earned inside the gameplay
  const earnCoins = (amount: number) => {
    setCoins((pending) => {
      const nextCoins = pending + amount;
      localStorage.setItem("thor_runner_coins", nextCoins.toString());
      return nextCoins;
    });
  };

  const handleStartGame = (realmId: number) => {
    setStartingRealmId(realmId);
    setGameState(GameState.PLAYING);
  };

  return (
    <div className="w-full h-screen bg-[#06040a] relative overflow-hidden">
      <AnimatePresence mode="wait">
        {gameState === GameState.MENU ? (
          <motion.div
            key="menu"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 0.35, ease: "easeInOut" }}
            className="w-full h-full"
          >
            <MainMenu
              onStartGame={handleStartGame}
              highScore={highScore}
              highestCompletedRealm={getHighestUnlockedRealm()}
              coins={coins}
              setCoins={setCoins}
              selectedSkinId={selectedSkinId}
              setSelectedSkinId={setSelectedSkinId}
              ownedSkins={ownedSkins}
              setOwnedSkins={setOwnedSkins}
              upgradeLevels={upgradeLevels}
              setUpgradeLevels={setUpgradeLevels}
              royalPassPremium={royalPassPremium}
              setRoyalPassPremium={setRoyalPassPremium}
              vipUnlocked={vipUnlocked}
              setVipUnlocked={setVipUnlocked}
            />
          </motion.div>
        ) : (
          <motion.div
            key="game"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="w-full h-full"
          >
            <GameCanvas
              startingRealmId={startingRealmId}
              highScore={highScore}
              onUpdateHighScore={updateHighScore}
              coins={coins}
              onEarnCoins={earnCoins}
              selectedSkinId={selectedSkinId}
              upgradeLevels={upgradeLevels}
              onQuit={() => setGameState(GameState.MENU)}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

