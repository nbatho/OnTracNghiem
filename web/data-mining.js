function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function renderData(details) {
  const [heading, ...lines] = details.split('\n');
  let headers, rows;
  if (heading === 'Transactions') {
    headers = ['Transaction', 'Items'];
    rows = lines.map(line => line.split(': '));
  } else if (heading.startsWith('Dissimilarity matrix in the order ')) {
    headers = ['Point', ...heading.slice('Dissimilarity matrix in the order '.length).split(', ')];
    rows = lines.map(line => line.split(/: |, /));
  } else if (heading.includes(' | ')) {
    headers = heading.split(' | ');
    rows = lines.map(line => line.split(' | '));
  }
  if (!headers || rows.some(row => row.length !== headers.length)) {
    return element('p', details, 'question-data');
  }
  const wrapper = element('div', '', 'mining-table');
  const table = element('table');
  table.lang = 'en';
  const head = table.createTHead().insertRow();
  for (const name of headers) head.append(element('th', name));
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().textContent = value;
  }
  wrapper.append(table);
  return wrapper;
}

export function appendContext(container, { details, figure }, onLoad) {
  if (details) container.append(renderData(details));
  if (figure) {
    const image = element('img', '', 'question-figure');
    image.alt = 'Hình minh họa cho câu hỏi';
    if (onLoad) image.addEventListener('load', onLoad, { once: true });
    image.src = figure;
    container.append(image);
  }
}

export function renderVietnameseSolution(explanationVi) {
  const solution = element('div', '', 'explanation-vi');
  solution.lang = 'vi';
  const steps = explanationVi.split('\n');
  if (steps.length === 1) solution.append(element('p', steps[0]));
  else {
    const list = element('ol');
    for (const step of steps) list.append(element('li', step));
    solution.append(list);
  }
  return solution;
}

export function appendSolution(container, question) {
  const english = element('details', '', 'solution-en');
  const text = element('p', question.explanation);
  text.lang = 'en';
  english.append(element('summary', 'Xem giải thích tiếng Anh'), text);
  container.append(renderVietnameseSolution(question.explanationVi), english);
}

function bankEntry(question, number, chapter, level) {
  const item = element('article', '', 'bank-entry');
  const meta = element('div', '', 'bank-meta');
  const kind = question.kind === 'calculation' ? 'Bài tính' : 'Lý thuyết';
  meta.append(element('span', `Câu ${number}`, 'question-index'), `Chương ${chapter} · ${kind} · ${level}`);
  const prompt = element('h3', question.text);
  prompt.lang = 'en';
  item.append(meta, prompt, element('p', question.textVi, 'question-translation'));
  appendContext(item, question);

  const choices = element('ul', '', 'bank-choices');
  choices.lang = 'en';
  for (const choice of question.choices) {
    const row = element('li');
    row.append(element('strong', `${choice.id}.`), choice.text);
    choices.append(row);
  }
  const solution = element('details');
  const answer = question.choices.find(choice => choice.id === question.answer);
  const key = element('p', 'Đáp án đúng · ', 'bank-answer');
  const answerText = element('span', `${answer.id}. ${answer.text}`);
  answerText.lang = 'en';
  key.append(answerText);
  solution.append(element('summary', 'Xem đáp án và lời giải'), key, renderVietnameseSolution(question.explanationVi));
  const pages = question.pages.length ? ` · trang PDF ${question.pages.join(', ')}` : '';
  const source = element('p', '', 'source');
  if (question.basisUrl) {
    const link = element('a', question.basis);
    link.href = question.basisUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    source.append(link);
  } else {
    source.append(question.basis);
  }
  source.append(pages);
  solution.append(source);
  item.append(choices, solution);
  return item;
}

function searchText(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd');
}

