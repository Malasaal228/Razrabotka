const express = require('express');
const axios = require('axios');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('.'));
app.use('/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// File upload endpoint (base64)
app.post('/api/upload', express.json({ limit: '10mb' }), async (req, res) => {
    try {
        const { image, filename, contentType } = req.body;
        
        if (!image) {
            return res.status(400).json({ error: 'No image data' });
        }

        const ext = filename ? path.extname(filename) : '.jpg';
        const mimeType = contentType || 'image/jpeg';
        const extMap = {
            'image/jpeg': '.jpg',
            'image/png': '.png',
            'image/gif': '.gif',
            'image/webp': '.webp'
        };
        const finalExt = extMap[mimeType] || ext;
        
        const timestamp = Date.now();
        const newFileName = `review_${timestamp}${finalExt}`;
        const filePath = path.join(uploadsDir, newFileName);

        const buffer = Buffer.from(image, 'base64');
        fs.writeFileSync(filePath, buffer);

        const url = `/uploads/${newFileName}`;
        res.json({ url });
    } catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ error: err.message });
    }
});

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_IDS = process.env.TELEGRAM_CHAT_IDS?.split(',').map(id => id.trim()) || [process.env.TELEGRAM_CHAT_ID].filter(Boolean);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'leadnova123';
const REVIEWS_FILE = path.join(__dirname, 'reviews.json');

if (!BOT_TOKEN || CHAT_IDS.length === 0) {
  console.warn('Warning: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_IDS not set in environment.');
}

function getReviews() {
  try {
    return JSON.parse(fs.readFileSync(REVIEWS_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function saveReviews(reviews) {
  fs.writeFileSync(REVIEWS_FILE, JSON.stringify(reviews, null, 2));
}

function isAdmin(req) {
  return req.headers['x-admin-password'] === ADMIN_PASSWORD;
}

app.post('/api/send-message', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'missing_fields' });
    }

    const text = '<b>\u041d\u043e\u0432\u0430\u044f \u0437\u0430\u044f\u0432\u043a\u0430</b>\n\n<b>\u0418\u043c\u044f:</b> ' + name + '\n<b>Email:</b> ' + email + '\n<b>\u0422\u0435\u043b\u0435\u0444\u043e\u043d:</b> ' + (phone || '\u041d\u0435 \u0443\u043a\u0430\u0437\u0430\u043d') + '\n<b>\u0421\u043e\u043e\u0431\u0449\u0435\u043d\u0438\u0435:</b> ' + message + '\n\n<b>\u0412\u0440\u0435\u043c\u044f \u0437\u0430\u044f\u0432\u043a\u0438:</b> ' + new Date().toLocaleString('ru-RU');

    const url = 'https://api.telegram.org/bot' + BOT_TOKEN + '/sendMessage';

    const results = await Promise.allSettled(
      CHAT_IDS.map(chatId => 
        axios.get(url, {
          params: { chat_id: chatId, text, parse_mode: 'HTML' }
        })
      )
    );

    const allSuccess = results.every(r => r.status === 'fulfilled' && r.value.data?.ok);
    if (allSuccess) {
      return res.json({ ok: true });
    }

    return res.status(500).json({ ok: false, error: 'telegram_error' });
  } catch (err) {
    console.error('Error sending message to Telegram:', err.message || err);
    return res.status(500).json({ ok: false, error: 'internal_error' });
  }
});

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/index.html');
});

// Telegram notification function
async function sendTelegramNotification(message) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatIds = process.env.TELEGRAM_CHAT_IDS?.split(',') || [];
  
  if (!token || chatIds.length === 0) return;
  
  for (const chatId of chatIds) {
    try {
      await axios.post(`https://api.telegram.org/bot${token}/sendMessage`, {
        chat_id: chatId.trim(),
        text: message,
        parse_mode: 'HTML'
      });
    } catch (err) {
      console.error('Telegram notification error:', err.message);
    }
  }
}

// API: Poluchit vse otzyvy
app.get('/api/reviews', (req, res) => {
  res.json(getReviews());
});

