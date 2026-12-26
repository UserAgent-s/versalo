// Renders the raster assets from SVG sources kept in this file:
//   public/og.png        1200x630 Open Graph image
//   public/product.webp  demo storefront product photo (720x540, shown at 360x270)
// Run with `npm run assets` after changing the brand colours or the headline.
import sharp from 'sharp';

const serif = "Georgia, 'Times New Roman', serif";

const og = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#ffffff"/>
  <rect x="0" y="0" width="1200" height="14" fill="#047857"/>
  <circle cx="1040" cy="470" r="250" fill="#e7f5ee"/>
  <text x="80" y="130" font-family="${serif}" font-size="44" fill="#047857">Versalo</text>
  <text font-family="${serif}" font-size="108" fill="#0f2e22" letter-spacing="-2">
    <tspan x="80" y="300">Sell in 30 languages</tspan>
    <tspan x="80" y="420">by Friday</tspan>
  </text>
  <text x="80" y="530" font-family="Helvetica, Arial, sans-serif" font-size="36" fill="#3d5a4e">Translate your Shopify store in one click. Starter, $19/month.</text>
</svg>`;

const product = `
<svg xmlns="http://www.w3.org/2000/svg" width="720" height="540" viewBox="0 0 720 540">
  <defs>
    <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef6f0"/><stop offset="1" stop-color="#dcebe1"/></linearGradient>
    <linearGradient id="table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9dfcf"/><stop offset="1" stop-color="#d9ccb7"/></linearGradient>
    <linearGradient id="body" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfc7b6"/><stop offset=".35" stop-color="#f4efe4"/><stop offset=".7" stop-color="#e6dfd0"/><stop offset="1" stop-color="#b9b09d"/></linearGradient>
    <linearGradient id="glaze" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1f6b53"/><stop offset=".4" stop-color="#3f9577"/><stop offset="1" stop-color="#175240"/></linearGradient>
    <radialGradient id="shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3b3325" stop-opacity=".38"/><stop offset="1" stop-color="#3b3325" stop-opacity="0"/></radialGradient>
    <filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>
  </defs>
  <rect width="720" height="540" fill="url(#wall)"/>
  <rect y="372" width="720" height="168" fill="url(#table)"/>
  <ellipse cx="372" cy="436" rx="190" ry="30" fill="url(#shadow)"/>
  <path d="M470 222c62-8 100 22 96 72-4 52-52 84-104 78l4-34c32 2 60-18 62-46 2-24-18-38-52-34z" fill="url(#body)"/>
  <path d="M240 170h244v206c0 38-30 62-70 62H310c-40 0-70-24-70-62z" fill="url(#body)"/>
  <path d="M240 170h244v96c-40 22-78-18-122 4s-84 6-122-10z" fill="url(#glaze)"/>
  <ellipse cx="362" cy="170" rx="122" ry="20" fill="#124a39"/>
  <ellipse cx="362" cy="174" rx="108" ry="13" fill="#3b2a1c"/>
  <path d="M262 190c-4 60-4 130 4 196" stroke="#ffffff" stroke-opacity=".35" stroke-width="10" stroke-linecap="round" fill="none" filter="url(#soft)"/>
  <g fill="#8a7f6a" fill-opacity=".55"><circle cx="300" cy="330" r="2"/><circle cx="352" cy="352" r="1.6"/><circle cx="410" cy="318" r="2.2"/><circle cx="440" cy="366" r="1.5"/><circle cx="326" cy="392" r="1.8"/><circle cx="392" cy="402" r="1.4"/><circle cx="458" cy="300" r="1.7"/><circle cx="282" cy="372" r="1.3"/></g>
</svg>`;

await sharp(Buffer.from(og)).png({ compressionLevel: 9, palette: true }).toFile('public/og.png');
await sharp(Buffer.from(product)).webp({ quality: 78, effort: 6 }).toFile('public/product.webp');
console.log('public/og.png and public/product.webp written');
