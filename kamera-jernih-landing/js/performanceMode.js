// ==================== MODE HEMAT & PERFORMA PERANGKAT ====================

export class PerformanceManager {
  constructor() {
    this.mode = 'normal'; // normal | hemat
    this.fps = 60;
    this.particleCount = 60;
    this.effectQuality = 'high';
    this.previewScale = 1;
    this._frames = 0;
    this._t0 = performance.now();
    this._measureId = null;
  }

  init() {
    // Deteksi hardware
    const hw = navigator.hardwareConcurrency || 4;
    const mem = navigator.deviceMemory || 4;
    const isMobile = /iPad|iPhone|iPod|Android/.test(navigator.userAgent);

    if (hw <= 4 || mem <= 4 || isMobile) {
      this.setMode('hemat');
    }

    // Mulai pengukuran FPS
    this._measureId = requestAnimationFrame(this._measureFPS.bind(this));

    // Deteksi baterai (jika ada)
    if (navigator.getBattery) {
      navigator.getBattery().then((battery) => {
        if (battery.level < 0.2 || !battery.charging) {
          this.setMode('hemat');
        }
        battery.addEventListener('levelchange', () => {
          if (battery.level < 0.2 && !battery.charging) this.setMode('hemat');
        });
      });
    }

    // Pause saat tab tidak aktif
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        this.pause();
      } else {
        this.resume();
      }
    });
  }

  _measureFPS() {
    this._frames++;
    const now = performance.now();
    if (now - this._t0 >= 1000) {
      this.fps = Math.round((this._frames * 1000) / (now - this._t0));
      this._frames = 0;
      this._t0 = now;
      if (this.fps < 20 && this.mode === 'normal') {
        this.setMode('hemat');
      }
      this._measureId = requestAnimationFrame(this._measureFPS.bind(this));
    }
  }

  setMode(mode) {
    this.mode = mode;
    if (mode === 'hemat') {
      this.particleCount = 20;
      this.effectQuality = 'low';
      this.previewScale = 0.5;
      document.body.classList.add('perf-hemat');
    } else {
      this.particleCount = 60;
      this.effectQuality = 'high';
      this.previewScale = 1;
      document.body.classList.remove('perf-hemat');
    }
    window.dispatchEvent(new CustomEvent('perfModeChange', { detail: { mode: this.mode } }));
  }

  pause() {
    if (this._measureId) cancelAnimationFrame(this._measureId);
  }

  resume() {
    this._measureId = requestAnimationFrame(this._measureFPS.bind(this));
  }

  getParticleCount() {
    return this.particleCount;
  }

  getEffectQuality() {
    return this.effectQuality;
  }

  getPreviewScale() {
    return this.previewScale;
  }

  isHemat() {
    return this.mode === 'hemat';
  }
}

export const perfManager = new PerformanceManager();
