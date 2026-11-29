// The site's designs ("faces"). They all read the same content (data/content.js), and
// only the chosen one is downloaded. The owner picks one at /admin → Design; adding
// ?face=<id> to the address previews another one without publishing.
export const FACES = {
  original: () => import('../App.jsx'),
  gallery: () => import('./gallery/Gallery.jsx'),
  cinema: () => import('./cinema/Cinema.jsx'),
  lighttable: () => import('./lighttable/LightTable.jsx'),
};

export function pickFace(fromContent) {
  const preview = new URLSearchParams(window.location.search).get('face');
  if (preview && FACES[preview]) return preview;
  return FACES[fromContent] ? fromContent : 'original';
}
