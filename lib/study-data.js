import { DatabaseSync } from 'node:sqlite';

function query(sql) {
  const database = new DatabaseSync('econometria.db', { readOnly: true });
  try {
    return database.prepare(sql).all();
  } finally {
    database.close();
  }
}

export function getThemeParams() {
  return query('SELECT id FROM themes ORDER BY id').map(({ id }) => ({ id: String(id) }));
}

export function getConceptParams() {
  return query('SELECT slug FROM concepts ORDER BY slug');
}

export function exportStudyData() {
  const optionsByQuestion = Map.groupBy(
    query('SELECT id, question_id, text, is_correct, specific_explanation FROM options ORDER BY id'),
    option => option.question_id,
  );
  const questions = query(
    'SELECT id, theme_id, text, image_url, general_explanation, concept_slug FROM questions ORDER BY id',
  ).map(question => ({
    ...question,
    options: (optionsByQuestion.get(question.id) ?? []).map(option => ({
      ...option,
      is_correct: option.is_correct === 1,
    })),
  }));

  return {
    themes: query('SELECT id, name, description FROM themes ORDER BY id'),
    lessons: query('SELECT theme_id, video_url, content_md FROM lessons ORDER BY theme_id'),
    questions,
    concepts: query('SELECT slug, title, content_md FROM concepts ORDER BY slug'),
    glossary: query('SELECT id, term, definition FROM glossary ORDER BY id'),
  };
}
