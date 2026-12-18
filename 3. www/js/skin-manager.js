export const SKINS = [
  { id: 'crimson', name: 'Crimson', body: '#ff4757', accent: '#ffa502' },
  { id: 'cyber', name: 'Cyber', body: '#1e90ff', accent: '#00f5d4' },
  { id: 'jade', name: 'Jade', body: '#2ed573', accent: '#eccc68' }
];

export class SkinManager {
  constructor() {
    this.key = 'pixel_fighter_skin';
    this.currentId = localStorage.getItem(this.key) || SKINS[0].id;
  }

  getSkin() {
    return SKINS.find(s => s.id === this.currentId) || SKINS[0];
  }

  cycleSkin() {
    const idx = SKINS.findIndex(s => s.id === this.currentId);
    const next = SKINS[(idx + 1) % SKINS.length];
    this.currentId = next.id;
    localStorage.setItem(this.key, next.id);
    return next;
  }
}
