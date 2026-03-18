export function fmtBytes(b) {
  if (!b) return '0 B';
  const u = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(b) / Math.log(1024));
  return `${(b / 1024 ** i).toFixed(1)} ${u[i]}`;
}

export function fmtTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function fmtDate(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function ago(ts) {
  const s = Math.floor(Date.now() / 1000 - ts);
  if (s < 5)  return 'just now';
  if (s < 60) return `${s}s ago`;
  return `${Math.floor(s / 60)}m ago`;
}

export function osEmoji(os = '') {
  const l = os.toLowerCase();
  if (l.includes('win'))    return '🪟';
  if (l.includes('darwin') || l.includes('mac')) return '🍎';
  if (l.includes('linux'))  return '🐧';
  if (l.includes('android'))return '🤖';
  if (l.includes('ios'))    return '📱';
  return '💻';
}

export function fileEmoji(name = '') {
  const ext = (name.split('.').pop() || '').toLowerCase();
  const map = {
    pdf:'📕', doc:'📝', docx:'📝', txt:'📄',
    jpg:'🖼️', jpeg:'🖼️', png:'🖼️', gif:'🎞️', webp:'🖼️',
    mp4:'🎬', avi:'🎬', mov:'🎬', mkv:'🎬',
    mp3:'🎵', wav:'🎵', flac:'🎵', aac:'🎵',
    zip:'🗜️', rar:'🗜️', tar:'🗜️', gz:'🗜️',
    js:'⚡', ts:'⚡', py:'🐍', html:'🌐', json:'📊',
    xls:'📊', xlsx:'📊', csv:'📊',
    apk:'📱', exe:'⚙️', dmg:'💿',
  };
  return map[ext] || '📄';
}
