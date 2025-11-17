// File: api/gemini.js (FIXED: Menggunakan ESM syntax)

// ⚠️ Perubahan: Menggunakan sintaks 'import'
import { GoogleGenAI } from '@google/genai';
import cors from 'cors';

// Inisialisasi Google AI. Kunci diambil dari environment variable Vercel.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Middleware CORS
const corsMiddleware = cors({
  // Ganti '*' dengan domain Laravel Anda ('http://jejakvilla.com')
  origin: 'https://jejakvilla.com', 
  methods: ['POST'],
});

async function handleRequest(req, res) {
  // Pastikan request adalah POST
  if (req.method !== 'POST') {
    return res.status(405).send('Method Not Allowed. This endpoint only accepts POST requests from your Laravel application.');
  }

  // Ambil data yang dikirim dari Laravel
  const { message, villa_data, instructions } = req.body;

  if (!message || !villa_data || !instructions) {
    return res.status(400).json({ error: 'Missing required parameters (message, villa_data, instructions).' });
  }

  // Gabungkan prompt penuh
  const fullPrompt = `${instructions}\n\nDATA VILLA TERSEDIA:\n${villa_data}\n\nPertanyaan Pengguna: ${message}`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: fullPrompt,
      config: {
        temperature: 0.2,
      },
    });

    // Kirim balasan AI kembali ke Laravel
    res.status(200).json({ reply: response.text });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ error: 'Failed to communicate with Gemini API. Check API Key validity in Vercel logs.', internal_error: error.message });
  }
}

// ⚠️ Perubahan: Mengekspor default function untuk Vercel (ESM style)
export default (req, res) => {
  corsMiddleware(req, res, () => {
    handleRequest(req, res);
  });
};