require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const geminiService = require('./services/geminiService');
const illnessService = require('./services/illnessService');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON body parser
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Set up multer memory storage (images are discarded after the request terminates)
const storage = multer.memoryStorage();

// Accept only JPEG, JPG, PNG, and WEBP formats
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type. Please upload a JPEG, JPG, PNG, or WEBP image.'), false);
  }
};

// Limit file uploads to 5MB
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
}).single('image');

/**
 * Health Check Endpoint
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

/**
 * Get Gemini API Key (loaded from .env)
 * GET /api/gemini-key
 */
app.get('/api/gemini-key', (req, res) => {
  res.json({ apiKey: process.env.GEMINI_API_KEY || '' });
});

/**
 * Analyze Food Label Image Endpoint
 * POST /api/analyze-food-label
 * Accepts: multipart/form-data (image field) or JSON body with {"test": true}
 */
app.post('/api/analyze-food-label', (req, res) => {
  upload(req, res, async (err) => {
    // 1. Handle multer file upload limits or type rejection errors
    if (err) {
      console.error('[API ERROR] File upload failed validation:', err.message);
      return res.status(400).json({
        status: "error",
        message: err.message
      });
    }

    try {
      const { test } = req.body;

      // Handle connection test route
      if (test === 'true' || test === true) {
        const testResult = await geminiService.analyzeFoodLabel(null, null, true);
        return res.json(testResult);
      }

      // Validate that file exists
      if (!req.file) {
        console.error('[API ERROR] No file upload detected in request.');
        return res.status(400).json({
          status: "error",
          message: 'No image uploaded. Please upload a food label image using the "image" field.'
        });
      }

      console.log('[GEMINI] Food label image received');

      // Call the Gemini service with the file buffer and mime type
      const result = await geminiService.analyzeFoodLabel(req.file.buffer, req.file.mimetype);
      res.json(result);

    } catch (error) {
      console.error('[API ERROR] Failed to process label request:', error.message);
      
      // Return a clean, user-friendly error response (avoiding leak of stack traces or keys)
      res.status(500).json({
        status: "error",
        message: "Unable to read the food label clearly. Please upload a clearer image."
      });
    }
  });
});

/**
 * Get Healthy Alternatives Endpoint
 * POST /api/recommendations
 * Body: { productName, category }
 */
app.post('/api/recommendations', async (req, res) => {
  try {
    const { productName, category } = req.body;
    if (!productName) {
      return res.status(400).json({ status: 'error', message: 'productName is required' });
    }
    console.log(`[RECOMMENDATIONS] Fetching alternatives for product: ${productName} (${category})`);
    const recommendations = await geminiService.getAlternativesForProduct(productName, category);
    res.json(recommendations);
  } catch (error) {
    console.error('[API ERROR] Failed to fetch recommendations:', error.message);
    res.status(500).json({
      status: "error",
      message: "Unable to generate alternatives. Please try again."
    });
  }
});

/**
 * Get Illness Diet Guidance Endpoint
 * POST /api/illness-guidance
 * Body: { query }
 */
app.post('/api/illness-guidance', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ status: 'error', message: 'query is required' });
    }
    console.log(`[ILLNESS] Fetching guidance for query: ${query}`);
    const guidance = await illnessService.getIllnessGuidance(query);
    res.json(guidance);
  } catch (error) {
    console.error('[API ERROR] Failed to fetch illness guidance:', error.message);
    res.status(500).json({
      status: "error",
      message: "Unable to retrieve guidance. Please try again."
    });
  }
});

// Start Express Server
app.listen(PORT, () => {
  console.log(`[SERVER] ArogyaAi backend server running on port ${PORT}`);
  console.log(`[SERVER] Environment: ${process.env.NODE_ENV || 'development'}`);
});
module.exports = app; 
