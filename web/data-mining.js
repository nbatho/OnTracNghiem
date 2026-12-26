function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function initializeExams(questions, mockExams, chapters) {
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
        const chapter = chapters[Object.keys(question.chapters)[0]];
        const pages = question.pages.length ? ` · trang PDF ${question.pages.join(', ')}` : '';
        item.append(element('p', `Chương ${chapter} · ${question.basis}${pages}`, 'source'));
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
    const title = paper.every(q => q.topic === 'final-review') ? 'Final Review · Ptweb' : `Mock Exam ${index + 1}`;
    selector.add(new Option(`${title} · ${paper.length} questions`, index));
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

export function initializeMining({ questions, mockExams, chapters }) {
  initializeExams(questions, mockExams, chapters);
  document.getElementById('mining-actions').hidden = false;
}
