const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const morgan = require('morgan');           
const helmet = require('helmet');           
const compression = require('compression'); 
const rateLimit = require('express-rate-limit'); 
const { body, validationResult } = require('express-validator'); 

const { trainModel, predict } = require('./model');

const app = express();
const PORT = 5000;

// --- 1. STRICT CORS POLICY ---
// Only requests originating from this specific URL are allowed.
// If you try to call this API from Postman or a different port, it will fail.
const corsOptions = {
    origin: 'http://localhost:5173', 
    optionsSuccessStatus: 200 // Some legacy browsers (IE11, various SmartTVs) choke on 204
};
app.use(cors(corsOptions));

// --- 2. SECURITY HEADERS ---
app.use(helmet());

// --- 3. LOGGING ---
app.use(morgan('dev'));

// --- 4. COMPRESSION ---
app.use(compression());

// --- 5. RATE LIMITING ---
// Allow only 100 requests per 15 minutes per IP address
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 100, 
  message: { error: "Too many requests, please try again later." }
});
app.use('/api/', limiter);

// Standard Body Parser
app.use(bodyParser.json());

// --- INITIALIZATION ---
(async () => {
    console.log("⏳ Initializing AI Model...");
    await trainModel();
})();

// --- ROUTES ---

app.post('/api/predict', 
    // --- 6. DATA VALIDATION ---
    [
        body('area').isNumeric().withMessage('Area must be a number'),
        body('bedrooms').isInt({ min: 1 }).withMessage('Bedrooms must be at least 1'),
        body('parking').isInt({ min: 0, max: 3}).withMessage('Parking must be between 0 and 3'),
        body('furnishing').isIn([0, 1, 2]).withMessage('Invalid furnishing status'),
        body('mainroad').isIn([0, 1]),
        body('guestroom').isIn([0, 1]),
        body('basement').isIn([0, 1]),
        body('hotwater').isIn([0, 1])
    ],
    (req, res) => {
        // Check if validation passed
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            // Run the AI Logic
            const price = predict(req.body);
            
            res.json({ 
                success: true, 
                price: Math.round(price) 
            });
        } catch (err) {
            console.error("Prediction Error:", err.message);
            res.status(500).json({ success: false, error: "Internal Server Error" });
        }
    }
);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Something broke!' });
});

app.listen(PORT, () => {
    console.log(`Secure Backend running on http://localhost:${PORT}`);
});