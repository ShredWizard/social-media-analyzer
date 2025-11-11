const express = require('express');
const multer = require('multer');
const cors = require('cors');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');
const natural = require('natural');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('uploads'));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir);
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and images are allowed.'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Text analysis function
function analyzeContent(text) {
  const suggestions = [];
  
  // Basic analysis
  const wordCount = text.split(/\s+/).length;
  const sentenceCount = text.split(/[.!?]+/).length - 1;
  const hashtagCount = (text.match(/#\w+/g) || []).length;
  const mentionCount = (text.match(/@\w+/g) || []).length;
  
  // Engagement suggestions
  if (wordCount < 50) {
    suggestions.push("Consider adding more details to make your post more engaging");
  } else if (wordCount > 280) {
    suggestions.push("Your post might be too long for optimal engagement. Consider shortening it.");
  }
  
  if (hashtagCount === 0) {
    suggestions.push("Add relevant hashtags to increase discoverability");
  } else if (hashtagCount > 5) {
    suggestions.push("Consider using fewer, more relevant hashtags (3-5 is optimal)");
  }
  
  if (mentionCount === 0) {
    suggestions.push("Mention relevant accounts or brands to increase engagement");
  }
  
  // Check for questions (engagement driver)
  if (!text.includes('?') && !text.includes('what') && !text.includes('how') && !text.includes('why')) {
    suggestions.push("Try asking a question to encourage comments and engagement");
  }
  
  // Check for call-to-action
  const ctas = ['check out', 'click here', 'learn more', 'sign up', 'download', 'share'];
  const hasCTA = ctas.some(cta => text.toLowerCase().includes(cta));
  if (!hasCTA) {
    suggestions.push("Include a clear call-to-action to guide your audience");
  }
  
  return {
    wordCount,
    sentenceCount,
    hashtagCount,
    mentionCount,
    suggestions: suggestions.length > 0 ? suggestions : ["Your content looks good! Consider testing different posting times for optimal engagement."]
  };
}

// Upload and analyze endpoint
app.post('/api/analyze', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    let extractedText = '';

    // Process based on file type
    if (req.file.mimetype === 'application/pdf') {
      // PDF processing
      const dataBuffer = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
    } else {
      // Image processing with OCR
      const result = await Tesseract.recognize(
        req.file.path,
        'eng',
        { logger: m => console.log(m) }
      );
      extractedText = result.data.text;
    }

    // Clean up uploaded file
    fs.unlinkSync(req.file.path);

    if (!extractedText.trim()) {
      return res.status(400).json({ error: 'No text could be extracted from the file' });
    }

    // Analyze the content
    const analysis = analyzeContent(extractedText);

    res.json({
      success: true,
      extractedText: extractedText.substring(0, 1000) + (extractedText.length > 1000 ? '...' : ''),
      analysis
    });

  } catch (error) {
    console.error('Error processing file:', error);
    res.status(500).json({ 
      error: 'Error processing file: ' + error.message 
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running!' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});