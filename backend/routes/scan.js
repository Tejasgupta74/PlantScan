const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');
const PDFDocument = require('pdfkit');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { ensureAuthenticated } = require('../middleware/auth');

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const FONTS_DIR = path.join(__dirname, '..', 'fonts');

const LANGUAGES = {
  en: {
    name: 'English',
    displayName: 'English',
    font: 'NotoSans-Regular.ttf',
    labels: {
      subtitle: 'AI Plant Intelligence Report',
      languageLabel: 'Language',
      generatedOn: 'Generated on',
      resultsTitle: 'Detailed Analysis & Care Report',
      photoTitle: 'Analyzed Plant Photo',
      noData: 'No analysis data provided.',
      disclaimer: 'Note: AI-generated botanical guidance is for informational purposes. Consult a local horticulturist for severe plant disease.',
    },
  },
  hi: {
    name: 'Hindi',
    displayName: 'Hindi (हिन्दी)',
    font: 'Mukta-Regular.ttf',
    labels: {
      subtitle: 'एआई पादप विश्लेषण रिपोर्ट',
      languageLabel: 'भाषा',
      generatedOn: 'तैयार किया गया',
      resultsTitle: 'विस्तृत विश्लेषण एवं देखभाल रिपोर्ट',
      photoTitle: 'विश्लेषित पौधे की तस्वीर',
      noData: 'कोई विश्लेषण डेटा उपलब्ध नहीं है।',
      disclaimer: 'नोट: यह एआई आधारित जानकारी केवल मार्गदर्शन के लिए है। गंभीर रोग की स्थिति में स्थानीय कृषि विशेषज्ञ से सलाह लें।',
    },
  },
  pa: {
    name: 'Punjabi',
    displayName: 'Punjabi (ਪੰਜਾਬੀ)',
    font: 'MuktaMahee-Regular.ttf',
    labels: {
      subtitle: 'ਏਆਈ ਪੌਦਾ ਵਿਸ਼ਲੇਸ਼ਣ ਰਿਪੋਰਟ',
      languageLabel: 'ਭਾਸ਼ਾ',
      generatedOn: 'ਤਿਆਰ ਕੀਤਾ ਗਿਆ',
      resultsTitle: 'ਵਿਸਤ੍ਰਿਤ ਵਿਸ਼ਲੇਸ਼ਣ ਅਤੇ ਦੇਖਭਾਲ ਰਿਪੋਰਟ',
      photoTitle: 'ਵਿਸ਼ਲੇਸ਼ਿਤ ਪੌਦੇ ਦੀ ਫੋਟੋ',
      noData: 'ਕੋਈ ਵਿਸ਼ਲੇਸ਼ਣ ਡੇਟਾ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
      disclaimer: 'ਨੋਟ: ਇਹ ਏਆਈ ਜਾਣਕਾਰੀ ਸਿਰਫ਼ ਮਾਰਗਦਰਸ਼ਨ ਲਈ ਹੈ। ਗੰਭੀਰ ਬਿਮਾਰੀ ਲਈ ਸਥਾਨਕ ਖੇਤੀ ਮਾਹਿਰ ਨਾਲ ਸੰਪਰਕ ਕਰੋ।',
    },
  },
  es: {
    name: 'Spanish',
    displayName: 'Spanish (Español)',
    font: 'NotoSans-Regular.ttf',
    labels: {
      subtitle: 'Informe de Inteligencia Vegetal con IA',
      languageLabel: 'Idioma',
      generatedOn: 'Generado el',
      resultsTitle: 'Informe Detallado de Análisis y Cuidados',
      photoTitle: 'Foto de la Planta Analizada',
      noData: 'No se proporcionaron datos de análisis.',
      disclaimer: 'Nota: Esta guía generada por IA es informativa. Consulte a un especialista local ante enfermedades graves.',
    },
  },
  fr: {
    name: 'French',
    displayName: 'French (Français)',
    font: 'NotoSans-Regular.ttf',
    labels: {
      subtitle: "Rapport d'Intelligence Végétale par IA",
      languageLabel: 'Langue',
      generatedOn: 'Généré le',
      resultsTitle: "Rapport Détaillé d'Analyse et d'Entretien",
      photoTitle: 'Photo de la Plante Analysée',
      noData: "Aucune donnée d'analyse fournie.",
      disclaimer: "Note : Ce diagnostic généré par IA est fourni à titre indicatif. Consultez un spécialiste local en cas de maladie sévère.",
    },
  },
  de: {
    name: 'German',
    displayName: 'German (Deutsch)',
    font: 'NotoSans-Regular.ttf',
    labels: {
      subtitle: 'KI-Pflanzenanalysebericht',
      languageLabel: 'Sprache',
      generatedOn: 'Erstellt am',
      resultsTitle: 'Ausführlicher Analyse- und Pflegebericht',
      photoTitle: 'Analysiertes Pflanzenfoto',
      noData: 'Keine Analysedaten vorhanden.',
      disclaimer: 'Hinweis: Diese KI-gestützte Auswertung dient der Orientierung. Bei schweren Pflanzenkrankheiten einen Fachbetrieb konsultieren.',
    },
  },
  ta: {
    name: 'Tamil',
    displayName: 'Tamil (தமிழ்)',
    font: 'MuktaMalar-Regular.ttf',
    labels: {
      subtitle: 'AI தாவர நுண்ணறிவு அறிக்கை',
      languageLabel: 'மொழி',
      generatedOn: 'உருவாக்கப்பட்டது',
      resultsTitle: 'விரிவான பகுப்பாய்வு மற்றும் பராமரிப்பு அறிக்கை',
      photoTitle: 'பகுப்பாய்வு செய்யப்பட்ட தாவரப் படம்',
      noData: 'பகுப்பாய்வு தரவு எதுவும் வழங்கப்படவில்லை.',
      disclaimer: 'குறிப்பு: இந்த AI வழிகாட்டுதல் தகவலுக்காக மட்டுமே. கடுமையான தாவர நோய்களுக்கு உள்ளூர் தோட்டக்கலை நிபுணரை அணுகவும்.',
    },
  },
};

