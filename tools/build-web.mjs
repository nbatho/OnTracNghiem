import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const bank = JSON.parse(await readFile(new URL('../data/tthcm-question-bank.json', import.meta.url), 'utf8'));
const onthiptitBank = JSON.parse(await readFile(new URL('../data/tthcm-onthiptit.json', import.meta.url), 'utf8'));
const historyBank = JSON.parse(await readFile(new URL('../data/tthcm-history.json', import.meta.url), 'utf8'));
const references = { ...bank.textbookReferences, ...historyBank.references };
const gradedStatuses = new Set(['verified', 'reference_verified', 'user_confirmed', 'textbook_verified', 'source_key']);
const verifiedReviews = new Set(['verified', 'corrected', 'added']);
const chapterId = /^C[1-6]$/;
const chapterSupplementCounts = new Map(
  Object.values(bank.sourceSets).filter(set => set.chapter).map(set => [set.chapter, set.questionCount]),
);
const questions = [];
const excluded = [];

function resolveEvidence(entries, questionId) {
  return entries.map(({ referenceId, pages = [], locator }) => {
    const reference = references[referenceId];
    if (!reference || (!pages.length && !reference.url) || pages.some(page =>
      !Number.isInteger(page) || page < 1 || !reference.pageCount || page > reference.pageCount)) {
      throw new Error(`Nguồn hoặc trang căn cứ không hợp lệ cho ${questionId}`);
    }
    return { title: reference.title, url: reference.url, pages, locator };
  });
}

for (const question of bank.questions) {
  const { canonicalSource, sources, secondReview, textbookReview, status, choices, answer } = question;
  const chapterNumbers = new Map();
  for (const { sourceId, questionNumber, chapter: assignedChapter } of sources) {
    const originalChapter = chapterId.test(sourceId);
    const chapter = originalChapter ? sourceId : assignedChapter ?? bank.sourceSets[sourceId].chapter;
    if (!chapter) continue;
    const originalCount = originalChapter ? 0 : bank.sourceSets[chapter]?.questionCount ?? 0;
    const supplementCount = assignedChapter ? chapterSupplementCounts.get(chapter) ?? 0 : 0;
    const position = originalCount + supplementCount + questionNumber;
    chapterNumbers.set(chapter, Math.min(position, chapterNumbers.get(chapter) ?? Infinity));
  }

  const canonical = sources.find(({ sourceId, questionNumber }) =>
    sourceId === canonicalSource.sourceId && questionNumber === canonicalSource.questionNumber);
  const supportingSource = [canonical, ...sources].find(source => verifiedReviews.has(source?.review?.status));
  const review = supportingSource?.review ?? canonical?.review;
  const description = secondReview?.note ?? review?.reason;
  const shared = {
    id: question.id,
    text: question.question,
    choices,
    chapters: Object.fromEntries(chapterNumbers),
    explanation: description,
    pages: review?.pdfPages ?? [],
    basis: status === 'reference_verified'
      ? 'Rà soát theo giáo trình và sử liệu'
      : status === 'user_confirmed'
        ? 'Khóa đáp án LMS'
        : status === 'source_key'
          ? 'Khóa đáp án · ' + bank.sourceSets[canonicalSource.sourceId].label
          : 'Đối chiếu bài giảng PTIT',
    confidence: secondReview?.confidence ?? null,
  };
  if (textbookReview) {
    const evidence = resolveEvidence(textbookReview.evidence, question.id);
    if (['verified', 'corrected'].includes(textbookReview.status) && (!answer || !evidence.length)) {
      throw new Error(`Thiếu đáp án hoặc nguồn căn cứ cho ${question.id}`);
    }
    shared.textbookReview = {
      status: textbookReview.status,
      note: textbookReview.note,
      evidence,
    };
  }

  if (!description) throw new Error(`Thiếu giải thích cho ${question.id}`);
  if (!gradedStatuses.has(status) || !answer) {
    excluded.push(shared);
    continue;
  }
  if (question.type !== 'single_choice' || !choices.some(choice => choice.id === answer.choiceId)) {
    throw new Error(`Không thể chấm câu ${question.id}`);
  }
  questions.push({ ...shared, answer: answer.choiceId });
}