export function initializeQuestionBank(questions, chapters, levels) {
  const form = document.getElementById('bank-filters');
  const { query, chapter, kind, level } = form.elements;
  const summary = document.getElementById('bank-summary');
  const list = document.getElementById('bank-questions');
  document.getElementById('bank-dialog').classList.add('mining-bank');
  document.getElementById('bank-context').hidden = true;
  document.getElementById('bank-title').textContent = 'Tất cả câu hỏi · Khai phá dữ liệu';
  for (const [id, label] of Object.entries(chapters)) chapter.add(new Option(label, id));
  for (const [id, label] of Object.entries(levels)) level.add(new Option(label, id));
  form.hidden = list.hidden = false;

  // Keep bank numbers and A–D labels independent of the active practice session.
  const entries = questions.map((question, index) => {
    const chapterId = Object.keys(question.chapters)[0];
    const item = bankEntry(question, index + 1, chapters[chapterId], levels[question.level]);
    const text = searchText([question.text, question.textVi, ...question.choices.map(c => c.text)].join(' '));
    return { question, item, text };
  });
  const empty = element('p', 'Không tìm thấy câu hỏi. Hãy thử từ khóa khác hoặc xóa bộ lọc.', 'bank-empty');
  list.append(...entries.map(entry => entry.item), empty);

  function filterBank() {
    const terms = searchText(query.value.trim()).split(/\s+/);
    let count = 0;
    let calculations = 0;
    for (const { question, item, text } of entries) {
      const match = (!chapter.value || Object.hasOwn(question.chapters, chapter.value))
        && (!kind.value || question.kind === kind.value)
        && (!level.value || question.level === level.value)
        && terms.every(term => text.includes(term));
      item.hidden = !match;
      if (!match) continue;
      count++;
      if (question.kind === 'calculation') calculations++;
    }
    empty.hidden = count > 0;
    summary.textContent = `${count} / ${questions.length} câu · ${calculations} bài tính · ${count - calculations} câu lý thuyết`;
    list.scrollTop = 0;
  }
  form.addEventListener('input', filterBank);
  form.addEventListener('submit', event => event.preventDefault());
  form.querySelector('button').addEventListener('click', () => {
    form.reset();
    filterBank();
  });
  filterBank();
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
      const prompt = element('legend', `${index + 1}. ${question.text}`);
      prompt.lang = 'en';
      item.append(prompt, element('p', question.textVi, 'question-translation'));
      appendContext(item, question);
      for (const choice of question.choices) {
        const label = element('label');
        const input = element('input');
        input.type = 'radio';
        input.name = question.id;
        input.value = choice.id;
        input.disabled = submitted;
        input.checked = answers.get(question.id) === choice.id;
        label.lang = 'en';
        label.append(input, `${choice.id}. ${choice.text}`);
        item.append(label);
      }
      if (submitted) {
        const answer = question.choices.find(choice => choice.id === question.answer);
        const selected = answers.get(question.id);
        if (selected === question.answer) correct++;
        const result = selected === question.answer ? 'Đúng' : selected ? 'Sai' : 'Chưa trả lời';
        item.append(element('p', `${result} · Đáp án ${answer.id}. ${answer.text}`, 'exam-answer'));
        appendSolution(item, question);
        const chapter = chapters[Object.keys(question.chapters)[0]];
        const pages = question.pages.length ? ` · trang PDF ${question.pages.join(', ')}` : '';
        item.append(element('p', `Chương ${chapter} · ${question.basis}${pages}`, 'source'));
      }
      questionList.append(item);
    }
    submit.hidden = submitted;
    restart.hidden = !submitted;
    score.textContent = submitted
      ? `Điểm ${correct}/${paper.length} · Chưa trả lời ${paper.length - answers.size}`
      : `Đã trả lời ${answers.size}/${paper.length}`;
  }

  for (const [index, paper] of papers.entries()) {
    const title = paper.every(q => q.topic === 'final-review') ? 'Ôn tập cuối kỳ · Ptweb' : `Đề ${index + 1}`;
    selector.add(new Option(`${title} · ${paper.length} câu`, index));
  }
  selector.addEventListener('change', renderExam);
  form.addEventListener('change', ({ target }) => {
    if (target.type !== 'radio') return;
    const { answers } = attempts[selector.value];
    answers.set(target.name, target.value);
    score.textContent = `Đã trả lời ${answers.size}/${papers[selector.value].length}`;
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
