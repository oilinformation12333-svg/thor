/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import Phaser from "phaser";

export function generateGameTextures(scene: Phaser.Scene) {
  // 1. Generate MJOLNIR (Gold and Blue glowing hammer)
  if (!scene.textures.exists("mjolnir")) {
    const canvas = scene.textures.createCanvas("mjolnir", 48, 48);
    const ctx = canvas.context;
    
    // Outer glow
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#38bdf8";

    // Hammer handle (wooden brown)
    ctx.fillStyle = "#854d0e";
    ctx.fillRect(21, 24, 6, 20);

    // Leather wrap bands
    ctx.fillStyle = "#451a03";
    ctx.fillRect(21, 30, 6, 3);
    ctx.fillRect(21, 38, 6, 3);

    // Metallic head
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.rect(10, 8, 28, 16);
    ctx.fill();

    // Steel highlights
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(10, 8, 28, 4);
    ctx.fillRect(10, 16, 28, 2);

    // Beveled edges
    ctx.fillStyle = "#475569";
    ctx.fillRect(8, 12, 2, 8);
    ctx.fillRect(38, 12, 2, 8);

    // Runic lightning inscription (Blue)
    ctx.strokeStyle = "#0ea5e9";
    ctx.lineWidth = 2;
    ctx.shadowColor = "#0284c7";
    ctx.beginPath();
    ctx.moveTo(18, 16);
    ctx.lineTo(24, 12);
    ctx.lineTo(22, 20);
    ctx.lineTo(28, 16);
    ctx.stroke();

    canvas.refresh();
  }

  // 2. Generate STORMBREAKER (Giant axe with wooden shaft and bright blue cosmic blade)
  if (!scene.textures.exists("stormbreaker")) {
    const canvas = scene.textures.createCanvas("stormbreaker", 56, 56);
    const ctx = canvas.context;

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#06b6d4";

    // Handle (Groot's curved branch handle)
    ctx.strokeStyle = "#7c2d12";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, 46);
    ctx.lineTo(46, 10);
    ctx.stroke();

    // Hammer back (thick steel block on side)
    ctx.fillStyle = "#64748b";
    ctx.fillRect(32, 16, 12, 12);
    ctx.fillStyle = "#cbd5e1";
    ctx.fillRect(34, 18, 8, 4);

    // Huge glowing axe blade (Asymmetrical)
    ctx.fillStyle = "#22d3ee";
    ctx.beginPath();
    ctx.moveTo(28, 8);
    ctx.quadraticCurveTo(12, 6, 10, 20);
    ctx.quadraticCurveTo(15, 24, 28, 26);
    ctx.lineTo(28, 8);
    ctx.fill();

    // Sharp edge highlights
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(10, 20);
    ctx.quadraticCurveTo(12, 6, 28, 8);
    ctx.stroke();

    // Lightning discharge crack
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(18, 15);
    ctx.lineTo(26, 19);
    ctx.lineTo(32, 14);
    ctx.stroke();

    canvas.refresh();
  }

  // 3. Generate THOR PLAYER (Winged Helmet, Crimson Cape, Blue/Indigo armor)
  if (!scene.textures.exists("thor_run")) {
    const canvasElement = document.createElement("canvas");
    canvasElement.width = 128;
    canvasElement.height = 64;
    const ctx = canvasElement.getContext("2d");

    if (ctx) {
      // Draw 4 frame animations of running Thor
      for (let f = 0; f < 4; f++) {
        const ox = f * 32;

        ctx.save();
        // Translate to frame origin
        ctx.translate(ox, 0);

        // Subtle atmospheric motion offsets for wings and cape running effect
        const runOffset = Math.sin(f * (Math.PI / 2)) * 3;

        // 1. Cape (crimson flowing backwards with linear shadow gradient)
        const capeGrad = ctx.createLinearGradient(6, 25, 1, 55);
        capeGrad.addColorStop(0, "#dc2626");
        capeGrad.addColorStop(1, "#5b0707");
        ctx.fillStyle = capeGrad;
        ctx.beginPath();
        ctx.moveTo(6, 25);
        ctx.quadraticCurveTo(0 - runOffset, 35, 1, 55);
        ctx.lineTo(15, 48);
        ctx.lineTo(16, 25);
        ctx.closePath();
        ctx.fill();

        // Cape trim highlights
        ctx.fillStyle = "#ef4444";
        ctx.beginPath();
        ctx.moveTo(1, 30);
        ctx.lineTo(10, 48);
        ctx.lineTo(12, 25);
        ctx.fill();

        // 2. Head & Helmet (winged metallic head + Viking beard)
        ctx.fillStyle = "#ffedd5"; // Photorealistic skin tones
        ctx.beginPath();
        ctx.arc(16, 14, 6.5, 0, Math.PI * 2);
        ctx.fill();

        // Beard (Golden blond beard)
        ctx.fillStyle = "#d97706";
        ctx.fillRect(12, 15, 8, 4);

        // Hair (long golden blonde Viking hair)
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.moveTo(10, 14);
        ctx.quadraticCurveTo(5, 20, 10, 28);
        ctx.lineTo(19, 24);
        ctx.lineTo(18, 14);
        ctx.closePath();
        ctx.fill();

        // Polished Silver/Iron Helmet dome with shiny light highlights
        const helmetGrad = ctx.createLinearGradient(16, 6, 16, 15);
        helmetGrad.addColorStop(0, "#cbd5e1");
        helmetGrad.addColorStop(1, "#475569");
        ctx.fillStyle = helmetGrad;
        ctx.beginPath();
        ctx.arc(16, 12, 6, Math.PI, 0);
        ctx.fill();

        // Helmet Wing Left
        ctx.fillStyle = "#f8fafc";
        ctx.beginPath();
        ctx.moveTo(11, 11);
        ctx.lineTo(4, 3 + runOffset);
        ctx.lineTo(9, 13);
        ctx.closePath();
        ctx.fill();

        // Helmet Wing Right
        ctx.fillStyle = "#94a3b8";
        ctx.beginPath();
        ctx.moveTo(21, 11);
        ctx.lineTo(28, 3 + runOffset);
        ctx.lineTo(23, 13);
        ctx.closePath();
        ctx.fill();

        // Glowing cyan lightning eyes (Ragnarok power mode)
        ctx.fillStyle = "#67e8f9";
        ctx.shadowColor = "#06b6d4";
        ctx.shadowBlur = 4;
        ctx.fillRect(16, 12, 2, 1.5);
        ctx.shadowBlur = 0; // reset shadow

        // 3. Body Armor (Blue-gray metallic chest plate with glowing runic circles)
        const armorGrad = ctx.createLinearGradient(10, 20, 22, 38);
        armorGrad.addColorStop(0, "#1e3a8a");
        armorGrad.addColorStop(1, "#030712");
        ctx.fillStyle = armorGrad;
        ctx.fillRect(10, 20, 12, 18);

        // Runic Circles/Chest Discs (glowing sky blue)
        ctx.fillStyle = "#38bdf8";
        ctx.beginPath();
        ctx.arc(13, 24, 1.8, 0, Math.PI * 2);
        ctx.arc(19, 24, 1.8, 0, Math.PI * 2);
        ctx.arc(13, 30, 2.0, 0, Math.PI * 2);
        ctx.arc(19, 30, 2.0, 0, Math.PI * 2);
        ctx.fill();

        // Gold Belt
        ctx.fillStyle = "#fbbf24";
        ctx.fillRect(9, 36, 14, 4);

        // 4. Arms (glowing metallic bracers)
        ctx.fillStyle = "#ffedd5"; // Skin
        ctx.fillRect(8, 22, 3, 10);
        ctx.fillRect(21, 22, 3, 10);
        // Steel Bracers
        ctx.fillStyle = "#94a3b8";
        ctx.fillRect(8, 25, 3, 5);
        ctx.fillRect(21, 25, 3, 5);

        // 5. Legs (Left and Right swinging)
        const leftLegOffset = (f === 0 || f === 2) ? -5 : 4;
        const rightLegOffset = (f === 1 || f === 3) ? -5 : 4;

        // Left leg
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(11 + leftLegOffset / 2, 40, 4, 12);
        // Gold Boot
        ctx.fillStyle = "#b45309";
        ctx.fillRect(10 + leftLegOffset / 2, 50, 6, 4);

        // Right leg
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(17 + rightLegOffset / 2, 40, 4, 12);
        // Gold Boot
        ctx.fillStyle = "#b45309";
        ctx.fillRect(16 + rightLegOffset / 2, 50, 6, 4);

        ctx.restore();
      }
    }

    scene.textures.addSpriteSheet("thor_run", canvasElement as any, {
      frameWidth: 32,
      frameHeight: 64
    });
  }

  // 4. Generate FROST GIANT (Ice spikes, neon icy blue orb with glowing red runic eyes)
  if (!scene.textures.exists("frost_giant")) {
    const canvas = scene.textures.createCanvas("frost_giant", 48, 48);
    const ctx = canvas.context;

    ctx.shadowBlur = 10;
    ctx.shadowColor = "#67e8f9";

    // Draw ice spiked core
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 3;
    ctx.fillStyle = "#0891b2";
    
    // Spiky outline
    ctx.beginPath();
    const spikes = 10;
    const outerRadius = 20;
    const innerRadius = 12;
    const cx = 24;
    const cy = 24;
    let rot = (Math.PI / 2) * 3;
    const step = Math.PI / spikes;

    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      let x = cx + Math.cos(rot) * outerRadius;
      let y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing snowy highlights
    ctx.fillStyle = "#ecfeff";
    ctx.beginPath();
    ctx.arc(20, 20, 4, 0, Math.PI * 2);
    ctx.fill();

    // Red Angry Eyes (Frost Giant fury)
    ctx.fillStyle = "#ef4444";
    ctx.shadowColor = "#f87171";
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(15, 23);
    ctx.lineTo(21, 25);
    ctx.lineTo(20, 26);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(33, 23);
    ctx.lineTo(27, 25);
    ctx.lineTo(28, 26);
    ctx.closePath();
    ctx.fill();

    canvas.refresh();
  }

  // 5. Generate THANOS SOLDIER / OUTRIDER (Four glowing neon red spikes, obsidian core, angry violet face)
  if (!scene.textures.exists("thanos_soldier")) {
    const canvas = scene.textures.createCanvas("thanos_soldier", 48, 48);
    const ctx = canvas.context;

    ctx.shadowBlur = 12;
    ctx.shadowColor = "#ef4444";

    // Dark obsidian biological shell
    ctx.fillStyle = "#110c14";
    ctx.strokeStyle = "#b91c1c";
    ctx.lineWidth = 3;
    
    ctx.beginPath();
    ctx.arc(24, 24, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 4 sharp back pincers/horns protruding
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 4;
    // Pincer 1
    ctx.beginPath();
    ctx.moveTo(12, 12);
    ctx.quadraticCurveTo(8, 2, 4, 10);
    ctx.stroke();
    // Pincer 2
    ctx.beginPath();
    ctx.moveTo(36, 12);
    ctx.quadraticCurveTo(40, 2, 44, 10);
    ctx.stroke();
    // Pincer 3
    ctx.beginPath();
    ctx.moveTo(10, 32);
    ctx.quadraticCurveTo(4, 40, 2, 30);
    ctx.stroke();
    // Pincer 4
    ctx.beginPath();
    ctx.moveTo(38, 32);
    ctx.quadraticCurveTo(44, 40, 46, 30);
    ctx.stroke();

    // Glowing alien eye visor (Purple/Gold)
    ctx.fillStyle = "#fbbf24";
    ctx.shadowBlur = 8;
    ctx.shadowColor = "#fbbf24";
    ctx.fillRect(17, 21, 14, 3);

    // Glowing organic cracks
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(20, 28, 8, 2);

    canvas.refresh();
  }

  // 6. Generate HELA SHADOW / OUTRIDER LORD (Thorny green obsidian skull, emerald fire eyes)
  if (!scene.textures.exists("hela_warrior")) {
    const canvas = scene.textures.createCanvas("hela_warrior", 52, 52);
    const ctx = canvas.context;

    ctx.shadowBlur = 15;
    ctx.shadowColor = "#10b981";

    // Sinister emerald core
    ctx.fillStyle = "#022c22";
    ctx.strokeStyle = "#10b981";
    ctx.lineWidth = 4;

    ctx.beginPath();
    ctx.moveTo(26, 6);
    ctx.lineTo(44, 20);
    ctx.lineTo(38, 42);
    ctx.lineTo(14, 42);
    ctx.lineTo(8, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thorny green crowns (Hela's helm spikes)
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    
    // Left crown spike
    ctx.beginPath();
    ctx.moveTo(14, 15);
    ctx.lineTo(2, 6);
    ctx.lineTo(17, 21);
    ctx.stroke();

    // Right crown spike
    ctx.beginPath();
    ctx.moveTo(38, 15);
    ctx.lineTo(50, 6);
    ctx.lineTo(35, 21);
    ctx.stroke();

    // Center sharp horn
    ctx.beginPath();
    ctx.moveTo(26, 6);
    ctx.lineTo(26, -4);
    ctx.stroke();

    // Green glowing ghostly eyes
    ctx.fillStyle = "#a7f3d0";
    ctx.shadowColor = "#34d399";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(19, 26, 3, 0, Math.PI * 2);
    ctx.arc(33, 26, 3, 0, Math.PI * 2);
    ctx.fill();

    canvas.refresh();
  }

  // 7. Generate RUNIC STONE PLATFORM (Norse golden ruin brick textures)
  if (!scene.textures.exists("ground_asgard")) {
    const canvas = scene.textures.createCanvas("ground_asgard", 64, 64);
    const ctx = canvas.context;

    // Stone background
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 64, 64);

    // Golden runic trim at the top
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(0, 0, 64, 6);

    // Engraving borders
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, 64, 64);

    // Golden norse knot pattern overlay
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, 32);
    ctx.lineTo(24, 16);
    ctx.lineTo(40, 48);
    ctx.lineTo(56, 32);
    ctx.stroke();

    ctx.strokeStyle = "#b45309";
    ctx.beginPath();
    ctx.moveTo(8, 48);
    ctx.lineTo(32, 24);
    ctx.lineTo(56, 48);
    ctx.stroke();

    // Glowing sky-blue power nodes (representing bifrost stone circuitry)
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.arc(16, 24, 3, 0, Math.PI * 2);
    ctx.arc(48, 24, 3, 0, Math.PI * 2);
    ctx.fill();

    canvas.refresh();
  }

  // 8. Generate SAKAAR FUTURE CRADLE GROUND (Dark hazardous waste cyberpunk style)
  if (!scene.textures.exists("ground_sakaar")) {
    const canvas = scene.textures.createCanvas("ground_sakaar", 64, 64);
    const ctx = canvas.context;

    // Dark titanium
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, 64, 64);

    // Pulsing acid neon green edge
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(0, 0, 64, 5);

    // Hazard lines (yellow and black stripes)
    ctx.fillStyle = "#451a03";
    ctx.fillRect(0, 5, 64, 10);
    ctx.fillStyle = "#fbbf24";
    for (let x = 0; x < 64; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 5);
      ctx.lineTo(x + 10, 15);
      ctx.lineTo(x + 6, 15);
      ctx.lineTo(x - 4, 5);
      ctx.closePath();
      ctx.fill();
    }

    // Technology panels
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 20, 56, 40);
    ctx.beginPath();
    ctx.moveTo(32, 20);
    ctx.lineTo(32, 60);
    ctx.stroke();

    canvas.refresh();
  }

  // 9. Generate WAKANDA VIBRANIUM GROUND (Midnight dark violet vibranium alloy)
  if (!scene.textures.exists("ground_wakanda")) {
    const canvas = scene.textures.createCanvas("ground_wakanda", 64, 64);
    const ctx = canvas.context;

    // Vibranium violet metal
    ctx.fillStyle = "#2e1065";
    ctx.fillRect(0, 0, 64, 64);

    // Bright neon purple energy trace at top
    ctx.fillStyle = "#c084fc";
    ctx.fillRect(0, 0, 64, 6);

    // Geometric pattern mapping
    ctx.strokeStyle = "#a855f7";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    // Wakandan triangle chevron markings
    for (let cx = 0; cx < 64; cx += 16) {
      ctx.moveTo(cx, 12);
      ctx.lineTo(cx + 8, 30);
      ctx.lineTo(cx + 16, 12);
      
      ctx.moveTo(cx, 50);
      ctx.lineTo(cx + 8, 32);
      ctx.lineTo(cx + 16, 50);
    }
    ctx.stroke();

    // Electric purple nodes
    ctx.fillStyle = "#e879f9";
    ctx.beginPath();
    ctx.arc(8, 31, 2.5, 0, Math.PI * 2);
    ctx.arc(24, 31, 2.5, 0, Math.PI * 2);
    ctx.arc(40, 31, 2.5, 0, Math.PI * 2);
    ctx.arc(56, 31, 2.5, 0, Math.PI * 2);
    ctx.fill();

    canvas.refresh();
  }
}
