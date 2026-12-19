// Vozes (parâmetros de pitch/rate para a Web Speech API) e paletas de cor
// por personagem — centralizado aqui para reaproveitar entre cenas.

export const VOICES = {
  narrador: { pitch: 1.0, rate: 0.95 },
  noe: { pitch: 0.75, rate: 0.85 },
  noemi: { pitch: 1.15, rate: 0.95 },
  jafe: { pitch: 1.3, rate: 1.1 },
  zeca: { pitch: 1.25, rate: 1.15 },
  gira: { pitch: 0.95, rate: 0.9 },
  luz: { pitch: 0.65, rate: 0.8 },
};

export const PALETTE = {
  noe: { bodyColor: '#8B5E34', headColor: '#D9A066', accentColor: '#C0392B', beard: true },
  noemi: { bodyColor: '#D9A441', headColor: '#D9A066', accentColor: '#1F9E89', headwear: 'scarf' },
  jafe: { bodyColor: '#3E6D9C', headColor: '#D9A066', accentColor: '#2B2B2B', headwear: 'hair' },
};

export const SPEAKER_LABELS = {
  narrador: 'Narrador',
  noe: 'Noé',
  noemi: 'Noemi',
  jafe: 'Jafé',
  zeca: 'Zeca (zebra)',
  gira: 'Gira (girafa)',
  luz: 'A Luz',
};
