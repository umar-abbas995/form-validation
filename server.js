const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const { validateSubmission } = require('./src/validation');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed.'));
    }
  }
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/api/submit', upload.single('avatar'), (req, res) => {
  try {
    const result = validateSubmission(req.body, req.file);

    if (!result.valid) {
      return res.status(400).json({ success: false, errors: result.errors });
    }

    return res.status(200).json({
      success: true,
      message: 'Submission received successfully. We will follow up shortly.'
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Unexpected server error.' });
  }
});

app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    return res.status(400).json({ success: false, errors: { avatar: error.message } });
  }

  if (error) {
    return res.status(400).json({ success: false, errors: { avatar: error.message } });
  }

  next();
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

module.exports = app;
