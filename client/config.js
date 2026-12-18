// Where the multiplayer server lives.
// On GitHub Pages the page can't run the server itself, so "Play online" connects to the one on Render.
// Anywhere else (npm start at home, or the Render address itself) the page's own server is used.
window.BCA_SERVER = location.hostname.endsWith('.github.io') ? 'https://brushy-creek-adventures.onrender.com' : '';