// These review notes refer to letters in the original LMS option order.
const lmsNotes = {
  'tthcm-lms-085': 'Bài giảng trình bày quyền độc lập, tự do, nền độc lập thật sự và mối liên hệ giữa độc lập với hạnh phúc của nhân dân. Mở rộng quan hệ đối ngoại không được đặt thành một tiểu mục ở đây.',
  'tthcm-lms-009': 'Bài giảng nêu vận động quần chúng, tổ chức các đoàn thể theo đối tượng và tập hợp các đoàn thể trong Mặt trận. Tổ chức hoạt động để tăng cường đoàn kết không được nêu thành một phương thức riêng trong mục này.',
  'tthcm-lms-073': 'Bài giảng xếp văn hóa là mục tiêu và động lực, văn hóa là một mặt trận và văn hóa phục vụ quần chúng vào phần vai trò của văn hóa. Bài giảng cũng nêu văn hóa do quần chúng sáng tạo, nên câu phủ định này chưa có đáp án rõ ràng khi đối chiếu.',
  'tthcm-lms-049': 'Bài giảng nêu các nhóm chuẩn mực gồm trung hiếu, cần kiệm liêm chính, thương yêu con người và tinh thần quốc tế. “Sống hài hòa, đảm bảo lợi ích của nhân dân” không phải tên một nhóm chuẩn mực trong mục này.',
};
const questionsById = new Map(bank.questions.map(question => [question.id, question]));
const lms = bank.sourceSets.LMS.userProvidedVersion.questionIdsInOrder.map((id, index) => {
  const source = questionsById.get(id)?.sources.find(entry => entry.sourceId === 'LMS' && entry.userProvidedVariant);
  const variant = source?.userProvidedVariant;
  if (
    variant?.position !== index + 1 ||
    !variant.choices.some(choice => choice.id === variant.answer?.choiceId) ||
    !source.review?.reason
  ) {
    throw new Error(`Dữ liệu LMS chưa đầy đủ cho câu ${id}`);
  }
  return {
    id,
    text: variant.question,
    choices: variant.choices,
    answer: variant.answer.choiceId,
    group: variant.group,
    groupQuestion: variant.questionNumber,
    basis: 'Khóa đáp án bản LMS',
    explanation: lmsNotes[id] ?? source.review.reason,
    pages: source.review.pdfPages ?? [],
    warning: source.review.status === 'invalid_question'
      ? 'Câu này được chấm theo khóa LMS. Bài giảng chưa cho một đáp án rõ ràng.'
      : null,
  };
});

const lastChapterPosition = new Map();
for (const question of [...questions, ...excluded]) {
  for (const [chapter, position] of Object.entries(question.chapters)) {
    lastChapterPosition.set(chapter, Math.max(lastChapterPosition.get(chapter) ?? 0, position));
  }
}

const usedIds = new Set(questionsById.keys());
function toChoices(choices) {
  return choices.map((text, index) => ({ id: String.fromCharCode(65 + index), text }));
}

for (const { id, chapter, text, choices, answer, explain } of onthiptitBank.questions) {
  if (
    !id || usedIds.has(id) || !chapterId.test(chapter) || !text?.trim() || !explain?.trim() ||
    !Array.isArray(choices) || choices.length < 2 ||
    choices.some(choice => typeof choice !== 'string' || !choice.trim()) ||
    !Number.isInteger(answer) || !choices[answer]
  ) {
    throw new Error(`Dữ liệu Ôn thi PTIT chưa hợp lệ cho câu ${id}`);
  }
  usedIds.add(id);
  const position = (lastChapterPosition.get(chapter) ?? 0) + 1;
  lastChapterPosition.set(chapter, position);
  const options = toChoices(choices);
  questions.push({
    id,
    text,
    choices: options,
    chapters: { [chapter]: position },
    answer: options[answer].id,
    explanation: explain,
    basis: 'Đáp án và giải thích từ Ôn thi PTIT',
    pages: [],
  });
}

const history = historyBank.questions.map(({ id, text, choices, answer, explain, evidence }) => {
  if (
    !id || usedIds.has(id) || !text?.trim() || !explain?.trim() ||
    !Array.isArray(choices) || choices.length !== 4 ||
    choices.some(choice => typeof choice !== 'string' || !choice.trim()) ||
    new Set(choices.map(choice => choice.trim())).size !== choices.length ||
    !Number.isInteger(answer) || !choices[answer] ||
    !Array.isArray(evidence) || !evidence.length
  ) {
    throw new Error(`Dữ liệu ôn mốc lịch sử và trích dẫn chưa hợp lệ cho câu ${id}`);
  }
  usedIds.add(id);
  const options = toChoices(choices);
  return {
    id,
    text,
    choices: options,
    answer: options[answer].id,
    textbookReview: { status: 'verified', note: explain, evidence: resolveEvidence(evidence, id) },
  };
});