// API: Dobavit otzyv (dlya vseh)
app.post('/api/reviews', async (req, res) => {
  const { name, text, stars, image } = req.body;
  if (!name || !text) {
    return res.status(400).json({ ok: false, error: 'missing_fields' });
  }
  
  const reviews = getReviews();
  const newReview = {
    id: Date.now(),
    name,
    text,
    stars: Math.min(5, Math.max(1, stars || 5)),
    image: image || ''
  };
  reviews.push(newReview);
  saveReviews(reviews);
  
  // Send Telegram notification
  const starsText = '\u2B50'.repeat(newReview.stars);
  const websiteText = newReview.image ? `\n\uD83C\uDF10 Ccblka: ${newReview.image}` : '';
  const message = `\uD83D\uDCE5 <b>HoBbli oT3bIB!</b>\n\n\uD83D\uDC64 IMs: ${name}\n\uD83D\uDCDD OTBbIB: ${text}\n\u2B50 OueHKa: ${starsText}${websiteText}`;
  sendTelegramNotification(message);
  
  res.json({ ok: true, review: newReview });
});

// API: Udalit otzyv (tolko admin)
app.delete('/api/reviews/:id', (req, res) => {
  if (!isAdmin(req)) {
    return res.status(403).json({ ok: false, error: 'unauthorized' });
  }
  
  const reviews = getReviews();
  const id = parseInt(req.params.id);
  const filtered = reviews.filter(r => r.id !== id);
  saveReviews(filtered);
  
  res.json({ ok: true });
});

// API: Redaktirovat otzyv (tolko admin)
app.put('/api/reviews/:id', (req, res) => {
  if (!isAdmin(req)) {
    return res.status(403).json({ ok: false, error: 'unauthorized' });
  }
  
  const reviews = getReviews();
  const id = parseInt(req.params.id);
  const index = reviews.findIndex(r => r.id === id);
  
  if (index === -1) {
    return res.status(404).json({ ok: false, error: 'not_found' });
  }
  
  const { name, text, stars } = req.body;
  if (name) reviews[index].name = name;
  if (text) reviews[index].text = text;
  if (stars) reviews[index].stars = Math.min(5, Math.max(1, stars));
  
  saveReviews(reviews);
  res.json({ ok: true, review: reviews[index] });
});

// Portfolio API
const PORTFOLIO_FILE = path.join(__dirname, 'portfolio.json');

function getPortfolio() {
  try {
    return JSON.parse(fs.readFileSync(PORTFOLIO_FILE, 'utf8'));
  } catch {
    return [];
  }
}

function savePortfolio(items) {
  fs.writeFileSync(PORTFOLIO_FILE, JSON.stringify(items, null, 2));
}

// Poluchit vse raboty
app.get('/api/portfolio', (req, res) => {
  res.json(getPortfolio());
});

// Dobavit rabotu (tolko admin)
app.post('/api/portfolio', (req, res) => {
  if (!isAdmin(req)) {
    return res.status(403).json({ ok: false, error: 'unauthorized' });
  }
  
  const { title, description, image, link } = req.body;
  if (!title || !description) {
    return res.status(400).json({ ok: false, error: 'missing_fields' });
  }
  
  const portfolio = getPortfolio();
  const newItem = {
    id: Date.now(),
    title,
    description,
    image: image || '',
    link: link || '#'
  };
  portfolio.push(newItem);
  savePortfolio(portfolio);
  
  res.json({ ok: true, item: newItem });
});

// Udalit rabotu (tolko admin)
app.delete('/api/portfolio/:id', (req, res) => {
  if (!isAdmin(req)) {
    return res.status(403).json({ ok: false, error: 'unauthorized' });
  }
  
  const portfolio = getPortfolio();
  const id = parseInt(req.params.id);
  const filtered = portfolio.filter(item => item.id !== id);
  savePortfolio(filtered);
  
  res.json({ ok: true });
});

// Redaktirovat rabotu (tolko admin)
app.put('/api/portfolio/:id', (req, res) => {
  if (!isAdmin(req)) {
    return res.status(403).json({ ok: false, error: 'unauthorized' });
  }
  
  const portfolio = getPortfolio();
  const id = parseInt(req.params.id);
  const index = portfolio.findIndex(item => item.id === id);
  
  if (index === -1) {
    return res.status(404).json({ ok: false, error: 'not_found' });
  }
  
  const { title, description, image, link } = req.body;
  if (title) portfolio[index].title = title;
  if (description) portfolio[index].description = description;
  if (image) portfolio[index].image = image;
  if (link) portfolio[index].link = link;
  
  savePortfolio(portfolio);
  res.json({ ok: true, item: portfolio[index] });
});

app.listen(PORT, () => {
  console.log('Server listening on port ' + PORT);
});
