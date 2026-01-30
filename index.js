import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

// ===== Setup __filename & __dirname (ESM) =====
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ===== App & AI =====
const app = express();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const GEMINI_MODEL = 'gemini-2.5-flash';
const PORT = process.env.PORT || 3000;

// ===== Middleware =====
app.use(cors());
app.use(express.json());

// ===== Static frontend =====
// Serve all files in public (HTML, JS, CSS)
app.use(express.static(path.join(__dirname, 'public')));

// ===== Server =====
app.listen(PORT, () => {
  console.log(`Server ready on http://localhost:${PORT}`);
});

// Endpoint POST api/chat
app.post('/api/chat', async (req, res) => {
  const { conversation } = req.body;

  try {
    if (!Array.isArray(conversation)) {
      throw new Error('Messages must be an array!');
    }

    const contents = conversation.map(({ role, text }) => ({
      role,
      parts: [{ text }]
    }));

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents
    });

    const resultText =
      response?.candidates?.[0]?.content?.parts?.[0]?.text ||
      'Tidak ada respons dari Gemini';

    res.json({ result: resultText });
  } catch (e) {
    console.error('Gemini ERROR:', e);
    res.status(500).json({ error: e.message });
  }
});