const dist = new URL('../dist/', import.meta.url);
const miningReview = JSON.parse(await readFile(new URL('../data/data-mining-review.json', import.meta.url), 'utf8'));
const miningCalculations = JSON.parse(await readFile(new URL('../data/data-mining-calculations.json', import.meta.url), 'utf8'));
const miningRows = JSON.parse(await readFile(new URL('../data/data-mining-questions.json', import.meta.url), 'utf8'));
const slidePractice = JSON.parse(await readFile(new URL('../data/data-mining-slide-practice.json', import.meta.url), 'utf8'));
const studocu = JSON.parse(await readFile(new URL('../data/data-mining-studocu.json', import.meta.url), 'utf8'));
const finalReview = JSON.parse(await readFile(new URL('../data/data-mining-final-review.json', import.meta.url), 'utf8'));
const extraPractice = JSON.parse(await readFile(new URL('../data/data-mining-extra-practice.json', import.meta.url), 'utf8'));
const levelPractice = JSON.parse(await readFile(new URL('../data/data-mining-levels.json', import.meta.url), 'utf8'));
const vietnameseQuestions = JSON.parse(await readFile(new URL('../data/data-mining-questions-vi.json', import.meta.url), 'utf8'));
const vietnameseExplanations = JSON.parse(await readFile(new URL('../data/data-mining-explanations-vi.json', import.meta.url), 'utf8'));
const additionalMockExams = JSON.parse(await readFile(new URL('../data/data-mining-mock-exams.json', import.meta.url), 'utf8'));
const miningIds = new Set();
const miningStems = new Set();
const miningChapters = {};
const miningQuestions = [];
const miningTopics = {};
const miningLevels = {};
const mockExams = [[], []];

function addMiningQuestion(chapter, position, row, basis, topic, context) {
  const [slug, kind, text, choices, answer, explanation] = row;
  const id = `${chapter}-${slug}`;
  if (!slug || miningIds.has(id) || !['concept', 'calculation'].includes(kind) ||
      !text?.trim() || miningStems.has(text.trim()) || !explanation?.trim() || choices?.length !== 4 ||
      choices.some(choice => typeof choice !== 'string' || !choice.trim()) ||
      new Set(choices.map(choice => choice.trim())).size !== 4 || !Number.isInteger(answer) || !choices[answer]) {
    throw new Error(`Invalid Data Mining question ${id}`);
  }
  miningIds.add(id);
  miningStems.add(text.trim());
  const options = toChoices(choices);
  miningQuestions.push({
    id, kind, text, choices: options, answer: options[answer].id, explanation,
    chapters: { [chapter]: position }, basis, pages: [],
    ...(topic && { topic }),
    ...context,
  });
  return id;
}

for (const chapter of miningReview.chapters) {
  const key = `dm${chapter.id}`;
  const rows = miningRows[chapter.id];
  const perExam = chapter.slides ? 4 : 1;
  if (!chapter.title || !chapter.points?.length || !chapter.example || !rows || rows.length < perExam * 2) {
    throw new Error(`Incomplete Data Mining chapter ${chapter.id}`);
  }
  if (chapter.slides) {
    chapter.slideUrl = `data-mining-slides/${chapter.slides.toLowerCase().replaceAll(' ', '-')}`;
    const slideFile = await readFile(new URL(`../web/${chapter.slideUrl}`, import.meta.url));
    if (slideFile.toString('ascii', 0, 5) !== '%PDF-') {
      throw new Error(`Invalid lecture PDF for Chapter ${chapter.id}: ${chapter.slides}`);
    }
  }
  miningChapters[key] = `${chapter.id}. ${chapter.title}`;
  const source = `Han et al., Chapter ${chapter.id}`;
  const basis = chapter.slides ? `${chapter.slides} · ${source}` : source;
  for (const [index, row] of rows.entries()) {
    const id = addMiningQuestion(key, index + 1, row, basis);
    if (index < perExam * 2) mockExams[index % 2].push(id);
  }
  let position = rows.length;
  for (const topic of slidePractice.filter(topic => topic.chapter === chapter.id)) {
    const topicId = `topic-${topic.id}`;
    if (!chapter.slides || !topic.id || Object.hasOwn(miningTopics, topicId) ||
        !topic.title?.trim() || topic.slides?.length !== 2 ||
        !topic.slides.every(slide => Number.isInteger(slide) && slide > 0) ||
        topic.slides[0] > topic.slides[1] || !topic.questions?.length) {
      throw new Error(`Invalid Data Mining topic ${topic.id}`);
    }
    miningTopics[topicId] = topic.title;
    for (const row of topic.questions) {
      addMiningQuestion(key, ++position, row, `${chapter.slides} · slides ${topic.slides.join('–')}`, topicId);
    }
  }
}
if (slidePractice.length !== Object.keys(miningTopics).length) {
  throw new Error('A Data Mining topic refers to an unknown chapter');
}

