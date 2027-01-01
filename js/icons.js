// Biểu tượng vẽ tay bằng SVG
export const FOOD = {
  dua: '<path d="M14 12L10 3l8 5 3-7 3 7 7-5-4 9Z" fill="#a9bfe4"/><ellipse cx="20" cy="25" rx="11" ry="13" fill="#d9b98c"/><path d="M11 20l16 14M11 30l16-14M15 14l15 14" stroke="#a88978" stroke-width="2"/>',
  chuoi: '<path d="M4 20h32q-2 15-16 15T4 20Z" fill="#8faee2"/><circle cx="14" cy="16" r="8" fill="#fdf3dc" stroke="#e6cf9e" stroke-width="3"/><circle cx="26" cy="16" r="8" fill="#fdf3dc" stroke="#e6cf9e" stroke-width="3"/><path d="M4 20h32" stroke="#f6f0e4" stroke-width="3"/>',
  suachua: '<path d="M8 12h24l-4 24H12Z" fill="#fff" stroke="#a9bfe4" stroke-width="2"/><rect x="6" y="8" width="28" height="6" rx="3" fill="#8faee2"/><circle cx="20" cy="24" r="5" fill="#e288a5"/>',
  bap: '<ellipse cx="20" cy="18" rx="8" ry="15" fill="#ecd9a6"/><path d="M20 37Q6 30 9 16q8 6 11 21 3-15 11-21 3 14-11 21Z" fill="#b9a2dc"/>',
  khoai: '<path d="M5 25C5 14 16 6 27 7c9 1 11 9 6 15C27 30 5 38 5 25Z" fill="#b77b9a"/><path d="M11 23q5-8 13-10" stroke="#e3b3c9" stroke-width="3" fill="none" stroke-linecap="round"/>'
};
export const SCENE = {
  sang: '<path d="M14 62q0-22 18-24 6-20 28-18 24 2 24 28 0 14-10 22-6 5-7 12-3 10-14 8" fill="#fbdcc6" stroke="#8a6a5c" stroke-width="4" transform="translate(-2 2)"/><path d="M38 52q2-14 16-14 12 1 12 14 0 7-8 11-4 3-4 8" fill="none" stroke="#8a6a5c" stroke-width="5" stroke-linecap="round"/><path d="M8 30l12 7M4 50h13M10 70l11-6" stroke="#3f74d8" stroke-width="6" stroke-linecap="round"/>',
  anh: '<path d="M30 26l6-10h28l6 10Z" fill="#6079ae"/><rect x="8" y="24" width="84" height="58" rx="14" fill="#8faee2"/><circle cx="50" cy="53" r="21" fill="#f6f0e4"/><circle cx="50" cy="53" r="14" fill="#4d3d5c"/><circle cx="45" cy="47" r="4" fill="#fff"/><circle cx="80" cy="36" r="5" fill="#e0708f"/>',
  den: '<path d="M26 100q0-32 24-32t24 32Z" fill="#f2b1c6"/><circle cx="50" cy="44" r="25" fill="#7d5545"/><circle cx="22" cy="40" r="10" fill="#7d5545"/><circle cx="78" cy="40" r="10" fill="#7d5545"/><path d="M29 78l6-26M71 78l-6-26" stroke="#fbdcc6" stroke-width="10" stroke-linecap="round"/><path d="M78 18q10-8 14 2t-8 12M84 40v1" stroke="#3f74d8" stroke-width="5" fill="none" stroke-linecap="round"/>',
  mua: '<path d="M28 58a19 19 0 0 1 2-38 25 25 0 0 1 46 6 17 17 0 0 1-2 32Z" fill="#a9bfe4"/><path d="M30 68l-6 18M46 68l-7 24M62 68l-6 18M77 68l-7 22" stroke="#3f74d8" stroke-width="6" stroke-linecap="round"/>',
  dien: '<path d="M50 8a29 29 0 0 1 16 53q-4 4-4 11H38q0-7-4-11A29 29 0 0 1 50 8Z" fill="#8d86ad"/><rect x="38" y="76" width="24" height="7" rx="3" fill="#4d3d5c"/><rect x="42" y="86" width="16" height="6" rx="3" fill="#4d3d5c"/><path d="M14 90L86 12" stroke="#e0457c" stroke-width="8" stroke-linecap="round"/>'
};
// Bàn tay giữ (xả được) và bàn tay nhấc lên (nhịn)
export const HAND = {
  an: '<circle cx="17" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2.500"/><path d="M14 14v14l-4-3q-3-1-4 2l8 9h13q4-5 3-13 0-3-3-3-2 0-3 1 0-3-3-3-2 0-3 1 0-2-1-2v-3q0-2.500-1.500-2.500T14 14Z" fill="currentColor"/>',
  nguy: '<path d="M11 20V11q0-2 2-2t2 2V7q0-2 2-2t2 2V6q0-2 2-2t2 2v3q0-2 2-2t2 2v13l3-4q3-2 4 1l-6 11q-3 5-9 5-8 0-8-9Z" fill="currentColor"/><path d="M5 35L35 5" stroke="#cf3a6d" stroke-width="7"/><path d="M5 35L35 5" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/>',
  cho: '<circle cx="20" cy="20" r="14" fill="none" stroke="currentColor" stroke-width="4"/><path d="M20 12v9l6 4" stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round"/>',
  thuong: '<circle cx="20" cy="20" r="15" fill="none" stroke="currentColor" stroke-width="3"/><path d="M12 24q8-10 16 0" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>'
};
HAND.sap = HAND.nguy.replace('#cf3a6d', '#fbd7e3');
export const heart = gone => `<svg viewBox="0 0 40 40" class="${gone ? 'gone' : ''}"><path d="M20 35C4 24 3 10 12 8q6-1 8 5 2-6 8-5c9 2 8 16-8 27Z" fill="${gone ? '#ffffffb0' : '#e0708f'}"/></svg>`;
export const star = on => `<svg viewBox="0 0 40 40"><path d="M20 4l5 11 12 1.500-9 8 2.500 12L20 30.500 9.500 36.500l2.500-12-9-8L15 15Z" fill="${on ? '#8faee2' : '#e4dcea'}" stroke="${on ? '#5f7fbd' : '#d3c9dd'}" stroke-width="2" stroke-linejoin="round"/></svg>`;
export const cloud = on => `<svg viewBox="0 0 24 24"><path d="M6.500 18a4.500 4.500 0 0 1 .3-9 6 6 0 0 1 11 1.200A4 4 0 0 1 18 18Z" fill="${on ? '#a98fd3' : '#e6dff0'}"/></svg>`;