/** Resolve an allowlisted language config, defaulting to English. */
function resolveLanguage(code) {
  const key = typeof code === 'string' ? code.trim().toLowerCase() : 'en';
  return LANGUAGES[key] ? { code: key, ...LANGUAGES[key] } : { code: 'en', ...LANGUAGES.en };
}

/** Build a structured prompt that checks plant authenticity and writes a report in the target language. */
function buildAnalysisPrompt(languageName) {
  return [
    `Inspect this image carefully and write a clear, structured report in ${languageName}.`,
    'Use plain text only (no markdown symbols like *, #, or backticks).',
    'First, determine whether the subject is a REAL LIVING PLANT, a FAKE / ARTIFICIAL PLANT (plastic, silk, fabric, paper, foam, resin, dried/preserved, toy/model, or digital illustration), or NOT A PLANT.',
    '',
    'If it is a REAL LIVING PLANT, include all 8 numbered sections below with translated section titles and 2 to 4 detailed, practical sentences per section:',
    '1. Authenticity & Plant Identification (Explicitly confirm it is a real living plant with visual cues, plus common name, scientific name, botanical family, and native origin)',
    '2. Visual Health & Symptom Assessment (Overall vigor, leaf/stem/flower condition, and signs of stress or disease)',
    '3. Light & Temperature Requirements (Ideal sunlight exposure, daily hours, temperature, and humidity)',
    '4. Watering & Soil Guidelines (Watering frequency, soil moisture check, ideal soil mix, pH, and drainage)',
    '5. Nutrition, Pruning & Maintenance (Fertilizer type/schedule, pruning method, and repotting tips)',
    '6. Pests, Diseases & Prevention (Likely pests or infections, early warning signs, and preventive care)',
    '7. Safety & Toxicity (Whether toxic or safe for pets and humans)',
    '8. 7-Day Action Checklist (Immediate practical steps the owner should take this week)',
    '',
    'If it is a FAKE / ARTIFICIAL PLANT, do NOT recommend watering, soil, or fertilizer. Instead write 5 numbered sections with translated section titles:',
    '1. Authenticity Detection (Explicitly state this is a fake/artificial plant and list the visual clues such as plastic seams, uniform synthetic sheen, fabric edges, glued foam/stones, or unnatural symmetry)',
    '2. Modeled Plant Species (Identify which real plant species it is designed to imitate, if recognizable)',
    '3. Material & Placement Assessment (Likely material such as plastic, silk, or resin, and whether indoor/outdoor UV exposure could fade it)',
    '4. Cleaning & Maintenance Tips (How to dust, wash safely, reshape stems, and protect color without water damage)',
    '5. Real-Plant Care Note (Briefly note what care the real living species would need if the owner wants a live plant instead)',
    '',
    'If the image does NOT show any real or artificial plant, clearly state in section "1. Subject Detection" that no plant was detected, briefly describe what is in the image, and ask the user to upload a clear photo of a plant.',
  ].join('\n');
}