function validCalculationField({ label, kind = 'number', value, tolerance = 0, unit }) {
  if (!label?.trim() || !Number.isFinite(tolerance) || tolerance < 0) return false;
  if (kind === 'number') return Number.isFinite(value) && (unit === undefined || unit === '%');
  if (!Array.isArray(value) || !value.length) return false;
  if (kind === 'text') return value.every(term => typeof term === 'string' && term.trim());
  return ['list', 'set'].includes(kind) && value.every(Number.isFinite);
}

for (const [chapterId, problems] of Object.entries(miningCalculations)) {
  const chapter = miningReview.chapters.find(({ id }) => String(id) === chapterId);
  if (!chapter?.slideUrl || !Array.isArray(problems) || problems.length < 2 || problems.some((problem, index) =>
    !problem.title?.trim() || !problem.question?.trim() || !problem.answer?.trim() ||
    !Number.isInteger(problem.page) || problem.page < 1 ||
    !Array.isArray(problem.steps) || problem.steps.length < 2 ||
    problem.steps.some(step => typeof step !== 'string' || !step.trim()) ||
    (index > 0 && (!problem.fields?.length || !problem.fields.every(validCalculationField)))
  )) {
    throw new Error(`Invalid calculation practice for Data Mining Chapter ${chapterId}`);
  }
  chapter.calculations = problems;
}

for (const { id, studyGuide } of miningReview.chapters) {
  const { workedExample, topics, formulaGroups, exercises = [], questionSlugs = [] } = studyGuide ?? {};
  if (!workedExample?.title || !workedExample.source || !workedExample.question || !workedExample.solution ||
      !topics?.length || !formulaGroups?.length || (!exercises.length && !questionSlugs.length)) {
    throw new Error(`Incomplete Data Mining study guide for Chapter ${id}`);
  }
  for (const { title, items } of formulaGroups) {
    if (!title || !items?.length || items.some(item => !item.title || (!item.lines?.length && !item.note))) {
      throw new Error(`Incomplete formula group for Chapter ${id}: ${title}`);
    }
  }
  for (const slug of questionSlugs) {
    if (!miningIds.has(`dm${id}-${slug}`)) {
      throw new Error(`Unknown study guide question dm${id}-${slug}`);
    }
  }
}

// Last question starting on each PDF page, beginning on page 2 after the cover.
const studocuPageEnds = [5, 9, 12, 16, 19, 23, 26, 30, 34, 36, 40, 44, 46, 51, 55,
  58, 63, 67, 70, 72, 73, 75, 80, 82, 85, 87, 90, 93, 97, 100];
for (const [index, question] of studocu.questions.entries()) {
  const [chapter, kind, text, choices, answer, explanation, details, figure] = question;
  const key = `dm${chapter}`;
  const sourceNumber = index + 1;
  if (!Object.hasOwn(miningChapters, key) || (figure && !/^[a-z-]+$/.test(figure))) {
    throw new Error(`Invalid Studocu question ${sourceNumber}`);
  }
  addMiningQuestion(key, miningQuestions.length + 1,
    [`studocu-de-${sourceNumber}`, kind, text, choices, answer, explanation],
    `Đề trắc nghiệm Data Mining · câu ${sourceNumber}`, 'studocu', {
      pages: sourceNumber === 100 ? [31, 32] : [2 + studocuPageEnds.findIndex(last => last >= sourceNumber)],
      ...(details && { details }),
      ...(figure && { figure: `data-mining-figures/${figure}.png` }),
    });
}

