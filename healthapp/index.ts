import express from 'express';
import { calculateBmi } from './bmiCalculator.ts';
import { calculateExercises } from './exerciseCalculator.ts';
import { isNotNumber } from './utils.ts';

const app = express();
app.use(express.json());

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

app.post('/exercises', (req, res) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
  const { daily_exercises, target } = req.body;

  if (daily_exercises === undefined || target === undefined) {
    res.status(400).json({ error: 'parameters missing' });
    return;
  }

  if (
    typeof target === 'boolean' ||
    target === '' ||
    isNotNumber(target) ||
    !Array.isArray(daily_exercises) ||
    daily_exercises.length === 0 ||
    daily_exercises.some(
      (hours) => typeof hours === 'boolean' || hours === '' || isNotNumber(hours)
    )
  ) {
    res.status(400).json({ error: 'malformatted parameters' });
    return;
  }

  const parsedTarget = Number(target);
  const parsedExercises = daily_exercises.map((hours) => Number(hours));
  const result = calculateExercises(parsedExercises, parsedTarget);

  res.json(result);
});

const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
