// Darkroom is the default theme; a visitor who picked Daylight gets it before the first
// paint (see src/lib/theme.js). A file rather than an inline <script>, so the site's
// Content-Security-Policy (vercel.json) can forbid inline scripts.
try {
  if (localStorage.getItem('arv-theme') === 'light') {
    document.documentElement.dataset.theme = 'light';
    document.querySelector('meta[name="theme-color"]').setAttribute('content', '#f2ede3');
  }
} catch (e) {}
