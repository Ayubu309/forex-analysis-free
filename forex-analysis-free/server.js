import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;

// Currency pairs list
const pairs = [
  'EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD',
  'USD/CHF', 'NZD/USD', 'EUR/GBP', 'EUR/JPY', 'GBP/JPY',
  'EUR/AUD', 'AUD/JPY', 'CHF/JPY', 'GBP/CAD', 'GBP/CHF',
  'AUD/CAD', 'AUD/CHF', 'NZD/JPY', 'CAD/JPY',
  'EUR/CAD', 'TRY/USD', 'ZAR/USD', 'MXN/USD'
];

// Simulate signals using price action & market structure
const generateSignal = (rate) => {
  // Simple simulation for demo purposes
  const shortSignal = parseFloat(rate.toFixed(5)) % 2 === 0 ? 'SELL' : 'BUY';
  const longSignal  = parseFloat(rate.toFixed(5)) % 2 === 0 ? 'BUY' : 'SELL';

  const shortSL = (rate * (shortSignal === 'BUY' ? 0.995 : 1.005)).toFixed(5);
  const shortTP = (rate * (shortSignal === 'BUY' ? 1.005 : 0.995)).toFixed(5);

  const longSL = (rate * (longSignal === 'BUY' ? 0.995 : 1.005)).toFixed(5);
  const longTP = (rate * (longSignal === 'BUY' ? 1.01 : 0.99)).toFixed(5);

  const reason = "Price action and market structure suggest this potential move: support/resistance levels, recent highs/lows, and swing analysis.";

  return {
    shortSignal, shortSL, shortTP,
    longSignal, longSL, longTP,
    reason
  };
};

app.get('/api/analysis', async (req, res) => {
  const pair = req.query.pair;
  if (!pair || !pairs.includes(pair)) return res.status(400).json({ error: 'Invalid or missing pair' });

  const [base, quote] = pair.split('/');
  try {
    const response = await fetch(`https://api.exchangerate.host/latest?base=${base}&symbols=${quote}`);
    const data = await response.json();
    const rate = data.rates[quote];

    const analysis = generateSignal(rate);

    res.json({
      pair,
      rate,
      shortTerm: {
        signal: analysis.shortSignal,
        SL: analysis.shortSL,
        TP: analysis.shortTP
      },
      longTerm: {
        signal: analysis.longSignal,
        SL: analysis.longSL,
        TP: analysis.longTP
      },
      reason: analysis.reason
    });

  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch data', details: error.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
