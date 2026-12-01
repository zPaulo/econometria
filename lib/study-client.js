const pagesBuild = process.env.NEXT_PUBLIC_PAGES_BUILD === 'true';
const progressPrefix = 'econometria:resposta:';
let studyData;

async function getJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`Falha ao carregar ${url} (${response.status})`);
  return response.json();
}

function loadStudyData() {
  studyData ??= getJson(`${process.env.NEXT_PUBLIC_BASE_PATH}/dados.json`).catch(error => {
    studyData = undefined;
    throw error;
  });
  return studyData;
}

export async function getThemes() {
  if (!pagesBuild) return getJson('/api/themes');
  return (await loadStudyData()).themes;
}

export async function getLesson(id) {
  if (!pagesBuild) return getJson(`/api/lessons/${id}`);
  const { themes, lessons } = await loadStudyData();
  return {
    theme: themes.find(theme => String(theme.id) === id),
    lesson: lessons.find(lesson => String(lesson.theme_id) === id),
  };
}

export async function getQuestions(id) {
  if (!pagesBuild) return getJson(`/api/questions/${id}`);
  const { themes, questions } = await loadStudyData();
  return {
    theme: themes.find(theme => String(theme.id) === id),
    questions: questions.filter(question => String(question.theme_id) === id),
  };
}

export async function getGlossary() {
  if (!pagesBuild) return getJson('/api/glossary');
  return (await loadStudyData()).glossary;
}

export async function getConcept(slug) {
  if (!pagesBuild) return getJson(`/api/conceito/${slug}`);
  return (await loadStudyData()).concepts.find(concept => concept.slug === slug) ?? null;
}

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export async function getExam() {
  if (!pagesBuild) return getJson('/api/simulado');
  const { questions } = await loadStudyData();
  return {
    success: true,
    data: shuffled(questions).slice(0, 10).map(question => ({
      ...question,
      options: shuffled(question.options),
    })),
  };
}

export async function recordAnswer(question, isCorrect) {
  if (!pagesBuild) {
    return getJson('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question_id: question.id, is_correct: isCorrect }),
    });
  }

  // A separate record for each answer avoids overwriting answers from other tabs.
  localStorage.setItem(`${progressPrefix}${crypto.randomUUID()}`, JSON.stringify({
    theme_id: question.theme_id,
    concept_slug: question.concept_slug,
    is_correct: Boolean(isCorrect),
  }));
}

function countAnswer(groups, field, answer) {
  const key = answer[field];
  if (key == null) return;

  const group = groups.get(key) ?? { [field]: key, total_answers: 0, correct_answers: 0 };
  group.total_answers++;
  group.correct_answers += Number(answer.is_correct);
  groups.set(key, group);
}

export async function getProgress() {
  if (!pagesBuild) return getJson('/api/progress');

  const themes = new Map();
  const concepts = new Map();
  for (const key of Object.keys(localStorage)) {
    if (!key.startsWith(progressPrefix)) continue;
    const entry = localStorage.getItem(key);
    if (!entry) continue;

    const answer = JSON.parse(entry);
    countAnswer(themes, 'theme_id', answer);
    countAnswer(concepts, 'concept_slug', answer);
  }
  return {
    success: true,
    themes: [...themes.values()].sort((a, b) => a.theme_id - b.theme_id),
    concepts: [...concepts.values()],
  };
}
