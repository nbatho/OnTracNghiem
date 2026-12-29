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

function initializeExams({ questions, mockExams, chapters, examMinutes }) {
  const dialog = document.getElementById('mining-exam');
  const selector = document.getElementById('mining-exam-select');
  const start = document.getElementById('mining-exam-start');
  const form = document.getElementById('mining-exam-form');
  const score = document.getElementById('mining-exam-score');
  const timer = document.getElementById('mining-exam-time');
  const breakdown = document.getElementById('mining-exam-breakdown');
  const questionList = document.getElementById('mining-exam-questions');
  const submit = document.getElementById('mining-exam-submit');
  const restart = document.getElementById('mining-exam-restart');
  const questionById = new Map(questions.map(question => [question.id, question]));
  const papers = mockExams.map(ids => ids.map(id => questionById.get(id)));
  const storageKey = 'on-trac-nghiem:data-mining:exams:v1';
  const attempts = papers.map(() => null);
  let interval;

  document.getElementById('mining-exam-info').textContent =
    `Mỗi đề có ${papers[0].length} câu lý thuyết tiếng Anh, chọn một đáp án mỗi câu. ` +
    `Thời gian ${examMinutes} phút tính từ khi bắt đầu, kể cả khi đóng hộp thoại hoặc đổi đề. ` +
    'Hết giờ, bài tự nộp. Sau khi nộp, bạn có thể xem bản dịch và lời giải.';
  papers.forEach((paper, index) => selector.add(new Option(`Đề ${index + 1} · ${paper.length} câu`, index)));

  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey));
    if (saved && papers[saved.index]) selector.value = saved.index;
    papers.forEach((paper, index) => {
      const attempt = saved?.attempts?.[index];
      if (!Number.isFinite(attempt?.deadline) || !attempt.answers) return;
      const answers = {};
      for (const { id, choices } of paper) {
        if (choices.some(choice => choice.id === attempt.answers[id])) answers[id] = attempt.answers[id];
      }
      attempts[index] = { ...attempt, answers };
    });
  } catch {
    // Practice can continue in memory if the browser blocks session storage.
  }

  function saveExam() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ index: selector.value, attempts }));
    } catch {
      // In-memory answers and deadlines still work.
    }
  }

  function showProgress() {
    const { answers } = attempts[selector.value];
    score.textContent = `Đã trả lời ${Object.keys(answers).length}/${papers[selector.value].length}`;
  }

  function updateClock() {
    const attempt = attempts[selector.value];
    if (!attempt || attempt.submitted) return;
    const seconds = Math.ceil((attempt.deadline - Date.now()) / 1000);
    if (seconds <= 0) {
      finishExam();
      return;
    }
    timer.textContent = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
    timer.classList.toggle('urgent', seconds <= 300);
  }

  function finishExam() {
    const attempt = attempts[selector.value];
    if (!attempt || attempt.submitted) return;
    attempt.expired = Date.now() >= attempt.deadline;
    attempt.submitted = true;
    saveExam();
    renderExam();
    score.focus({ preventScroll: true });
  }

  function renderExam() {
    clearInterval(interval);
    dialog.scrollTop = 0;
    questionList.replaceChildren();
    breakdown.replaceChildren();
    const paper = papers[selector.value];
    const attempt = attempts[selector.value];
    start.hidden = Boolean(attempt);
    form.hidden = !attempt;
    if (!attempt) return;
    const { answers, submitted } = attempt;
    submit.hidden = submitted;
    timer.hidden = submitted;
    restart.hidden = !submitted;
    breakdown.hidden = !submitted;
    if (!submitted) {
      updateClock();
      if (attempt.submitted) return;
      showProgress();
      interval = setInterval(updateClock, 1000);
    }
    let correct = 0;
    for (const [index, question] of paper.entries()) {
      const item = element('fieldset', '', 'exam-question');
      const prompt = element('legend', `${index + 1}. ${question.text}`);
      prompt.lang = 'en';
      item.append(prompt);
      if (submitted) item.append(element('p', question.textVi, 'question-translation'));
      appendContext(item, question);
      for (const choice of question.choices) {
        const label = element('label');
        const input = element('input');
        input.type = 'radio';
        input.name = question.id;
        input.value = choice.id;
        input.disabled = submitted;
        input.checked = answers[question.id] === choice.id;
        label.lang = 'en';
        label.append(input, `${choice.id}. ${choice.text}`);
        item.append(label);
      }
      if (submitted) {
        const answer = question.choices.find(choice => choice.id === question.answer);
        const selected = answers[question.id];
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
    if (submitted) {
      const unanswered = paper.length - Object.keys(answers).length;
      score.textContent = `${attempt.expired ? 'Hết giờ · ' : ''}Điểm ${correct}/${paper.length} · Chưa trả lời ${unanswered}`;
      for (const [id, title] of Object.entries(chapters)) {
        const group = paper.filter(q => Object.hasOwn(q.chapters, id));
        const hits = group.filter(q => answers[q.id] === q.answer).length;
        const row = element('div');
        row.append(title, element('strong', `${hits}/${group.length}`));
        breakdown.append(row);
      }
    }
  }

  function startExam() {
    attempts[selector.value] = { answers: {}, deadline: Date.now() + examMinutes * 60_000, submitted: false };
    saveExam();
    renderExam();
    score.focus({ preventScroll: true });
  }

  selector.addEventListener('change', () => {
    saveExam();
    renderExam();
  });
  start.addEventListener('click', startExam);
  restart.addEventListener('click', startExam);
  form.addEventListener('change', ({ target }) => {
    const attempt = attempts[selector.value];
    if (target.type !== 'radio' || !attempt || attempt.submitted) return;
    if (Date.now() >= attempt.deadline) return finishExam();
    attempt.answers[target.name] = target.value;
    saveExam();
    showProgress();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    finishExam();
  });
  dialog.addEventListener('close', () => {
    if (!dialog.open) clearInterval(interval);
  });
  document.addEventListener('visibilitychange', () => {
    if (dialog.open && !document.hidden) updateClock();
  });
  document.getElementById('open-mining-exam').addEventListener('click', () => {
    renderExam();
    dialog.showModal();
  });
}

export function initializeMining(data) {
  initializeExams(data);
  document.getElementById('mining-actions').hidden = false;
}