/** Render plain-text AI analysis with highlighted section headers inside PDFKit. */
function renderAnalysisContent(doc, rawText) {
  const lines = rawText.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      doc.moveDown(0.35);
      continue;
    }

    const isSectionHeader = /^\d+\.\s+/.test(line) || (line.length <= 65 && line.endsWith(':'));
    if (isSectionHeader) {
      if (doc.y > doc.page.height - doc.page.margins.bottom - 55) {
        doc.addPage();
      }
      doc.moveDown(0.35);
      doc.fillColor('#166534').fontSize(12).text(line, { lineGap: 3, align: 'left' });
      doc.moveDown(0.15);
    } else {
      doc.fillColor('#334155').fontSize(10.5).text(line, {
        lineGap: 3.5,
        paragraphGap: 4,
        align: 'left',
      });
    }
  }
}

router.post('/analyze', ensureAuthenticated, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
    const imageData = req.file.buffer.toString('base64');
    const lang = resolveLanguage(req.body?.language);
    const prompt = buildAnalysisPrompt(lang.name);
    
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
          prompt,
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

    const cleanPlantInfo = (plantInfo || '').replace(/[\*`]/g, '').replace(/^#+\s*/gm, '');
    res.json({
      result: cleanPlantInfo,
      image: `data:${req.file.mimetype};base64,${imageData}`,
      language: lang.code,
    });
  } catch (err) {
    console.error('Error analyzing image:', err);
    res.status(500).json({ error: 'Error analyzing image: ' + (err.message || 'Unknown error') });
  }
});

router.post('/download', ensureAuthenticated, async (req, res) => {
  try {
    const { result, image, language } = req.body || {};
    const lang = resolveLanguage(language);
    const fontPath = path.join(FONTS_DIR, lang.font);

    const doc = new PDFDocument({
      margin: 50,
      size: 'A4',
      bufferPages: true,
      info: {
        Title: 'Plant Analysis Report',
        Author: 'PlantScan AI',
      },
    });

    if (fs.existsSync(fontPath)) {
      doc.font(fontPath);
    }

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

    // --- Header Banner ---
    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const headerTop = doc.y;
    doc.rect(50, headerTop, pageWidth, 66).fill('#f0fdf4');
    doc.rect(50, headerTop, 5, 66).fill('#27ae60');

    doc.fillColor('#166534').fontSize(22).text('PlantScan', 65, headerTop + 10);
    doc.fillColor('#475569').fontSize(12).text(lang.labels.subtitle, 65, headerTop + 38);
    doc.y = headerTop + 76;

    // Metadata Row
    const metaY = doc.y;
    doc.fillColor('#64748b').fontSize(9.5).text(`${lang.labels.languageLabel}: ${lang.displayName}`, 50, metaY);
    doc
      .fillColor('#64748b')
      .fontSize(9.5)
      .text(`${lang.labels.generatedOn}: ${new Date().toLocaleString()}`, 50, metaY, {
        width: pageWidth,
        align: 'right',
      });
    doc.moveDown(0.6);

    doc.strokeColor('#cbd5e1').lineWidth(0.8).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.8);

    // --- Analysis Content ---
    doc.fillColor('#0f172a').fontSize(15).text(lang.labels.resultsTitle, 50);
    doc.moveDown(0.4);

    const cleanText = (result || lang.labels.noData).replace(/\*/g, '');
    renderAnalysisContent(doc, cleanText);

    doc.moveDown(0.8);
    if (doc.y > doc.page.height - doc.page.margins.bottom - 45) {
      doc.addPage();
    }
    doc.strokeColor('#e2e8f0').lineWidth(0.8).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(0.4);
    doc.fillColor('#64748b').fontSize(9).text(lang.labels.disclaimer, { lineGap: 2.5 });

    // --- Plant Photo Embed ---
    if (image && typeof image === 'string' && image.length > 50) {
      try {
        const base64Data = image.includes('base64,') ? image.split('base64,')[1] : image;
        const imgBuffer = Buffer.from(base64Data.trim(), 'base64');
        if (imgBuffer.length > 0) {
          doc.addPage();
          doc.fillColor('#166534').fontSize(16).text(lang.labels.photoTitle, { align: 'center' });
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

    // --- Page Footers ---
    const range = doc.bufferedPageRange();
    for (let i = 0; i < range.count; i++) {
      doc.switchToPage(i);
      const savedBottom = doc.page.margins.bottom;
      doc.page.margins.bottom = 0;
      doc
        .fillColor('#94a3b8')
        .fontSize(8.5)
        .text(`PlantScan | ${i + 1} / ${range.count}`, 50, doc.page.height - 32, {
          width: pageWidth,
          align: 'center',
          lineBreak: false,
        });
      doc.page.margins.bottom = savedBottom;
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
