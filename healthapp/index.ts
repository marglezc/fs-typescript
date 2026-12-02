import express from 'express';
import { calculateBmi } from './bmiCalculator.ts';
import { isNotNumber } from './utils.ts';

const app = express();

app.get('/hello', (_req, res) => {
  res.send('Hello Full Stack!');
});

app.get('/bmi', (req, res) => {
  const { height, weight } = req.query;

  if (
    typeof height !== 'string' ||
    typeof weight !== 'string' ||
    height.trim() === '' ||
    weight.trim() === '' ||
    isNotNumber(height) ||
    isNotNumber(weight) ||
    Number(height) <= 0 ||
    Number(weight) <= 0
  ) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  const parsedHeight = Number(height);
  const parsedWeight = Number(weight);
  const bmi = calculateBmi(parsedHeight, parsedWeight);

  res.json({
    weight: parsedWeight,
    height: parsedHeight,
    bmi,
  });
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
