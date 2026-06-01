/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import Phaser from "phaser";
import { generateGameTextures } from "../textures";
import { sound } from "../sound";
import { REALMS, Realm } from "../types";
import { Zap, Shield, Swords, Star, Heart, Flame, Volume2, VolumeX, Sparkles, Coins } from "lucide-react";

interface GameCanvasProps {
  startingRealmId: number;
  highScore: number;
  onUpdateHighScore: (score: number) => void;
  coins: number;
  onEarnCoins: (amount: number) => void;
  selectedSkinId: string;
  upgradeLevels: { [key: string]: number };
  onQuit: () => void;
}

export default function GameCanvas({ 
  startingRealmId, 
  highScore, 
  onUpdateHighScore, 
  coins,
  onEarnCoins,
  selectedSkinId,
  upgradeLevels,
  onQuit 
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  // Synchronized state with React for high fidelity HUD
  const [currentScore, setCurrentScore] = useState(0);
  const [currentHealth, setCurrentHealth] = useState(100);
  const [currentRealm, setCurrentRealm] = useState<Realm>(REALMS.find(r => r.id === startingRealmId) || REALMS[0]);
  const [specialCooldown, setSpecialCooldown] = useState(0); // 0 to 100%
  const [canSpecial, setCanSpecial] = useState(true);
  const [isGameOverState, setIsGameOverState] = useState(false);
  const [isMuted, setIsMuted] = useState(sound.isMuted());

  // Interactive Ad rewarded states simulating premium loops
  const [adWatching, setAdWatching] = useState(false);
  const [adTimeRemaining, setAdTimeRemaining] = useState(4);
  const [adRevivedOnce, setAdRevivedOnce] = useState(false);
  const [adCoinsDoubled, setAdCoinsDoubled] = useState(false);

  const handleWatchAdRevive = () => {
    sound.playLevelUp();
    setAdWatching(true);
    setAdTimeRemaining(4);
    
    const interval = setInterval(() => {
      setAdTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setAdWatching(false);
          setAdRevivedOnce(true);
          
          // Call Phaser scene to resuscitate
          if (gameRef.current) {
            const activeScene = gameRef.current.scene.getScene("ThorGameScene") as any;
            if (activeScene) {
              activeScene.revivePlayer();
            }
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleWatchAdDoubleCoins = () => {
    sound.playLevelUp();
    setAdWatching(true);
    setAdTimeRemaining(4);

    const interval = setInterval(() => {
      setAdTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setAdWatching(false);
          setAdCoinsDoubled(true);
          
          // Double score coins conversion payout
          const extra = Math.floor(currentScore / 10);
          if (extra > 0) {
            onEarnCoins(extra);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Handle Mute Button toggling
  const handleToggleMute = () => {
    const nextMuted = sound.toggleMute();
    setIsMuted(nextMuted);
  };

  useEffect(() => {
    if (!containerRef.current) return;

    // Get current dimensions
    const width = containerRef.current.clientWidth || window.innerWidth;
    const height = containerRef.current.clientHeight || 550;

    let score = 0;
    let health = 100;
    let realmIndex = startingRealmId - 1; // 0-based index
    let specialCooldownTimer = 0; // cooldown countdown in frames / ticks

    // Define Phaser Custom Scene
    class ThorGameScene extends Phaser.Scene {
      private player!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
      private groundGroup!: Phaser.Physics.Arcade.StaticGroup;
      private enemyGroup!: Phaser.Physics.Arcade.Group;
      private projectileGroup!: Phaser.Physics.Arcade.Group;
      private runeGroup!: Phaser.Physics.Arcade.Group;
      private starsBackground!: Phaser.GameObjects.Group;
      private nebulaBg!: Phaser.GameObjects.Graphics;
      private backgroundImage!: Phaser.GameObjects.Image;
      
      private isGameOver = false;
      private isBifrostTraveling = false;
      private runesCollectedInTravel = 0;
      private travelAnnounceText: Phaser.GameObjects.Text | null = null;
      private travelSubText: Phaser.GameObjects.Text | null = null;
      
      private nextEnemyTime = 0;
      private doubleJumpAvailable = true;
      private hitFlashCooldown = 0;
      private platformScrollSpeed = 6;

      constructor() {
        super("ThorGameScene");
      }

      preload() {
        // Run procedural vector generator
        generateGameTextures(this);

        // Load realistic movie-like generated backgrounds
        this.load.image("bg_asgard_real", "/src/assets/images/bg_asgard_1780314793279.png");
        this.load.image("bg_sakaar_real", "/src/assets/images/bg_sakaar_1780314815412.png");
        this.load.image("bg_wakanda_real", "/src/assets/images/bg_wakanda_1780314840054.png");
        this.load.image("bg_bifrost_real", "/src/assets/images/bg_bifrost_1780314860937.png");
      }

      create() {
        this.isGameOver = false;
        this.isBifrostTraveling = false;
        this.runesCollectedInTravel = 0;
        this.travelAnnounceText = null;
        this.travelSubText = null;
        score = 0;
        health = 100;
        realmIndex = startingRealmId - 1;
        
        setCurrentScore(0);
        setCurrentHealth(100);
        setCurrentRealm(REALMS[realmIndex]);
        setIsGameOverState(false);

        // Turn on procedural synth loop if possible
        sound.startMusic();

        const w = this.scale.width;
        const h = this.scale.height;

        // 1. Dynamic Space / Nebula Canvas Shader (Using a simple drawing loop or shape matrix)
        this.nebulaBg = this.add.graphics();
        this.redrawBackground();

        // 1.5 Cinematic Image Background Layer
        this.backgroundImage = this.add.image(w / 2, h / 2, "bg_asgard_real");
        this.backgroundImage.setDisplaySize(w, h);
        this.backgroundImage.setDepth(-10); // place deep in the background

        // 2. Sparkly Starry Backdrop
        this.starsBackground = this.add.group();
        for (let i = 0; i < 40; i++) {
          const starX = Phaser.Math.Between(0, w);
          const starY = Phaser.Math.Between(0, h - 120);
          const starPoint = this.add.circle(starX, starY, Phaser.Math.Between(1, 3), 0xffffff, Phaser.Math.FloatBetween(0.3, 0.95));
          this.starsBackground.add(starPoint);
        }

        // 3. Physical Static Ground Block (Modular runic platform structures)
        this.groundGroup = this.physics.add.staticGroup();
        this.buildRunicGround();

        // 4. Physical Player (Thor)
        const groundHeight = h - 60;
        this.player = this.physics.add.sprite(150, groundHeight - 90, "thor_run");
        this.player.setCollideWorldBounds(true);
        this.player.body.setGravityY(1400); // Heavy divine gravity
        this.player.setScale(1.4);

        // Apply skin custom visual tints dynamically
        if (selectedSkinId === "gladiator") {
          this.player.setTint(0xa5f3fc);
        } else if (selectedSkinId === "rune_king") {
          this.player.setTint(0xfef08a);
        } else {
          this.player.clearTint();
        }

        // Animations inside Phaser
        if (!this.anims.exists("thor_run_anim")) {
          this.anims.create({
            key: "thor_run_anim",
            frames: this.anims.generateFrameNumbers("thor_run", { start: 0, end: 3 }),
            frameRate: 11,
            repeat: -1
          });
        }
        this.player.play("thor_run_anim");

        // 5. Physics Collision Groups
        this.enemyGroup = this.physics.add.group();
        this.projectileGroup = this.physics.add.group();
        this.runeGroup = this.physics.add.group();

        // 6. Physics Colliders
        this.physics.add.collider(this.player, this.groundGroup, () => {
          this.doubleJumpAvailable = true;
          // Resume running play if on ground
          if (this.player.anims.currentAnim?.key !== "thor_run_anim" && !this.isGameOver) {
            this.player.play("thor_run_anim");
          }
        });

        this.physics.add.collider(this.enemyGroup, this.groundGroup);

        // Projectile meets Enemy -> Explosion and points!
        this.physics.add.overlap(this.projectileGroup, this.enemyGroup, (proj, enemy) => {
          const p = proj as Phaser.Physics.Arcade.Sprite;
          const e = enemy as Phaser.Physics.Arcade.Sprite;
          
          this.triggerExplosionEffect(e.x, e.y);
          p.destroy();
          e.destroy();
          sound.playHit();
          
          score += 25;
          setCurrentScore(score);
          this.checkRealmProgression();
        });

        // Player colliding with deadly forces
        this.physics.add.overlap(this.player, this.enemyGroup, (pObj, eObj) => {
          if (this.hitFlashCooldown > 0) return;
          
          const enemySprite = eObj as Phaser.Physics.Arcade.Sprite;
          this.triggerExplosionEffect(enemySprite.x, enemySprite.y);
          enemySprite.destroy();
          sound.playHit();

          // Camera rumble indicator
          this.cameras.main.shake(150, 0.015);
          
          // Odin-Force Shield level scales health damage reduction
          const shieldLevel = upgradeLevels.force_shield || 1;
          const damageTaken = Math.max(15 - (shieldLevel - 1) * 2.5, 4);
          health -= damageTaken;
          if (health < 0) health = 0;
          setCurrentHealth(health);

          // Player flash feedback
          this.player.setTint(0xef4444);
          this.hitFlashCooldown = 30; // flash for 30 frames

          if (health <= 0) {
            this.handlePlayerDefeat();
          }
        });

        // Player meets Rune -> Collect and check if travel should succeed
        this.physics.add.overlap(this.player, this.runeGroup, (play, runeObj) => {
          if (this.isGameOver) return;
          const rune = runeObj as Phaser.Physics.Arcade.Sprite;
          rune.destroy();
          sound.playLevelUp(); // lovely ding sound

          this.runesCollectedInTravel++;
          score += 15;
          setCurrentScore(score);

          // Collect 25 standard gold coins on cosmic travel rune!
          onEarnCoins(25);

          // Little splash effect
          this.triggerExplosionEffect(rune.x, rune.y);

          if (this.travelSubText) {
            this.travelSubText.setText(`Cosmic Runes Collected: ${this.runesCollectedInTravel} / 5\nجمع الرمل الكوني: ${this.runesCollectedInTravel} / 5`);
          }

          if (this.runesCollectedInTravel >= 5) {
            this.landOnNewRealm();
          }
        });

        // 7. Keyboard Input Hookups
        this.input.keyboard?.on("keydown-SPACE", () => this.thorJump());
        this.input.keyboard?.on("keydown-UP", () => this.thorJump());
        
        // Attack button
        this.input.keyboard?.on("keydown-ENTER", () => this.thorAttack());
        this.input.keyboard?.on("keydown-F", () => this.thorAttack());

        // Special Thunder strike
        this.input.keyboard?.on("keydown-SHIFT", () => this.thorTriggerSpecial());
        this.input.keyboard?.on("keydown-E", () => this.thorTriggerSpecial());

        // Click Screen Left vs Right controls
        this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
          if (pointer.y > h - 80 && pointer.x > w - 120) {
            // Avoid triggering dual jump when tapping UI buttons at bottom corner
            return;
          }
          if (pointer.x < w / 2) {
            this.thorJump();
          } else {
            this.thorAttack();
          }
        });
      }

      update(time: number) {
        if (this.isGameOver) return;

        const w = this.scale.width;
        const h = this.scale.height;

        // Process hit flashing tint recovery
        if (this.hitFlashCooldown > 0) {
          this.hitFlashCooldown--;
          if (this.hitFlashCooldown === 0) {
            this.player.clearTint();
          }
        }

        // Redraw star offsets for horizontal travel simulation
        this.starsBackground.getChildren().forEach((starObj) => {
          const star = starObj as Phaser.GameObjects.Arc;
          star.x -= this.platformScrollSpeed * 0.15;
          if (star.x < -10) {
            star.x = w + 10;
            star.y = Phaser.Math.Between(0, h - 120);
          }
        });

        // Handle procedural enemy or cosmic rune spawning
        if (time > this.nextEnemyTime) {
          if (this.isBifrostTraveling) {
            this.spawnCosmicRune();
            this.nextEnemyTime = time + Phaser.Math.Between(800, 1400); // Spawn runes faster in travel mode
          } else {
            this.spawnEnemyObstacle();
            // Adjust rate according to level
            const nextDelay = Phaser.Math.Between(1500 - realmIndex * 350, 3200 - realmIndex * 600);
            this.nextEnemyTime = time + Math.max(nextDelay, 900);
          }
        }

        // Cull any out-of-screen projectiles, lost enemies, or missed runes
        this.projectileGroup.getChildren().forEach((pObj) => {
          const p = pObj as Phaser.Physics.Arcade.Sprite;
          if (p.x > w + 50) p.destroy();
        });

        this.runeGroup.getChildren().forEach((rObj) => {
          const r = rObj as Phaser.Physics.Arcade.Sprite;
          if (r.x < -50) r.destroy();
        });

        this.enemyGroup.getChildren().forEach((eObj) => {
          const e = eObj as Phaser.Physics.Arcade.Sprite;
          if (e.x < -50) {
            e.destroy();
            // Score +5 for successfully dodging enemies
            if (!this.isBifrostTraveling) {
              score += 5;
              setCurrentScore(score);
              this.checkRealmProgression();
            }
          }
        });

        // Special Cooldown logic inside Phaser ticker (updates state once in a while)
        if (specialCooldownTimer > 0) {
          specialCooldownTimer--;
          const percentage = Math.round((1 - specialCooldownTimer / 300) * 100); // 300 frames cooldown
          setSpecialCooldown(percentage);
          if (specialCooldownTimer === 0) {
            setCanSpecial(true);
            setSpecialCooldown(100);
          }
        }
      }

      private redrawBackground() {
        const w = this.scale.width;
        const h = this.scale.height;
        const currentRealmData = REALMS[realmIndex];

        this.nebulaBg.clear();
        
        // Convert hex strings to color numbers safely
        const c1 = Phaser.Display.Color.HexStringToColor(currentRealmData.bgColor1).color;
        const c2 = Phaser.Display.Color.HexStringToColor(currentRealmData.bgColor2).color;

        // Create a beautiful sky vertical coordinate fade
        this.nebulaBg.fillGradientStyle(c1, c1, c2, c2, 1);
        this.nebulaBg.fillRect(0, 0, w, h);

        // Draw massive Bifrost energy highway at the bottom
        const bifrostColors = [0xef4444, 0xf59e0b, 0x10b981, 0x06b6d4, 0x6366f1, 0xec4899];
        bifrostColors.forEach((color, index) => {
          this.nebulaBg.fillStyle(color, 0.18 - index * 0.02);
          this.nebulaBg.fillRect(0, h - 55 + index * 6, w, 55);
        });

        // Update photographic background dynamically
        if (this.backgroundImage) {
          let targetTexture = "bg_asgard_real";
          if (currentRealmData.enemyType === "thanos_soldier") {
            targetTexture = "bg_sakaar_real";
          } else if (currentRealmData.enemyType === "hela_warrior") {
            targetTexture = "bg_wakanda_real";
          }
          this.backgroundImage.setTexture(targetTexture);
          this.backgroundImage.setDisplaySize(w, h);
        }
      }

      private buildRunicGround() {
        this.groundGroup.clear(true, true);
        const w = this.scale.width;
        const h = this.scale.height;
        const currentRealmData = REALMS[realmIndex];

        // Pick ground texture key depending on realm
        const textureKey = `ground_${currentRealmData.enemyType === "frost_giant" ? "asgard" : currentRealmData.enemyType === "thanos_soldier" ? "sakaar" : "wakanda"}`;

        // Create static blocks tiling across width
        const tileSize = 64;
        const tilesNeeded = Math.ceil(w / tileSize) + 1;

        for (let i = 0; i < tilesNeeded; i++) {
          const tile = this.groundGroup.create(i * tileSize + tileSize / 2, h - 24, textureKey);
          // Set custom physical properties
          tile.setDisplaySize(tileSize, 48);
          tile.refreshBody();
        }
      }

      private checkRealmProgression() {
        if (this.isBifrostTraveling) return;

        // Find if next realm is unlocked
        const nextRealmIdx = realmIndex + 1;
        if (nextRealmIdx < REALMS.length) {
          const nextRealm = REALMS[nextRealmIdx];
          if (score >= nextRealm.scoreRequired) {
            this.startBifrostTravelSequence();
          }
        }
      }

      private startBifrostTravelSequence() {
        this.isBifrostTraveling = true;
        this.runesCollectedInTravel = 0;

        sound.playThunder();

        const w = this.scale.width;
        const h = this.scale.height;

        // Dramatic jump visual effect
        this.cameras.main.flash(800, 255, 255, 255);
        this.cameras.main.shake(400, 0.02);

        // Transition background texture to Bifrost Wormhole Warp
        if (this.backgroundImage) {
          this.backgroundImage.setTexture("bg_bifrost_real");
          this.backgroundImage.setDisplaySize(w, h);
        }

        // Add traveling dialogue alert
        this.travelAnnounceText = this.add.text(
          w / 2,
          h / 3 - 35,
          "ENTERING THE BIFROST\nسفر عبر جسر البيفروست",
          {
            fontFamily: "system-ui, sans-serif",
            fontSize: "26px",
            color: "#fbbf24",
            fontStyle: "bold",
            align: "center",
            stroke: "#000000",
            strokeThickness: 5
          }
        ).setOrigin(0.5);

        this.travelSubText = this.add.text(
          w / 2,
          h / 3 + 35,
          `Collect 5 Cosmic Runes to stabilize Bifrost!\nاجمع 5 رموز رونية لتثبيت إحداثيات العبور!`,
          {
            fontFamily: "system-ui, sans-serif",
            fontSize: "15px",
            color: "#ffffff",
            fontStyle: "medium",
            align: "center",
            stroke: "#000000",
            strokeThickness: 4
          }
        ).setOrigin(0.5);

        // Slow glow tweening
        this.tweens.add({
          targets: [this.travelAnnounceText, this.travelSubText],
          alpha: { from: 1, to: 0.35 },
          yoyo: true,
          repeat: -1,
          duration: 900
        });

        // Destroy any active enemies
        this.enemyGroup.clear(true, true);

        // Hyper speed scrolling!
        this.platformScrollSpeed = 18;
      }

      private spawnCosmicRune() {
        if (this.isGameOver || !this.isBifrostTraveling) return;

        const w = this.scale.width;
        const h = this.scale.height;
        const rx = w + 50;
        const ry = Phaser.Math.Between(h - 220, h - 85);

        // Spawn a lovely golden spin relic
        const rune = this.runeGroup.create(rx, ry, "mjolnir");
        if (rune) {
          rune.setScale(0.9);
          rune.setTint(0xfacc15); // metallic gold
          rune.body.setAllowGravity(false);
          rune.setVelocityX(-290);
          
          // Add small bobbing tween
          this.tweens.add({
            targets: rune,
            y: rune.y + 25,
            duration: 600,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
          });
        }
      }

      private landOnNewRealm() {
        this.isBifrostTraveling = false;

        // Clean cosmic texts
        if (this.travelAnnounceText) {
          this.travelAnnounceText.destroy();
          this.travelAnnounceText = null;
        }
        if (this.travelSubText) {
          this.travelSubText.destroy();
          this.travelSubText = null;
        }

        this.runeGroup.clear(true, true);

        // Confirm level ascended!
        realmIndex++;
        const newRealm = REALMS[realmIndex];

        // Notify app state
        setCurrentRealm(newRealm);
        sound.playLevelUp();
        sound.playThunder();

        // Massive landing flash & rumble
        this.cameras.main.flash(950, 255, 255, 255);
        this.cameras.main.shake(550, 0.025);

        this.triggerExplosionEffect(this.player.x, this.player.y + 15);

        const landMsg = this.add.text(
          this.scale.width / 2,
          this.scale.height / 3,
          `LANDED: ${newRealm.nameEn}\nبسلامة: ${newRealm.nameAr}`,
          {
            fontFamily: "system-ui, sans-serif",
            fontSize: "30px",
            color: "#ffffff",
            fontStyle: "bold",
            align: "center",
            stroke: newRealm.groundColor,
            strokeThickness: 5
          }
        ).setOrigin(0.5);

        this.tweens.add({
          targets: landMsg,
          y: this.scale.height / 3 - 60,
          alpha: 0,
          delay: 1100,
          duration: 1700,
          onComplete: () => landMsg.destroy()
        });

        // Redraw standard backdrops
        this.redrawBackground();
        this.buildRunicGround();

        // Standard scrolling speed for new challenge rating
        this.platformScrollSpeed = 6 + realmIndex * 2;
        onUpdateHighScore(score);
      }

      private thorJump() {
        if (this.isGameOver) return;

        // Player body is touching down on platform
        if (this.player.body.touching.down) {
          this.player.setVelocityY(-580);
          sound.playJump();
          this.player.stop(); // stop running animation to play manual jump visuals
          this.player.setFrame(1);
          this.doubleJumpAvailable = true;
        } else if (this.doubleJumpAvailable) {
          // Double jump!
          this.player.setVelocityY(-540);
          sound.playJump();
          this.doubleJumpAvailable = false;
          
          // Roll spin aesthetic tween
          this.tweens.add({
            targets: this.player,
            angle: 360,
            duration: 350,
            onComplete: () => {
              if (this.player) this.player.angle = 0;
            }
          });
        }
      }

      private thorAttack() {
        if (this.isGameOver) return;

        const w = this.scale.width;
        const currentRealmData = REALMS[realmIndex];
        
        // Pick projectile style corresponding to Mjolnir (realm 1) vs Stormbreaker (realm 2 & 3)
        const projTexture = currentRealmData.enemyType === "frost_giant" ? "mjolnir" : "stormbreaker";

        // Spawn flying project of divine energy
        const startX = this.player.x + 30;
        const startY = this.player.y - 10;

        const proj = this.projectileGroup.create(startX, startY, projTexture);
        if (proj) {
          const speedLevel = upgradeLevels.lightning_speed || 1;
          const speedMultiplier = 650 + (speedLevel - 1) * 85; 
          const projectileScale = 0.85 + (speedLevel - 1) * 0.08;

          proj.setScale(projectileScale);
          proj.body.setAllowGravity(false);
          proj.setVelocityX(speedMultiplier);
          proj.setAngularVelocity(750); // Spinning aesthetics
          sound.playThrow();
        }
      }

      public thorTriggerSpecial() {
        if (!canSpecial || this.isGameOver) return;

        setCanSpecial(false);
        setSpecialCooldown(0);
        specialCooldownTimer = 300; // 5 seconds of cooldown tracking at 60fps

        // Extreme thunder VFX
        this.cameras.main.shake(500, 0.035);
        this.cameras.main.flash(200, 14, 165, 233); // Cyber blue lightning flash
        sound.playThunder();

        // Screen bolt graphic line
        const w = this.scale.width;
        const h = this.scale.height;
        const lightningBolt = this.add.graphics();
        lightningBolt.lineStyle(6, 0xffffff);
        lightningBolt.fillStyle(0x38bdf8, 0.45);
        
        // Procedural bolt path
        lightningBolt.beginPath();
        let currY = 0;
        let currX = this.player.x + 200;
        lightningBolt.moveTo(currX, currY);
        while (currY < h) {
          currY += 40;
          currX += Phaser.Math.Between(-35, 35);
          lightningBolt.lineTo(currX, currY);
        }
        lightningBolt.strokePath();

        // Glow aura around block
        this.tweens.add({
          targets: lightningBolt,
          alpha: 0,
          duration: 400,
          onComplete: () => lightningBolt.destroy()
        });

        // Kill all active enemies on screen
        let hitCount = 0;
        this.enemyGroup.getChildren().forEach((enemyObj) => {
          const enemy = enemyObj as Phaser.Physics.Arcade.Sprite;
          if (enemy.active && enemy.x < w) {
            enemy.destroy();
            this.triggerExplosionEffect(enemy.x, enemy.y);
            hitCount++;
          }
        });

        if (hitCount > 0) {
          score += hitCount * 15;
          setCurrentScore(score);
          this.checkRealmProgression();
        }
      }

      private spawnEnemyObstacle() {
        if (this.isGameOver) return;

        const w = this.scale.width;
        const h = this.scale.height;
        const currentRealmData = REALMS[realmIndex];

        const x = w + 50;
        const groundLevelY = h - 75;

        // Variety of height triggers (e.g. flying beasts vs bottom obstacles)
        const isFlying = Phaser.Math.Between(0, 10) > 4;
        const spawnY = isFlying ? groundLevelY - Phaser.Math.Between(70, 170) : groundLevelY;

        const enemy = this.enemyGroup.create(startXLayout(x), spawnY, currentRealmData.enemyType);
        if (enemy) {
          enemy.setScale(0.9);
          enemy.body.setAllowGravity(false);
          
          // Speed scale based on score/realm
          const enemySpeed = -220 - (realmIndex * 40) - Phaser.Math.Between(0, 80);
          enemy.setVelocityX(enemySpeed);

          // Add simple movement tweaks to flying vs ground enemies
          if (isFlying) {
            // Sinusoidal floating animation path
            this.tweens.add({
              targets: enemy,
              y: enemy.y + 40,
              duration: 1100,
              yoyo: true,
              repeat: -1,
              ease: "Sine.easeInOut"
            });
          }
        }

        function startXLayout(offset: number) {
          return offset;
        }
      }

      private triggerExplosionEffect(x: number, y: number) {
        // Emit dynamic geometric particle sparks
        const sparkCount = 8;
        const currentRealmData = REALMS[realmIndex];
        const sparkColor = Phaser.Display.Color.HexStringToColor(currentRealmData.groundColor).color;

        for (let i = 0; i < sparkCount; i++) {
          const spark = this.add.circle(x, y, Phaser.Math.Between(2, 5), sparkColor);
          const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
          const speed = Phaser.Math.FloatBetween(110, 250);

          this.physics.add.existing(spark);
          const sparkBody = spark.body as Phaser.Physics.Arcade.Body;
          sparkBody.setAllowGravity(false);
          sparkBody.setVelocity(Math.cos(angle) * speed, Math.sin(angle) * speed);

          // Fade spark
          this.tweens.add({
            targets: spark,
            alpha: 0,
            scale: 0.1,
            duration: 450,
            onComplete: () => spark.destroy()
          });
        }
      }

      private handlePlayerDefeat() {
        this.isGameOver = true;
        setIsGameOverState(true);
        sound.playGameOver();
        sound.stopMusic();

        this.physics.pause();
        this.player.setTint(0xef4444);
        this.player.stop();

        // Shake and flash
        this.cameras.main.shake(600, 0.04);
        
        // Award earned coins proportional to score! (1 coin per 10 points)
        const scoreCoins = Math.floor(score / 10);
        if (scoreCoins > 0) {
          onEarnCoins(scoreCoins);
        }

        onUpdateHighScore(score);
      }

      public revivePlayer() {
        this.isGameOver = false;
        health = 50; 
        setCurrentHealth(50);
        setIsGameOverState(false);
        this.physics.resume();
        this.player.clearTint();
        
        // Reapply skin tint
        if (selectedSkinId === "gladiator") {
          this.player.setTint(0xa5f3fc);
        } else if (selectedSkinId === "rune_king") {
          this.player.setTint(0xfef08a);
        }

        this.player.play("thor_run_anim");
        sound.startMusic();
      }
    }

    // Phaser Engine Init Block
    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: "phaser-container",
      width: width,
      height: height,
      transparent: false,
      backgroundColor: "#06040a",
      physics: {
        default: "arcade",
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false
        }
      },
      scene: [ThorGameScene]
    };

    const phaserInstance = new Phaser.Game(config);
    gameRef.current = phaserInstance;

    // Resize Observer to keep game frame fully responsive
    const resizeObserver = new ResizeObserver((entries) => {
      if (!phaserInstance || !containerRef.current) return;
      const target = entries[0];
      if (target) {
        const resizeWidth = containerRef.current.clientWidth;
        const resizeHeight = containerRef.current.clientHeight || 550;
        phaserInstance.scale.resize(resizeWidth, resizeHeight);
      }
    });
    
    resizeObserver.observe(containerRef.current);

    // Initial load mute sync
    sound.toggleMute(); // toggle back to preserve current active status
    sound.toggleMute(); 

    return () => {
      resizeObserver.disconnect();
      sound.stopMusic();
      if (phaserInstance) {
        phaserInstance.destroy(true);
      }
    };
  }, [startingRealmId]);

  // Special Lightning triggers
  const handleTriggerSpecial = () => {
    if (!gameRef.current || !canSpecial || isGameOverState) return;
    const activeScene = gameRef.current.scene.getScene("ThorGameScene") as any;
    if (activeScene && typeof activeScene.thorTriggerSpecial === "function") {
      activeScene.thorTriggerSpecial();
    }
  };

  // Restart trigger
  const handleRestart = () => {
    if (!gameRef.current) return;
    const activeScene = gameRef.current.scene.getScene("ThorGameScene") as any;
    if (activeScene) {
      setIsGameOverState(false);
      activeScene.scene.restart();
    }
  };

  return (
    <div className="w-full h-screen bg-[#06040a] relative overflow-hidden flex flex-col justify-between select-none">
      
      {/* RICH FULL-HUD GAME OVERLAY */}
      <div className="absolute top-0 inset-x-0 z-20 p-4 pointer-events-none flex flex-col gap-2">
        <div className="flex justify-between items-start">
          {/* LEFT PANEL: HEARTS, HEALTHBAR AND SCORE */}
          <div className="bg-black/45 backdrop-blur-md rounded-2xl p-4 border border-white/5 flex flex-col gap-2 min-w-[200px] shadow-lg shadow-black/40">
            {/* Score */}
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400 animate-pulse" />
              <div>
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block font-mono leading-none">SCORE / النقاط</span>
                <span className="text-2xl font-black font-mono tracking-tight text-white leading-none">{currentScore}</span>
              </div>
            </div>

            {/* Health container */}
            <div className="mt-1">
              <div className="flex justify-between items-center text-xs font-semibold mb-1 font-mono text-gray-400">
                <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> HP</span>
                <span>{currentHealth}%</span>
              </div>
              <div className="w-full h-3 bg-red-950/40 rounded-full border border-red-500/30 overflow-hidden p-px">
                <div 
                  className="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${currentHealth}%` }}
                />
              </div>
            </div>
          </div>

          {/* RIGHT PANEL: WEAPON, REAM NAME */}
          <div className="bg-black/45 backdrop-blur-md rounded-2xl p-4 border border-white/5 flex flex-col items-end gap-1 text-right shadow-lg shadow-black/40">
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#fbbf24] font-mono">ACTIVE REALM / رتبة المملكة</span>
            <h2 className="text-xl font-bold tracking-wide text-white uppercase flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: currentRealm.groundColor }} />
              {currentRealm.nameEn}
            </h2>
            <div className="text-xs text-slate-300 mt-1 flex items-center gap-1.5 px-2 py-1 bg-white/5 rounded">
              <Swords className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>{currentRealm.weaponEn}</span>
            </div>
          </div>
        </div>

        {/* CONTROLLER HEADS UP (MUTE AND QUIT PRESERVING PROGRESS) */}
        <div className="flex gap-2 justify-end pointer-events-auto mt-1">
          <button
            onClick={handleToggleMute}
            className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition duration-200 active:scale-95 ${
              isMuted 
                ? "bg-red-950/40 border-red-500/40 text-red-400" 
                : "bg-black/60 border-white/10 text-[#38bdf8]"
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button 
            onClick={onQuit}
            className="px-4 py-2 bg-red-950/45 border border-red-500/40 hover:bg-red-900/40 text-red-100 rounded-xl text-xs font-bold transition duration-200 active:scale-95"
          >
            QUIT / خروج
          </button>
        </div>
      </div>

      {/* CORE CANVAS ELEMENT - RESIZES AUTOMATICALLY */}
      <div 
        id="phaser-container" 
        ref={containerRef} 
        className="w-full flex-grow relative overflow-hidden" 
      />

      {/* BOTTOM TOUCH ZONE / ACTION PANEL */}
      <div className="absolute bottom-6 inset-x-6 z-20 flex justify-between items-end pointer-events-none">
        
        {/* MOBILE CONTROLS INSTRUCTIONS Overlay (Left side) */}
        <div className="bg-black/55 backdrop-blur-md rounded-xl p-3 border border-white/5 text-gray-400 text-[10px] leading-relaxed max-w-xs shadow-md">
          <div className="font-bold text-[#22d3ee] mb-1 font-mono uppercase">Controls / أزرار التحكّم:</div>
          <div>📱 <span className="text-white">Left Side Tap</span>: Jump / Jump twice to spin</div>
          <div>📱 <span className="text-white">Right Side Tap</span>: Throw Weapon</div>
          <div className="hidden md:block">💻 <span className="text-white">Keyboard</span>: Space/Up (Jump), Enter/F (Weapon), Shift/E (Bolt)</div>
        </div>

        {/* SPECIAL THUNDER BOLT BUTTON (Bottom-Right) */}
        <button
          onClick={handleTriggerSpecial}
          disabled={!canSpecial || isGameOverState}
          className={`pointer-events-auto relative w-20 h-20 rounded-full flex flex-col justify-center items-center font-bold border-4 transition-all duration-300 shadow-[0_0_20px_var(--button-glow)] ${
            canSpecial && !isGameOverState
              ? "bg-gradient-to-b from-[#22d3ee] to-[#0369a1] border-white text-white active:scale-90 scale-100 cursor-pointer [--button-glow:rgba(34,211,238,0.5)]"
              : "bg-slate-900 border-slate-700 text-slate-500 opacity-60 cursor-not-allowed [--button-glow:transparent]"
          }`}
        >
          {/* Radial Loading Arc when cooling down */}
          {!canSpecial && (
            <div className="absolute inset-0 border-4 border-dashed border-[#0284c7] rounded-full animate-spin opacity-45" />
          )}
          <Zap className={`w-8 h-8 ${canSpecial && !isGameOverState ? "animate-pulse" : ""}`} />
          <span className="text-[9px] mt-0.5 tracking-wider uppercase font-mono">
            {canSpecial ? "BOLT / صاعقة" : `${specialCooldown}%`}
          </span>
        </button>
      </div>

      {/* GAME OVER SCREEN OVERLAY (REACT EXCLUSIVITY - NO ALERTS!) */}
      {isGameOverState && (
        <div className="absolute inset-0 z-45 bg-[#0a0715]/95 flex flex-col items-center justify-center p-6 text-center backdrop-blur-md">
          <div className="max-w-md w-full bg-black/60 border border-red-500/20 rounded-3xl p-6 shadow-2xl flex flex-col items-center gap-5 relative overflow-hidden">
            
            {/* Red alert edge */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-red-600 shadow-[0_0_15px_#dc2626]" />

            <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500 animate-pulse">
              <Flame className="w-7 h-7" />
            </div>

            <div>
              <h2 className="text-2xl font-black text-white tracking-wider font-mono">
                DEFEATED IN BATTLE
              </h2>
              <p className="text-[#fbbf24] text-md font-bold mt-1">
                سقطت في ساحة القتال!
              </p>
              <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto leading-relaxed">
                The forces of Loki or Hela prevailed. You collected <span className="text-amber-400 font-bold">🪙 {Math.floor(currentScore / 10)} Coins</span>.
              </p>
            </div>

            {/* RESULTS ROW */}
            <div className="w-full bg-white/5 rounded-2xl border border-white/5 p-4 grid grid-cols-2 gap-4 text-center font-mono">
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">FINAL SCORE / النقاط</span>
                <span className="text-2xl font-black text-white">{currentScore}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wider block">RECORD / الرقم القياسي</span>
                <span className="text-2xl font-black text-[#fbbf24]">{Math.max(highScore, currentScore)}</span>
              </div>
            </div>

            {/* INTEGRATED GAME MONETIZATION SIMULATOR CHANNELS (REWARDED ADS) */}
            <div className="w-full space-y-2 py-1">
              
              {/* Channel 1: Rewarded Video Ad Revive */}
              {!adRevivedOnce ? (
                <button
                  onClick={handleWatchAdRevive}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-[#fbbf24] hover:from-amber-500 text-black text-xs font-black rounded-xl tracking-wider active:scale-95 transition flex justify-center items-center gap-2 shadow-[0_0_15px_rgba(251,191,36,0.3)]"
                >
                  <Sparkles className="w-4 h-4 text-black animate-spin" />
                  <span>WATCH AD TO REVIVE (50% HP) / إحياء بمشاهدة إعلان</span>
                </button>
              ) : (
                <div className="w-full py-2.5 bg-white/5 rounded-xl text-[10px] text-gray-500 font-bold border border-white/5 text-center">
                  ⚠️ AD REVIVE USED THIS RUN / تم استخدام جولة الإحياء المجاني
                </div>
              )}

              {/* Channel 2: Watch Ad to Double Earned Coins */}
              {!adCoinsDoubled ? (
                <button
                  onClick={handleWatchAdDoubleCoins}
                  className="w-full py-2 bg-[#22d3ee]/20 hover:bg-[#22d3ee]/30 text-[#22d3ee] border border-[#22d3ee]/30 text-xs font-bold rounded-xl active:scale-95 transition flex justify-center items-center gap-2"
                >
                  <Coins className="w-4 h-4 text-[#22d3ee]" />
                  <span>WATCH AD TO DOUBLE GOLD COINS / شاهد لمضاعفة الذهب المكتسب</span>
                </button>
              ) : (
                <div className="w-full py-2 bg-emerald-500/10 text-emerald-400 font-bold text-[10px] rounded-xl border border-emerald-500/30 text-center">
                  🪙 COINS CONVERSION DOUBLED! (+ {Math.floor(currentScore / 10)} Gold)
                </div>
              )}
            </div>

            {/* ACTION FOOTERS */}
            <div className="flex flex-col gap-2 w-full">
              <button
                onClick={handleRestart}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold tracking-wider text-xs rounded-xl transition duration-200 active:scale-95"
              >
                RE-ENTER BATTLE / إعادة القتال
              </button>
              <button
                onClick={onQuit}
                className="w-full py-3 bg-white/5 border border-white/10 text-gray-300 font-semibold text-xs hover:text-white rounded-xl transition duration-200 active:scale-95"
              >
                RETURN TO MENU / القائمة الرئيسية
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AD STREAMING IMMERSIVE MODAL OVERLAY */}
      {adWatching && (
        <div className="fixed inset-0 z-50 bg-[#020108] flex flex-col items-center justify-center p-6 text-center select-none font-sans">
          
          {/* Simulated HD Mobile Banner */}
          <div className="max-w-sm w-full bg-[#0c0a1a] border border-cyan-500/40 p-6 rounded-3xl shadow-[0_0_50px_rgba(6,182,212,0.4)] flex flex-col items-center gap-5">
            <span className="bg-cyan-500/20 text-[#22d3ee] font-mono text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse border border-cyan-500/30">
              COMMERCIAL ADS SPONSORSHIP
            </span>

            {/* Moving lightning spinner logo */}
            <div className="w-20 h-20 bg-gradient-to-tr from-cyan-400 to-indigo-600 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg animate-bounce">
              ⚡
            </div>

            <div>
              <h3 className="font-extrabold text-white text-md">
                VALKYRIE ONLINE SPONSORS
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Earning actual revenue through programmatic AdMob bids.
              </p>
            </div>

            {/* Glowing progress line */}
            <div className="w-full h-2.5 bg-slate-900 border border-white/5 rounded-full overflow-hidden relative">
              <div 
                className="bg-gradient-to-r from-cyan-400 to-emerald-400 h-full transition-all duration-1000 ease-linear"
                style={{ width: `${(4 - adTimeRemaining) * 25}%` }}
              />
            </div>

            <div className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5 bg-amber-950/20 py-1.5 px-4 rounded-xl border border-amber-500/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              <span>CLAIM REWARD IN: <strong className="text-sm font-black">{adTimeRemaining}s</strong></span>
            </div>

            <p className="text-[10px] text-gray-500 max-w-xs leading-relaxed">
              *Real monetization strategy simulation: In actual deployment, AdMob/Unity SDK handles this video play to credit USD yields to your developer vault.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
