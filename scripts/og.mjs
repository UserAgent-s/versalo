// Renders the 1200x630 Open Graph image to public/og.png.
// Run with `npm run og` after changing the headline or colours.
import sharp from 'sharp';

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0b3d2e"/>
  <text x="80" y="120" font-family="Helvetica, Arial, sans-serif" font-size="40" font-weight="700" fill="#c8f169">Versalo</text>
  <text font-family="Helvetica, Arial, sans-serif" font-size="104" font-weight="700" fill="#ffffff" letter-spacing="-3">
    <tspan x="80" y="300">Sell in 30 languages</tspan>
    <tspan x="80" y="415">by Friday</tspan>
  </text>
  <text x="80" y="540" font-family="Helvetica, Arial, sans-serif" font-size="38" fill="#d6e4dd">Translate your Shopify store in one click. Starter, $19/month.</text>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true }).toFile('public/og.png');
console.log('public/og.png written');
