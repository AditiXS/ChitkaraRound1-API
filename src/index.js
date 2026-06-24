const express = require('express');
const cors = require('cors');
const config = require('./config');
const { processBfhl } = require('./bfhl');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({
    message: 'BFHL API is running',
    endpoint: 'POST /bfhl',
    author: config.user_id,
  });
});

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;

    if (!data) {
      return res.status(400).json({ error: 'Missing "data" field in request body' });
    }

    const result = processBfhl(data);

    res.json({
      user_id: config.user_id,
      email_id: config.email_id,
      college_roll_number: config.college_roll_number,
      ...result,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(config.port, () => {
  console.log(`Server listening on port ${config.port}`);
});