for (const [chapter, rows] of Object.entries(extraPractice.chapters)) {
  const key = `dm${chapter}`;
  for (const row of rows) {
    const reference = extraPractice.references[row[6]];
    if (!Object.hasOwn(miningChapters, key) || !reference?.title || !reference.url?.startsWith('https://')) {
      throw new Error(`Invalid Data Mining practice reference for ${row[0]}`);
    }
    addMiningQuestion(key, miningQuestions.length + 1, row, reference.title, 'extra-practice', {
      basisUrl: reference.url,
    });
  }
}

const levelSlideFiles = new Map(miningReview.chapters.map(({ id, slides }) => [String(id), slides]));
for (const { id: levelId, title, chapters } of levelPractice.levels) {
  const level = `level-${levelId}`;
  if (!levelId || !title?.trim() || Object.hasOwn(miningLevels, level)) {
    throw new Error(`Invalid Data Mining level ${levelId}`);
  }
  miningLevels[level] = title;
  for (const [chapter, rows] of Object.entries(chapters)) {
    const slideFile = levelSlideFiles.get(chapter);
    for (const row of rows) {
      const [slug, , , , , , slides, referenceId, details] = row;
      const reference = referenceId ? levelPractice.references[referenceId] : null;
      if (!slideFile || slides?.length !== 2 || !slides.every(slide => Number.isInteger(slide) && slide > 0) ||
          slides[0] > slides[1] || (referenceId && (!reference?.title || !reference.url?.startsWith('https://')))) {
        throw new Error(`Invalid slides or reference for ${levelId} question ${slug}`);
      }
      const range = slides[0] === slides[1] ? `slide ${slides[0]}` : `slides ${slides.join('–')}`;
      addMiningQuestion(`dm${chapter}`, miningQuestions.length + 1, [`${levelId}-${slug}`, ...row.slice(1, 6)],
        [`${slideFile} · ${range}`, reference?.title].filter(Boolean).join(' · '), undefined, {
          level,
          ...(reference && { basisUrl: reference.url }),
          ...(details && { details }),
        });
    }
  }
}

const finalReviewExam = [];
for (const [index, item] of finalReview.entries()) {
  const { source, page, chapter, kind, question, choices, answer, explanation, textVi, explanationVi, extension } = item;
  const level = `level-${item.level}`;
  if (!Object.hasOwn(miningLevels, level) || !levelSlideFiles.get(String(chapter)) ||
      !Number.isInteger(page) || page < 2 || page > 20 || !Number.isInteger(source) || source < 1 || source > 30) {
    throw new Error(`Invalid final review metadata at question ${index + 1}`);
  }
  const basis = `Ôn tập cuối kỳ · mục ${source}${extension ? ' · vận dụng thêm' : ''}`;
  const id = addMiningQuestion(`dm${chapter}`, miningQuestions.length + 1,
    [`final-review-${index + 1}`, kind, question, choices, answer, explanation],
    basis, 'final-review', { level, textVi, explanationVi, pages: [page] });
  if (!extension) {
    if (source !== finalReviewExam.length + 1) throw new Error(`Unexpected review topic ${source}`);
    finalReviewExam.push(id);
  }
}
if (finalReviewExam.length !== 30) throw new Error('Expected one exam question per final review topic');

