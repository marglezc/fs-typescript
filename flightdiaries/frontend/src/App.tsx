import axios from 'axios';
import { useEffect, useState } from 'react';
import diaryService from './services/diaryService.ts';
import type { NonSensitiveDiaryEntry, Visibility, Weather } from './types.ts';

interface ZodIssue {
  message: string;
}

const isZodErrorResponse = (data: unknown): data is { error: ZodIssue[] } => {
  if (!data || typeof data !== 'object' || !('error' in data)) {
    return false;
  }
  const { error } = data;
  return (
    Array.isArray(error) &&
    error.every(
      (issue) =>
        typeof issue === 'object' &&
        issue !== null &&
        'message' in issue &&
        typeof issue.message === 'string'
    )
  );
};

const App = () => {
  const [diaries, setDiaries] = useState<NonSensitiveDiaryEntry[]>([]);
  const [date, setDate] = useState('');
  const [visibility, setVisibility] = useState('');
  const [weather, setWeather] = useState('');
  const [comment, setComment] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    diaryService.getAll().then((initialDiaries) => {
      setDiaries(initialDiaries);
    });
  }, []);

  const showError = (message: string) => {
    setErrorMessage(message);
    setTimeout(() => {
      setErrorMessage(null);
    }, 5000);
  };

  const diaryCreation = async (event: React.SyntheticEvent) => {
    event.preventDefault();
    try {
      const addedDiary = await diaryService.create({
        date,
        visibility: visibility as Visibility,
        weather: weather as Weather,
        comment: comment || undefined,
      });
      setDiaries(diaries.concat(addedDiary));
      setDate('');
      setVisibility('');
      setWeather('');
      setComment('');
      setErrorMessage(null);
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        const data: unknown = error.response?.data;
        if (typeof data === 'string') {
          showError(data);
        } else if (isZodErrorResponse(data)) {
          const messages = data.error.map((issue) => issue.message).join('; ');
          showError(`Error: ${messages}`);
        } else {
          showError(`Error: ${error.message}`);
        }
      } else {
        showError('An unexpected error occurred');
      }
    }
  };

  return (
    <div>
      <h2>Add new entry</h2>
      {errorMessage && <p style={{ color: 'red' }}>{errorMessage}</p>}
      <form onSubmit={diaryCreation}>
        <div>
          date{' '}
          <input
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </div>
        <div>
          visibility{' '}
          <input
            value={visibility}
            onChange={(event) => setVisibility(event.target.value)}
          />
        </div>
        <div>
          weather{' '}
          <input
            value={weather}
            onChange={(event) => setWeather(event.target.value)}
          />
        </div>
        <div>
          comment{' '}
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
        <button type="submit">add</button>
      </form>

      <h2>Diary entries</h2>
      {diaries.map((diary) => (
        <div key={diary.id}>
          <h3>{diary.date}</h3>
          <div>visibility: {diary.visibility}</div>
          <div>weather: {diary.weather}</div>
        </div>
      ))}
    </div>
  );
};

export default App;
