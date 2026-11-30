# Social Content Factory

Branded social media graphics, generated from templates. Bring your own API key.

Try the [free browser demo](https://studio.palawancollective.com/tools/social-content-factory/demo) without an account.

## Quick Start

### Docker (recommended)

```bash
docker build -t social-content-factory .
docker run --rm -p 3000:3000 -e API_KEY=your-secret-key social-content-factory
```

### Node.js

```bash
npm install
cp .env.example .env
# Edit .env with your API key
npm start
```

## API

### Health Check
```
GET /health
```

### Render Image
```
POST /render
Headers: x-api-key: your-key
Body: {
  "width": 1080,
  "height": 1080,
  "format": "png",
  "data": {
    "title": "Your Title",
    "subtitle": "Your subtitle",
    "brand": {
      "primary": "#6366f1",
      "bg": "#ffffff",
      "text": "#111827"
    }
  }
}
```

### Templates
```
GET /templates
Headers: x-api-key: your-key
```

## License

This product uses [Satori](https://github.com/vercel/satori) (MPL-2.0) as a dependency. Satori source is not modified. All other dependencies are MIT/Apache-2.0.

## Pricing

Free during beta. No payment required. Bring your own API key.