const miningQuestionsById = new Map(miningQuestions.map(question => [question.id, question]));
for (const [levelId, ids] of Object.entries(levelPractice.existingQuestions)) {
  const level = `level-${levelId}`;
  for (const id of ids) {
    const question = miningQuestionsById.get(id);
    if (!Object.hasOwn(miningLevels, level) || !question || question.level) {
      throw new Error(`Invalid or repeated level for Data Mining question ${id}`);
    }
    question.level = level;
  }
}
const unleveled = miningQuestions.filter(question => !question.level).map(question => question.id);
if (unleveled.length) throw new Error(`Data Mining questions without a level: ${unleveled.join(', ')}`);
for (const [field, label, entries] of [
  ['textVi', 'translation', vietnameseQuestions],
  ['explanationVi', 'explanation', vietnameseExplanations],
]) {
  for (const [id, text] of Object.entries(entries)) {
    const question = miningQuestionsById.get(id);
    if (!question || !text?.trim()) throw new Error(`Invalid Vietnamese ${label} for Data Mining question ${id}`);
    question[field] = text;
  }
  const missing = miningQuestions.filter(question => !question[field]).map(question => question.id);
  if (missing.length) throw new Error(`Data Mining questions without a Vietnamese ${label}: ${missing.join(', ')}`);
}
for (const paper of additionalMockExams) {
  const examNumber = mockExams.length + 1;
  if (paper.length !== 30 || new Set(paper).size !== paper.length) {
    throw new Error(`Data Mining Mock Exam ${examNumber} must have 30 distinct questions`);
  }
  const selected = paper.map(id => {
    const question = miningQuestionsById.get(id);
    if (!question) throw new Error(`Unknown question ${id} in Data Mining Mock Exam ${examNumber}`);
    return question;
  });
  for (const { id, slides } of miningReview.chapters) {
    const expected = slides ? 3 : 2;
    const count = selected.filter(question => Object.hasOwn(question.chapters, `dm${id}`)).length;
    if (count !== expected) {
      throw new Error(`Data Mining Mock Exam ${examNumber} needs ${expected} questions from chapter ${id}, found ${count}`);
    }
  }
  if (selected.filter(question => question.kind === 'calculation').length !== 15) {
    throw new Error(`Data Mining Mock Exam ${examNumber} must have 15 calculation questions`);
  }
  if (mockExams.some(prior => prior.length === paper.length && paper.every(id => prior.includes(id)))) {
    throw new Error(`Duplicate Data Mining Mock Exam ${examNumber}`);
  }
  mockExams.push(paper);
}
mockExams.push(finalReviewExam);

// Keep original IDs for saved attempts, translations and mock papers. Only the
// six lecture chapters are exposed as study destinations.
const slideGuides = miningReview.chapters.filter(chapter => chapter.slides);
const guideById = new Map(slideGuides.map(chapter => [chapter.id, chapter]));
const textbookToSlide = { 3: 2, 5: 4, 7: 6, 9: 8, 10: 6, 12: 1 };
const byTopic = {
  'dm12-bias': 6, 'dm12-group-false-positive': 6, 'dm12-prequential': 6,
  'dm12-temporal': 6, 'dm12-reservoir-probability': 2, 'dm12-window-events': 2,
  'dm12-distributed': 2,
};
for (const { id, title, studyGuide } of miningReview.chapters) {
  if (guideById.has(id)) continue;
  const parent = guideById.get(textbookToSlide[id]);
  if (!parent) throw new Error(`No lecture for textbook chapter ${id}`);
  // Keep the exercises aligned with their assigned slide chapter.
  studyGuide.questionSlugs = studyGuide.questionSlugs.filter(slug =>
    (byTopic[`dm${id}-${slug}`] ?? textbookToSlide[id]) === parent.id);
  parent.supplements ??= [];
  parent.supplements.push({ id, title, studyGuide });
  delete miningChapters[`dm${id}`];
}
for (const question of miningQuestions) {
  const [key] = Object.keys(question.chapters);
  const original = Number(key.slice(2));
  const target = byTopic[question.id] ?? textbookToSlide[original] ?? original;
  if (!guideById.has(target)) throw new Error(`No slide chapter for ${question.id}`);
  question.chapters = { [`dm${target}`]: question.chapters[key] };
}

await mkdir(dist, { recursive: true });
await cp(new URL('../web/', import.meta.url), dist, { recursive: true });
await writeFile(new URL('questions.json', dist), JSON.stringify({ questions, excluded, lms, history }));
await writeFile(new URL('data-mining.json', dist), JSON.stringify({
  questions: miningQuestions, chapters: miningChapters, topics: miningTopics, levels: miningLevels, mockExams,
  review: { ...miningReview, chapters: slideGuides, references: [...miningReview.references, studocu.source] },
}));
console.log(`Đã tạo dist với ${questions.length} câu ngân hàng (gồm ${onthiptitBank.questions.length} câu bổ sung từ Ôn thi PTIT), ${lms.length} câu LMS, ${history.length} câu mốc lịch sử và trích dẫn, cùng ${excluded.length} câu tham khảo.`);
console.log(`Data Mining: ${miningQuestions.length} questions and ${mockExams.length} mock exams.`);
