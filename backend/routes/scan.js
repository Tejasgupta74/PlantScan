const express = require('express');
const multer = require('multer');
const PDFDocument = require('pdfkit');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/analyze', ensureAuthenticated, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const imageData = req.file.buffer.toString('base64');
    
    // Candidate models with fallback
    const candidateModels = [
      process.env.GEMINI_MODEL,
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-2.5-pro',
      'gemini-1.5-flash',
    ].filter(Boolean);

    let plantInfo = null;
    let lastError = null;

    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent([
          'Analyze this plant image and provide detailed analysis of its species, health, and care recommendations. Plain text only.',
          { inlineData: { mimeType: req.file.mimetype, data: imageData } },
        ]);
        plantInfo = result.response.text();
        if (plantInfo) break;
      } catch (mErr) {
        lastError = mErr;
        if (mErr.message && (mErr.message.includes('404') || mErr.message.includes('not found'))) {
          console.warn(`Model ${modelName} not found, trying fallback...`);
          continue;
        }
        throw mErr;
      }
    }

    if (!plantInfo && lastError) {
      throw lastError;
    }

    const cleanPlantInfo = (plantInfo || '').replace(/\*/g, '');
    res.json({ result: cleanPlantInfo, image: `data:${req.file.mimetype};base64,${imageData}` });
  } catch (err) {
    console.error('Error analyzing image:', err);
    res.status(500).json({ error: 'Error analyzing image: ' + (err.message || 'Unknown error') });
  }
});

router.post('/download', ensureAuthenticated, async (req, res) => {
  try {
    const { result, image } = req.body || {};

    const doc = new PDFDocument({
      margin: 50,
      size: 'A4',
      info: {
        Title: 'Plant Analysis Report',
        Author: 'PlantScan AI',
      },
    });

    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    
    doc.on('end', () => {
      const pdfBuffer = Buffer.concat(chunks);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Length', pdfBuffer.length);
      res.send(pdfBuffer);
    });

    doc.on('error', (pdfErr) => {
      console.error('PDF stream error:', pdfErr);
      if (!res.headersSent) {
        res.status(500).json({ error: 'Error generating PDF report' });
      }
    });

    // --- Header ---
    doc.fillColor('#27ae60').fontSize(24).text('PlantScan', { align: 'center' });
    doc.fillColor('#475569').fontSize(14).text('AI Plant Intelligence Report', { align: 'center' });
    doc.moveDown(0.5);

    // Divider line
    doc.strokeColor('#e2e8f0').lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.8);

    // Metadata
    doc.fillColor('#64748b').fontSize(10).text(`Generated on: ${new Date().toLocaleString()}`, { align: 'right' });
    doc.moveDown(0.8);

    // --- Analysis Content ---
    doc.fillColor('#0f172a').fontSize(16).text('Analysis Results', { underline: false });
    doc.moveDown(0.5);

    const cleanText = (result || 'No analysis data provided.').replace(/\*/g, '');
    doc.fillColor('#334155').fontSize(11).text(cleanText, {
      lineGap: 4,
      paragraphGap: 6,
      align: 'left',
    });

    // --- Plant Photo Embed ---
    if (image && typeof image === 'string' && image.length > 50) {
      try {
        const base64Data = image.includes('base64,') ? image.split('base64,')[1] : image;
        const imgBuffer = Buffer.from(base64Data.trim(), 'base64');
        if (imgBuffer.length > 0) {
          doc.addPage();
          doc.fillColor('#27ae60').fontSize(16).text('Analyzed Plant Photo', { align: 'center' });
          doc.moveDown(0.8);
          doc.image(imgBuffer, {
            fit: [450, 500],
            align: 'center',
            valign: 'center',
          });
        }
      } catch (imgErr) {
        console.warn('Image embedding in PDF skipped:', imgErr.message);
      }
    }

    doc.end();
  } catch (err) {
    console.error('Error generating PDF:', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Error generating PDF report' });
    }
  }
});

module.exports = router;
