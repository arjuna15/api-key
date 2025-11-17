// File: api/gemini.js (FIXED)

const { GoogleGenAI } = require('@google/genai');
const cors = require('cors');

// Inisialisasi Google AI. Kunci diambil dari environment variable Vercel.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Middleware CORS
const corsMiddleware = cors({
  // Ganti '*' dengan domain Laravel Anda ('http://jejakvilla.com')
  origin: 'http://jejakvilla.com', 
  methods: ['POST'],
});

async function handleRequest(req, res) {
  // Pastikan request adalah POST
  if (req.method !== 'POST') {
    // Jika diakses via browser (GET), berikan respons yang jelas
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
    // Kirim error spesifik dari Gemini
    res.status(500).json({ error: 'Failed to communicate with Gemini API. Check API Key validity in Vercel logs.', internal_error: error.message });
  }
}

// 🔑 BARIS KRITIS YANG HARUS ADA: Mengekspor fungsi handler yang dibungkus CORS
module.exports = (req, res) => {
  corsMiddleware(req, res, () => {
    handleRequest(req, res);
  });
};