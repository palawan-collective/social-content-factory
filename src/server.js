require('dotenv').config();
const express = require('express');
const satori = require('satori').default;
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ limit: '2mb' }));

const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;

// Simple auth middleware
function auth(req, res, next) {
  if (!API_KEY) return next(); // dev mode
  const key = req.headers['x-api-key'];
  if (key !== API_KEY) return res.status(401).json({ error: 'Invalid API key' });
  next();
}

// Load Inter font from @fontsource or bundled file
let fontData;
const fontPaths = [
  path.join(__dirname, '..', 'assets', 'Inter-Regular.woff'),
  path.join(__dirname, '..', 'node_modules', '@fontsource', 'inter', 'files', 'inter-latin-400-normal.woff'),
];
for (const fp of fontPaths) {
  try {
    fontData = fs.readFileSync(fp);
    break;
  } catch {
    // try next
  }
}
if (!fontData) {
  console.warn('No font found. Rendering may fail.');
}

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'social-content-factory', version: '1.0.0' });
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, '..', 'landing', 'index.html')));
app.get('/demo', (req, res) => res.sendFile(path.join(__dirname, '..', 'landing', 'demo.html')));
app.get('/demo.png', (req, res) => {
  req.body = { data: { title: 'Made in Palawan', subtitle: 'Social Content Factory' } };
  return render(req, res);
});

// Render endpoint: POST /render
app.post('/render', auth, render);

async function render(req, res) {
  try {
    const {
      width = 1080,
      height = 1080,
      format = 'png',
      data = {}
    } = req.body;

    const {
      title = 'Your Title Here',
      subtitle = '',
      brand = { primary: '#6366f1', bg: '#ffffff', text: '#111827' }
    } = data;

    if (![width, height].every(size => Number.isInteger(size) && size >= 1 && size <= 2048) ||
        !['png', 'svg'].includes(format) || typeof title !== 'string' ||
        typeof subtitle !== 'string' || title.length > 200 || subtitle.length > 300) {
      return res.status(400).json({ error: 'Use PNG or SVG, dimensions up to 2048 pixels, and short text.' });
    }

    const element = {
      type: 'div',
      props: {
        style: {
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: brand.bg || '#ffffff',
          padding: 60,
          fontFamily: 'Inter',
        },
        children: [
          {
            type: 'div',
            props: {
              style: {
                fontSize: 64,
                fontWeight: 700,
                color: brand.text || '#111827',
                textAlign: 'center',
                lineHeight: 1.2,
                marginBottom: 20,
              },
              children: title,
            },
          },
          subtitle && {
            type: 'div',
            props: {
              style: {
                fontSize: 32,
                color: brand.primary || '#6366f1',
                textAlign: 'center',
                marginTop: 10,
              },
              children: subtitle,
            },
          },
        ].filter(Boolean),
      },
    };

    const svg = await satori(element, {
      width,
      height,
      fonts: fontData ? [{ name: 'Inter', data: fontData, weight: 400, style: 'normal' }] : [],
    });

    if (format === 'svg') {
      res.type('image/svg+xml').send(svg);
      return;
    }

    const resvg = new Resvg(svg, { fitTo: { mode: 'width', value: width } });
    const pngData = resvg.render();
    const pngBuffer = pngData.asPng();

    res.type('image/png').send(pngBuffer);
  } catch (err) {
    console.error('Render error:', err);
    res.status(500).json({ error: err.message });
  }
}

app.get('/templates', auth, (req, res) => {
  res.json({
    templates: [
      { id: 'social-post', name: 'Social Post (Square)', width: 1080, height: 1080 },
      { id: 'social-story', name: 'Social Story (Vertical)', width: 1080, height: 1920 },
      { id: 'social-banner', name: 'Social Banner (Landscape)', width: 1200, height: 628 },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`Social Content Factory running on port ${PORT}`);
  console.log(`API key required: ${API_KEY ? 'yes' : 'no (dev mode)'}`);
});