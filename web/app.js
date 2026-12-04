const byId = id => document.getElementById(id);
const scopeInput = byId('scope');
const modes = Array.from(document.querySelectorAll('input[name="mode"]'));
const choices = byId('choices');
const feedback = byId('feedback');
const next = byId('next');
const previous = byId('previous');
const bankDialog = byId('bank-dialog');
const resetDialog = byId('reset-dialog');
const storageKey = 'on-trac-nghiem:v1';
const number = new Intl.NumberFormat('vi-VN');
const scopeLabels = new Map([['all', 'Toàn bộ ngân hàng']]);
const scopes = new Map();

let saved = readProgress();
let scope = 'all';
let mode = 'free';
let questions = [];
let session;

function readProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey));
    if (parsed?.sessions && typeof parsed.sessions === 'object') return parsed;
  } catch {
    // A blocked or cleared store should still allow active practice.
  }
  return { sessions: {} };
}

function saveProgress() {
  saved.scope = scope;
  saved.mode = mode;
  saved.sessions[`${scope}:${mode}`] = session;
  try {
    localStorage.setItem(storageKey, JSON.stringify(saved));
  } catch {
    // Keep the current session usable even if browser storage is unavailable.
  }
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  svg.classList.add('icon');
  svg.setAttribute('aria-hidden', 'true');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

function complete(question, response) {
  return Boolean(response) && (mode === 'free' || response.choice === question.answer);
}

function startSession() {
  scope = scopeInput.value;
  mode = modes.find(input => input.checked).value;
  questions = scopes.get(scope);
  const previousSession = saved.sessions[`${scope}:${mode}`];
  const responses = {};
  let firstIncomplete = questions.length;

  for (const [index, question] of questions.entries()) {
    const response = previousSession?.responses?.[question.id];
    if (question.choices.some(choice => choice.id === response?.choice)) {
      responses[question.id] = { choice: response.choice, hadMistake: response.hadMistake === true };
    }
    if (!complete(question, responses[question.id])) {
      firstIncomplete = index;
      break;
    }
  }

  const maxIndex = Math.min(firstIncomplete, questions.length - 1);
  const priorIndex = questions.findIndex(question => question.id === previousSession?.currentId);
  const index = priorIndex === -1 ? maxIndex : Math.min(priorIndex, maxIndex);
  session = {
    currentId: questions[index].id,
    responses,
    finished: firstIncomplete === questions.length && previousSession?.finished === true,
  };
  saveProgress();
  render();
}

function renderProgress() {
  const completed = questions.filter(question => complete(question, session.responses[question.id])).length;
  const firstTry = questions.filter(question => {
    const response = session.responses[question.id];
    return response?.choice === question.answer && !response.hadMistake;
  }).length;
  const attempted = Object.keys(session.responses).length;

  byId('progress-count').textContent = `${number.format(completed)} / ${number.format(questions.length)}`;
  byId('progress').max = questions.length;
  byId('progress').value = completed;
  byId('first-try').textContent = `${number.format(firstTry)} / ${number.format(attempted)}`;
  byId('open-reset').disabled = attempted === 0;
  byId('result-summary').textContent = `Bạn đã hoàn thành ${number.format(completed)} câu, trong đó ${number.format(firstTry)} câu đúng ngay lần đầu.`;
}

function renderChoices(question, response) {
  const locked = complete(question, response);
  const revealAnswer = response && (mode === 'free' || locked);
  const buttons = question.choices.map(choice => {
    const selected = response?.choice === choice.id;
    const correct = revealAnswer && choice.id === question.answer;
    const wrong = selected && !correct;
    const button = element('button', 'choice');
    button.type = 'button';
    button.dataset.choice = choice.id;
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-disabled', String(locked));
    button.append(element('span', 'choice-letter', choice.id), element('span', '', choice.text));
    if (correct || wrong) {
      button.classList.add(correct ? 'is-correct' : 'is-wrong');
      const answerLabel = question.warning ? 'Đáp án theo khóa LMS' : 'Đáp án đúng';
      button.setAttribute('aria-label', `${choice.id}. ${choice.text}. ${correct ? answerLabel : 'Đã chọn sai'}`);
      button.append(icon(correct ? 'check' : 'close'));
    }
    return button;
  });
  choices.replaceChildren(...buttons);
}

function renderFeedback(question, response) {
  feedback.replaceChildren();
  if (!response) return;

  const isCorrect = response.choice === question.answer;
  const notice = element('div', isCorrect ? 'feedback correct' : 'feedback');
  const correctLabel = question.warning ? 'Khớp khóa LMS' : 'Chính xác!';
  notice.append(element('strong', '', isCorrect ? correctLabel : 'Chưa chính xác'));
  if (!isCorrect || response.hadMistake || question.confidence === 'low' || question.warning) {
    const answer = question.choices.find(choice => choice.id === question.answer);
    if (!isCorrect && mode === 'free') {
      const label = question.warning ? 'Đáp án theo khóa LMS là' : 'Đáp án đúng là';
      notice.append(element('p', '', `${label} ${answer.id}. ${answer.text}`));
    }
    notice.append(element('p', '', question.explanation));
    const source = [question.basis];
    if (question.confidence === 'low') source.push('Độ tin cậy thấp');
    if (question.confidence === 'medium') source.push('Độ tin cậy trung bình');
    if (question.pages.length) source.push(`Trang PDF tham khảo ${question.pages.join(', ')}`);
    notice.append(element('p', 'source', source.join(' · ')));
  }
  if (!isCorrect && mode === 'strict') notice.append(element('p', '', 'Hãy chọn lại để mở câu tiếp theo.'));
  feedback.append(notice);
}

function render() {
  renderProgress();
  byId('question-view').hidden = session.finished;
  byId('result-view').hidden = !session.finished;
  if (session.finished) return;

  const index = questions.findIndex(question => question.id === session.currentId);
  const question = questions[index];
  const response = session.responses[question.id];
  const canAdvance = complete(question, response);
  byId('question-index').textContent = `Câu ${number.format(index + 1)} / ${number.format(questions.length)}`;
  byId('quiz-scope').textContent = scope === 'lms'
    ? `LMS · Nhóm ${question.group}, câu ${question.groupQuestion}`
    : scopeLabels.get(scope);
  byId('question').textContent = question.text;
  const warning = byId('question-warning');
  warning.textContent = question.warning ?? '';
  warning.hidden = !question.warning;
  renderChoices(question, response);
  renderFeedback(question, response);
  previous.disabled = index === 0;
  next.disabled = !canAdvance;
  next.textContent = index === questions.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo';
  byId('advance-hint').textContent = canAdvance ? '' : mode === 'strict'
    ? 'Cần chọn đúng để tiếp tục'
    : 'Chọn đáp án để tiếp tục';
}

function showQuestion(index) {
  session.currentId = questions[index].id;
  session.finished = false;
  saveProgress();
  render();
  byId('question').focus();
}

function showBank(graded, excluded) {
  byId('bank-summary').textContent = `${number.format(graded.length)} câu có thể ôn tập. ${number.format(excluded.length)} câu lỗi đề hoặc chưa có đáp án được giữ lại để tham khảo.`;
  for (const question of excluded) {
    const detail = element('details');
    const options = element('ul');
    for (const choice of question.choices) {
      options.append(element('li', '', `${choice.id}. ${choice.text}`));
    }
    detail.append(element('summary', '', question.text), options, element('p', '', question.explanation));
    byId('excluded').append(detail);
  }
}

function initialize({ questions: graded, excluded, lms }) {
  scopes.set('all', graded);
  const chapterIds = [...new Set(graded.flatMap(question => Object.keys(question.chapters)))].sort();
  for (const chapter of chapterIds) {
    const chapterQuestions = graded.filter(question => Object.hasOwn(question.chapters, chapter));
    chapterQuestions.sort((left, right) => left.chapters[chapter] - right.chapters[chapter]);
    scopeLabels.set(chapter, `Chương ${chapter.slice(1)}`);
    scopes.set(chapter, chapterQuestions);
  }
  scopeLabels.set('lms', 'LMS');
  scopes.set('lms', lms);
  for (const [id, list] of scopes) {
    scopeInput.add(new Option(`${scopeLabels.get(id)} (${number.format(list.length)} câu)`, id));
  }
  scopeInput.value = scopes.has(saved.scope) ? saved.scope : 'all';
  modes.find(input => input.value === (saved.mode === 'strict' ? 'strict' : 'free')).checked = true;
  byId('hero-summary').textContent = `${number.format(graded.length)} câu trong ngân hàng · ${chapterIds.length} chương · Bộ LMS riêng`;
  showBank(graded, excluded);
  startSession();
  byId('load-status').hidden = true;
  byId('study').hidden = false;
  byId('open-bank').disabled = false;
}

scopeInput.addEventListener('change', startSession);
for (const input of modes) input.addEventListener('change', startSession);

choices.addEventListener('click', event => {
  const button = event.target.closest('button[data-choice]');
  if (!button) return;
  const question = questions.find(item => item.id === session.currentId);
  const response = session.responses[question.id];
  if (complete(question, response)) return;

  const choice = button.dataset.choice;
  session.responses[question.id] = {
    choice,
    hadMistake: response?.hadMistake === true || choice !== question.answer,
  };
  saveProgress();
  render();
  Array.from(choices.children).find(option => option.dataset.choice === choice).focus({ preventScroll: true });
});

previous.addEventListener('click', () => {
  const index = questions.findIndex(question => question.id === session.currentId);
  if (index > 0) showQuestion(index - 1);
});
next.addEventListener('click', () => {
  const index = questions.findIndex(question => question.id === session.currentId);
  const question = questions[index];
  if (!complete(question, session.responses[question.id])) return;
  if (index < questions.length - 1) {
    showQuestion(index + 1);
    return;
  }
  session.finished = true;
  saveProgress();
  render();
  byId('result-title').focus();
});
byId('review').addEventListener('click', () => showQuestion(0));
byId('open-bank').addEventListener('click', () => bankDialog.showModal());
for (const id of ['open-reset', 'result-reset']) {
  byId(id).addEventListener('click', () => {
    resetDialog.returnValue = '';
    resetDialog.showModal();
  });
}
resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue !== 'reset') return;
  delete saved.sessions[`${scope}:${mode}`];
  startSession();
  byId('question').focus();
});

try {
  const response = await fetch('./questions.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  initialize(await response.json());
} catch (error) {
  console.error(error);
  byId('hero-summary').textContent = 'Không tải được ngân hàng câu hỏi.';
  byId('load-status').textContent = 'Hãy tải lại trang để thử lại.';
}
