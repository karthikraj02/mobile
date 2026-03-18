export const C = {
  bg0:  '#07071a',
  bg1:  '#0e0e24',
  bg2:  '#15152e',
  bg3:  '#1e1e3c',
  bdr:  '#272750',
  bdrHi:'#3e3e72',
  acc:  '#7b6fff',
  accD: 'rgba(123,111,255,0.14)',
  grn:  '#00dfa8',
  grnD: 'rgba(0,223,168,0.12)',
  amb:  '#ffb340',
  ambD: 'rgba(255,179,64,0.12)',
  red:  '#ff4d6d',
  redD: 'rgba(255,77,109,0.12)',
  t0:   '#eeeeff',
  t1:   '#9898c8',
  t2:   '#55558a',
};

export const S = {
  // reusable style objects
  flex1:     { flex: 1 },
  row:       { flexDirection: 'row', alignItems: 'center' },
  center:    { alignItems: 'center', justifyContent: 'center' },
  card: {
    backgroundColor: '#0e0e24',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#272750',
  },
  badge: (bg, color) => ({
    backgroundColor: bg, paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 100, flexDirection: 'row', alignItems: 'center', gap: 4,
  }),
  badgeText: (color) => ({ color, fontSize: 10, fontWeight: '700' }),
};
