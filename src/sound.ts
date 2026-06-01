/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;
  private musicInterval: any = null;
  private currentSeqStep = 0;
  private musicVolumeNode: GainNode | null = null;
  private globalGainNode: GainNode | null = null;

  constructor() {
    // Lazy initialisation on first interaction
  }

  private init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.globalGainNode = this.ctx.createGain();
      this.globalGainNode.gain.setValueAtTime(this.muted ? 0 : 0.6, this.ctx.currentTime);
      this.globalGainNode.connect(this.ctx.destination);
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  public toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.globalGainNode && this.ctx) {
      this.globalGainNode.gain.setValueAtTime(this.muted ? 0 : 0.6, this.ctx.currentTime);
    }
    return this.muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public playJump() {
    this.init();
    if (!this.ctx || this.muted) return;
    
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(180, t);
    osc.frequency.exponentialRampToValueAtTime(550, t + 0.15);
    
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.15);
    
    osc.connect(gain);
    gain.connect(this.globalGainNode || this.ctx.destination);
    
    osc.start(t);
    osc.stop(t + 0.16);
  }

  public playThrow() {
    this.init();
    if (!this.ctx || this.muted) return;
    
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "triangle";
    osc.frequency.setValueAtTime(400, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + 0.2);
    
    // Whirring hammer effect (vibrato)
    const vibrato = this.ctx.createOscillator();
    const vibratoGain = this.ctx.createGain();
    vibrato.frequency.setValueAtTime(25, t);
    vibratoGain.gain.setValueAtTime(45, t);
    vibrato.connect(vibratoGain);
    vibratoGain.connect(osc.frequency);
    
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.2);
    
    osc.connect(gain);
    gain.connect(this.globalGainNode || this.ctx.destination);
    
    vibrato.start(t);
    osc.start(t);
    
    vibrato.stop(t + 0.2);
    osc.stop(t + 0.2);
  }

  public playHit() {
    this.init();
    if (!this.ctx || this.muted) return;
    
    const t = this.ctx.currentTime;
    
    // Explosive metal sound (low pitch + white noise feel)
    const osc = this.ctx.createOscillator();
    const noiseOsc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, t);
    osc.frequency.linearRampToValueAtTime(30, t + 0.12);
    
    noiseOsc.type = "square";
    noiseOsc.frequency.setValueAtTime(240, t);
    noiseOsc.frequency.setValueAtTime(480, t + 0.04);
    noiseOsc.frequency.setValueAtTime(90, t + 0.08);
    
    gain.gain.setValueAtTime(0.25, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.12);
    
    osc.connect(gain);
    noiseOsc.connect(gain);
    gain.connect(this.globalGainNode || this.ctx.destination);
    
    osc.start(t);
    noiseOsc.start(t);
    
    osc.stop(t + 0.12);
    noiseOsc.stop(t + 0.12);
  }

  public playThunder() {
    this.init();
    if (!this.ctx || this.muted) return;
    
    const t = this.ctx.currentTime;
    
    // Bass rumble
    const rumble = this.ctx.createOscillator();
    const rumbleGain = this.ctx.createGain();
    rumble.type = "sawtooth";
    rumble.frequency.setValueAtTime(65, t);
    rumble.frequency.exponentialRampToValueAtTime(25, t + 0.6);
    rumbleGain.gain.setValueAtTime(0.4, t);
    rumbleGain.gain.exponentialRampToValueAtTime(0.01, t + 0.65);
    
    // High-pitched electricity crackle
    const crackle = this.ctx.createOscillator();
    const crackleGain = this.ctx.createGain();
    crackle.type = "square";
    crackle.frequency.setValueAtTime(2000, t);
    crackleGain.gain.setValueAtTime(0.15, t);
    crackleGain.gain.setValueAtTime(0, t + 0.05);
    crackleGain.gain.setValueAtTime(0.18, t + 0.08);
    crackleGain.gain.setValueAtTime(0, t + 0.12);
    crackleGain.gain.setValueAtTime(0.1, t + 0.16);
    crackleGain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    
    rumble.connect(rumbleGain);
    crackle.connect(crackleGain);
    
    rumbleGain.connect(this.globalGainNode || this.ctx.destination);
    crackleGain.connect(this.globalGainNode || this.ctx.destination);
    
    rumble.start(t);
    crackle.start(t);
    
    rumble.stop(t + 0.7);
    crackle.stop(t + 0.7);
  }

  public playLevelUp() {
    this.init();
    if (!this.ctx || this.muted) return;
    
    const t = this.ctx.currentTime;
    const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // Beautiful C Major ascending arpeggio
    
    freqs.forEach((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      const gain = this.ctx!.createGain();
      
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t + idx * 0.08);
      
      gain.gain.setValueAtTime(0, t);
      gain.gain.setValueAtTime(0.12, t + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.08 + 0.25);
      
      osc.connect(gain);
      gain.connect(this.globalGainNode || this.ctx!.destination);
      
      osc.start(t + idx * 0.08);
      osc.stop(t + idx * 0.08 + 0.3);
    });
  }

  public playGameOver() {
    this.init();
    if (!this.ctx || this.muted) return;
    
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.linearRampToValueAtTime(40, t + 0.8);
    
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.82);
    
    osc.connect(gain);
    gain.connect(this.globalGainNode || this.ctx.destination);
    
    osc.start(t);
    osc.stop(t + 0.85);
  }

  public startMusic() {
    this.init();
    if (!this.ctx) return;
    if (this.musicInterval) return;

    this.musicVolumeNode = this.ctx.createGain();
    this.musicVolumeNode.gain.setValueAtTime(0.08, this.ctx.currentTime); // Low background volume
    this.musicVolumeNode.connect(this.globalGainNode || this.ctx.destination);

    const bassNotes = [55, 55, 65.41, 65.41, 73.42, 73.42, 65.41, 110]; // A1, C2, D2, A2 vibes
    const melodyNotes = [220, 261.63, 293.66, 329.63, 392.00, 440];

    let lastBeatTime = this.ctx.currentTime;
    
    const playSequencerStep = () => {
      if (!this.ctx || this.muted || !this.musicVolumeNode) return;
      const t = this.ctx.currentTime;
      
      // Keep beat tightly scheduled
      // Play a heavy bass pulse representing Thor marching
      const oscBass = this.ctx.createOscillator();
      const gainBass = this.ctx.createGain();
      oscBass.type = "sawtooth";
      oscBass.frequency.setValueAtTime(bassNotes[this.currentSeqStep % bassNotes.length], t);
      
      gainBass.gain.setValueAtTime(0.15, t);
      gainBass.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      
      oscBass.connect(gainBass);
      gainBass.connect(this.musicVolumeNode);
      oscBass.start(t);
      oscBass.stop(t + 0.25);
      
      // Play a soaring lead note occasionally to represent Asgard grandeur
      if (this.currentSeqStep % 4 === 1 || this.currentSeqStep % 16 === 12) {
        const oscLead = this.ctx.createOscillator();
        const gainLead = this.ctx.createGain();
        oscLead.type = "sine";
        
        const melIdx = (this.currentSeqStep * 3) % melodyNotes.length;
        oscLead.frequency.setValueAtTime(melodyNotes[melIdx], t);
        
        gainLead.gain.setValueAtTime(0.08, t);
        gainLead.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
        
        oscLead.connect(gainLead);
        gainLead.connect(this.musicVolumeNode);
        oscLead.start(t);
        oscLead.stop(t + 0.5);
      }
      
      this.currentSeqStep++;
    };

    // run sequencer every 250ms (120 BPM sixteenth/eighth notes)
    this.musicInterval = setInterval(playSequencerStep, 250);
  }

  public stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.musicVolumeNode) {
      this.musicVolumeNode.disconnect();
      this.musicVolumeNode = null;
    }
  }
}

export const sound = new SoundSynthesizer();
