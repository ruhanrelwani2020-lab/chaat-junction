# Chaat Junction — Spin & Win Website

## Quick Setup
1. Place your logo image (`962744311_17914185642329467_955127383667623130_n.jpg`) inside the `public/` folder.
2. Run:
   ```bash
   npm install
   npm run dev
   ```
3. To connect Google Sheets:
   - Create a Google Sheet with Row 1 headers:
     `Timestamp | Name | Phone | Email | Favorite Chaat | Prize | Coupon Code | Min Order | Status`
   - Go to **Extensions -> Apps Script**, paste `google-apps-script.js`, and deploy as a **Web App** (Who has access: Anyone).
   - Paste the Web App URL into `SCRIPT_URL` in `src/App.jsx`.
4. To change the minimum order amount, update `MIN_ORDER` at the top of `src/App.jsx`.
5. Build for hosting (Netlify / Vercel / GitHub Pages):
   ```bash
   npm run build
   ```
