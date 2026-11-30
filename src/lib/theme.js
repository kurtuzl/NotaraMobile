// Colors used across the app.
export const C = {
  bg: '#EEF2FB',
  surface: '#FFFFFF',
  ink: '#1D2130',
  ink2: '#4A5064',
  ink3: '#8A90A3',
  line: '#E3E6EE',
  soft: '#F3F4F8',
  accent: '#3B5BDB',
  danger: '#E5484D',
  dangerSoft: '#FDE8E8',
};

// Note colors: bg = card fill, border = thick outline, line = divider, chip = tag fill.
export const NOTE_COLORS = {
  white:    { label: 'Snow',     bg: '#FFFFFF', border: '#FFFFFF', line: '#E7E8EE', chip: '#F1F2F6', ink: '#1D2130' },
  rose:     { label: 'Rose',     bg: '#FDE8F1', border: '#F58C84', line: '#F0C7D6', chip: '#F8D6E3', ink: '#2B1D24' },
  sky:      { label: 'Sky',      bg: '#E3F2FB', border: '#7FC9EA', line: '#C2E0EF', chip: '#D0E7F3', ink: '#182833' },
  mint:     { label: 'Mint',     bg: '#E6F3E8', border: '#88C596', line: '#C5E2CB', chip: '#D3EADB', ink: '#18291D' },
  lemon:    { label: 'Lemon',    bg: '#FDF8D6', border: '#F3E48A', line: '#EEE2A2', chip: '#F6EDBB', ink: '#2C2716' },
  lavender: { label: 'Lavender', bg: '#F9E0F6', border: '#CC8EDB', line: '#ECC5EA', chip: '#F1CFEE', ink: '#2A1A2C' },
  peach:    { label: 'Peach',    bg: '#FAF1E3', border: '#EBD6B2', line: '#EADCC4', chip: '#F2E6D1', ink: '#2C2418' },
  indigo:   { label: 'Indigo',   bg: '#A9B8F1', border: '#32489B', line: '#889AE0', chip: '#97A8EA', ink: '#121C45' },
};

export const COLOR_KEYS = Object.keys(NOTE_COLORS);

export const noteColor = key => NOTE_COLORS[key] || NOTE_COLORS.white;

/** Outline for a color dot; white gets a gray ring so it is visible on white panels. */
export const swatchBorder = key => (key === 'white' ? '#D5D8E0' : NOTE_COLORS[key].border);
