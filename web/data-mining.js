function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function studyList(entries) {
  const list = element('ul');
  for (const entry of entries) list.append(element('li', entry));
  return list;
}

function renderChapterGuide({ topics, formulaGroups, workedExample, exercises = [], questionSlugs = [] }, chapterId, questionById) {
  const guide = element('div', '', 'chapter-study-guide');
  guide.lang = 'vi';
  guide.append(element('h3', 'Kiến thức cần nắm'), studyList(topics));
  guide.append(element('h3', 'Công thức cần dùng'));
  for (const { title, items } of formulaGroups) {
    guide.append(element('h4', title), studyList(items));
  }
  const exampleTitle = element('h4', workedExample.title);
  const exampleQuestion = element('p', workedExample.question);
  exampleTitle.lang = exampleQuestion.lang = 'en';
  guide.append(
    element('h3', 'Ví dụ giải mẫu'),
    exampleTitle,
    exampleQuestion,
    element('p', workedExample.solution),
    element('p', workedExample.source, 'source'),
  );
  guide.append(element('h3', 'Bài tập tự luyện'));
  guide.append(element('p', 'Tự giải câu hỏi tiếng Anh trước khi mở lời giải.'));
  for (const [index, { title, pages, question, solution }] of exercises.entries()) {
    const exercise = element('div', '', 'chapter-study-exercise');
    const heading = element('h4', `${index + 1}. ${title}`);
    const prompt = element('p', question);
    heading.lang = prompt.lang = 'en';
    const answer = element('details');
    answer.append(element('summary', 'Xem lời giải'), element('p', solution));
    exercise.append(heading, element('p', `Data.pdf · trang ${pages}`, 'source'), prompt, answer);
    guide.append(exercise);
  }
  for (const [index, slug] of questionSlugs.entries()) {
    const { text, choices, answer, explanationVi, basis } = questionById.get(`dm${chapterId}-${slug}`);
    const exercise = element('div', '', 'chapter-study-exercise');
    const prompt = element('p', text);
    const options = studyList(choices.map(choice => `${choice.id}. ${choice.text}`));
    prompt.lang = options.lang = 'en';
    const correct = choices.find(choice => choice.id === answer);
    const answerDetails = element('details');
    const answerText = element('p', '', 'exam-answer');
    const correctText = element('span', `${correct.id}. ${correct.text}`);
    correctText.lang = 'en';
    answerText.append('Đáp án ', correctText);
    answerDetails.append(element('summary', 'Xem lời giải'), answerText, element('p', explanationVi));
    exercise.append(element('h4', `Câu ${exercises.length + index + 1}`), prompt, options, answerDetails, element('p', basis, 'source'));
    guide.append(exercise);
  }
  return guide;
}

function renderGuide({ chapters, references }, questions) {
  const container = document.getElementById('mining-review-content');
  const questionById = new Map(questions.map(question => [question.id, question]));
  const instructions = element('p', 'Ưu tiên sáu chương có slide riêng. Xem kiến thức, công thức và ví dụ giải mẫu trước khi làm câu tự luyện.');
  instructions.lang = 'vi';
  container.append(instructions);
  for (const { id, title, slides, points, example, studyGuide } of chapters) {
    const section = element('details');
    section.append(element('summary', `${id}. ${title}`));
    if (studyGuide) {
      section.append(renderChapterGuide(studyGuide, id, questionById));
    } else {
      section.append(studyList(points), element('h3', 'Worked example'), element('p', example));
    }
    section.append(element('p', [slides, `Han, Pei & Tong (4th ed.), Chapter ${id}`].filter(Boolean).join(' · '), 'source'));
    container.append(section);
  }
  const sources = element('ul');
  for (const { title, url } of references) {
    const link = element('a', title);
    link.href = url;
    const item = element('li');
    item.append(link);
    sources.append(item);
  }
  container.append(element('h3', 'References'), sources);
}

function initializeExams(questions, mockExams) {
  const dialog = document.getElementById('mining-exam');
  const selector = document.getElementById('mining-exam-select');
  const form = document.getElementById('mining-exam-form');
  const questionList = document.getElementById('mining-exam-questions');
  const submit = document.getElementById('mining-exam-submit');
  const restart = document.getElementById('mining-exam-restart');
  const questionById = new Map(questions.map(question => [question.id, question]));
  const papers = mockExams.map(ids => ids.map(id => questionById.get(id)));
  const attempts = papers.map(() => ({ answers: new Map(), submitted: false }));
  const score = element('p', '', 'exam-score');
  score.setAttribute('role', 'status');
  score.tabIndex = -1;
  selector.after(score);

  function renderExam() {
    const paper = papers[selector.value];
    const { answers, submitted } = attempts[selector.value];
    let correct = 0;
    questionList.replaceChildren();
    for (const [index, question] of paper.entries()) {
      const item = element('fieldset', '', 'exam-question');
      item.append(element('legend', `${index + 1}. ${question.text}`));
      const questionTranslation = element('p', question.textVi, 'question-translation');
      questionTranslation.lang = 'vi';
      item.append(questionTranslation);
      for (const choice of question.choices) {
        const label = element('label');
        const input = element('input');
        input.type = 'radio';
        input.name = question.id;
        input.value = choice.id;
        input.disabled = submitted;
        input.checked = answers.get(question.id) === choice.id;
        label.append(input, ` ${choice.id}. ${choice.text}`);
        item.append(label);
      }
      if (submitted) {
        const answer = question.choices.find(choice => choice.id === question.answer);
        const selected = answers.get(question.id);
        if (selected === question.answer) correct++;
        const result = selected === question.answer ? 'Correct' : selected ? 'Incorrect' : 'Unanswered';
        item.append(element('p', `${result} · Answer ${answer.id}. ${answer.text}`, 'exam-answer'));
        item.append(element('p', question.explanation));
        const translation = element('p', '', 'explanation-vi');
        translation.lang = 'vi';
        translation.append(element('strong', 'Giải thích tiếng Việt · '), question.explanationVi);
        item.append(translation);
      }
      questionList.append(item);
    }
    submit.hidden = submitted;
    restart.hidden = !submitted;
    score.textContent = submitted
      ? `Score: ${correct}/${paper.length} · Unanswered: ${paper.length - answers.size}`
      : `Answered: ${answers.size}/${paper.length}`;
  }

  for (const [index, paper] of papers.entries()) {
    selector.add(new Option(`Mock Exam ${index + 1} · ${paper.length} questions`, index));
  }
  selector.addEventListener('change', renderExam);
  form.addEventListener('change', ({ target }) => {
    if (target.type !== 'radio') return;
    const { answers } = attempts[selector.value];
    answers.set(target.name, target.value);
    score.textContent = `Answered: ${answers.size}/${papers[selector.value].length}`;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    attempts[selector.value].submitted = true;
    renderExam();
    score.focus();
  });
  restart.addEventListener('click', () => {
    attempts[selector.value] = { answers: new Map(), submitted: false };
    renderExam();
    selector.focus();
  });
  document.getElementById('open-mining-exam').addEventListener('click', () => {
    renderExam();
    dialog.showModal();
  });
}

export function initializeMining({ questions, review, mockExams }) {
  renderGuide(review, questions);
  document.getElementById('open-mining-review').addEventListener('click', () => {
    document.getElementById('mining-review').showModal();
  });
  initializeExams(questions, mockExams);
  document.getElementById('mining-actions').hidden = false;
}
