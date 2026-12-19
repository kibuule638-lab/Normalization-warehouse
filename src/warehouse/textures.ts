import * as THREE from 'three';

/**
 * Generates all 2D textures procedurally via HTML5 Canvas so the app runs 100% offline
 * with zero external network or asset dependencies.
 */
export class ProceduralTextureLibrary {
  private maxAnisotropy: number;
  private cache = new Map<string, THREE.CanvasTexture>();

  constructor(maxAnisotropy = 4) {
    this.maxAnisotropy = Math.min(maxAnisotropy, 8);
  }

  private register(key: string, canvas: HTMLCanvasElement, repeat = false): THREE.CanvasTexture {
    const existing = this.cache.get(key);
    if (existing) return existing;
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    if (repeat) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
    }
    tex.needsUpdate = true;
    this.cache.set(key, tex);
    return tex;
  }

  getFloorGridTexture(darkMode: boolean): THREE.CanvasTexture {
    const key = `floor-${darkMode ? 'dark' : 'light'}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = darkMode ? '#141b29' : '#e8edf3';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle concrete speckle
    for (let i = 0; i < 600; i++) {
      const x = (i * 97) % 512;
      const y = (i * 193) % 512;
      ctx.fillStyle = darkMode ? 'rgba(255,255,255,0.025)' : 'rgba(15,23,42,0.03)';
      ctx.fillRect(x, y, 2, 2);
    }

    // Tile lines
    ctx.strokeStyle = darkMode ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.18)';
    ctx.lineWidth = 2;
    for (let p = 0; p <= 512; p += 128) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 512);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(512, p);
      ctx.stroke();
    }

    const tex = this.register(key, canvas, true);
    tex.repeat.set(14, 14);
    return tex;
  }

  getContactShadowTexture(): THREE.CanvasTexture {
    const key = 'contact-shadow';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 10, 64, 64, 62);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.16)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    return this.register(key, canvas, false);
  }

  getShelfSignTexture(
    tableName: string,
    rowCount: number,
    status: 'normal' | 'warning' | 'fixed',
    darkMode: boolean,
  ): THREE.CanvasTexture {
    const key = `sign-${tableName}-${rowCount}-${status}-${darkMode ? 'd' : 'l'}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    // Backing panel
    ctx.fillStyle = darkMode ? '#0f172a' : '#1e293b';
    ctx.fillRect(0, 0, 512, 128);

    // Accent strip
    const accent =
      status === 'warning' ? '#f59e0b' : status === 'fixed' ? '#10b981' : '#38bdf8';
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 14, 128);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, 504, 120);

    // Title
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 40px system-ui, -apple-system, Segoe UI, sans-serif';
    ctx.textBaseline = 'middle';
    const displayTitle = tableName.length > 22 ? `${tableName.slice(0, 20)}...` : tableName;
    ctx.fillText(displayTitle, 32, 48);

    // Subtitle: row count
    ctx.fillStyle = accent;
    ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(`TABLE · ${rowCount} ${rowCount === 1 ? 'ROW' : 'ROWS'}`, 32, 94);

    return this.register(key, canvas, false);
  }

  getGoldKeyPlateTexture(pkLabels: string[]): THREE.CanvasTexture {
    const label = pkLabels.length > 0 ? pkLabels.join(' + ') : 'NO KEY YET';
    const key = `pk-${label}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const ctx = canvas.getContext('2d')!;

    // Brushed gold gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 112);
    grad.addColorStop(0, '#fcd34d');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(1, '#d97706');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 112);

    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 6;
    ctx.strokeRect(5, 5, 502, 102);

    // Key glyph icon on left
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(46, 56, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(62, 56);
    ctx.lineTo(100, 56);
    ctx.lineTo(100, 70);
    ctx.moveTo(86, 56);
    ctx.lineTo(86, 68);
    ctx.stroke();

    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 20px ui-monospace, SFMono-Regular, monospace';
    ctx.fillText('PRIMARY KEY', 118, 36);

    ctx.font = 'bold 30px system-ui, -apple-system, Segoe UI, sans-serif';
    const truncated = label.length > 24 ? `${label.slice(0, 22)}..` : label;
    ctx.fillText(truncated, 118, 76);

    return this.register(key, canvas, false);
  }

  getCrateLabelTexture(
    attrName: string,
    role: 'pk' | 'fk' | 'normal' | 'problem' | 'fixed',
  ): THREE.CanvasTexture {
    const key = `crate-${attrName}-${role}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    const bgMap = {
      pk: '#fef3c7',
      fk: '#dbeafe',
      normal: '#f1f5f9',
      problem: '#ffedd5',
      fixed: '#d1fae5',
    };
    const borderMap = {
      pk: '#d97706',
      fk: '#2563eb',
      normal: '#0d9488',
      problem: '#ea580c',
      fixed: '#059669',
    };
    const tagMap = {
      pk: 'PK · KEY',
      fk: 'FK · LINK',
      normal: 'COLUMN',
      problem: 'UNPACK!',
      fixed: 'ATOMIC',
    };

    ctx.fillStyle = bgMap[role];
    ctx.fillRect(0, 0, 256, 160);

    ctx.fillStyle = borderMap[role];
    ctx.fillRect(0, 0, 256, 38);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px ui-monospace, SFMono-Regular, monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText(tagMap[role], 14, 20);

    ctx.strokeStyle = borderMap[role];
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 154);

    // Main attribute label
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    const fontSize = attrName.length > 13 ? 25 : attrName.length > 10 ? 30 : 34;
    ctx.font = `bold ${fontSize}px system-ui, -apple-system, Segoe UI, sans-serif`;
    ctx.fillText(attrName, 128, 102);

    return this.register(key, canvas, false);
  }

  getRowBoxTexture(label: string, variant: 'clean' | 'duplicate' | 'problem' | 'linked'): THREE.CanvasTexture {
    const safeLabel = label.slice(0, 16);
    const key = `rowbox-${safeLabel}-${variant}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;

    const bg =
      variant === 'duplicate'
        ? '#fee2e2'
        : variant === 'problem'
          ? '#ffedd5'
          : variant === 'linked'
            ? '#dcfce7'
            : '#e2e8f0';
    const border =
      variant === 'duplicate'
        ? '#dc2626'
        : variant === 'problem'
          ? '#ea580c'
          : variant === 'linked'
            ? '#16a34a'
            : '#475569';

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 160, 64);
    ctx.strokeStyle = border;
    ctx.lineWidth = 5;
    ctx.strokeRect(2, 2, 156, 60);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(safeLabel, 80, 34);

    return this.register(key, canvas, false);
  }

  dispose(): void {
    this.cache.forEach((tex) => tex.dispose());
    this.cache.clear();
  }
}
