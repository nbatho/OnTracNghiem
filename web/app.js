const byId = id => document.getElementById(id);
const scopeInput = byId('scope');
const chapterFilter = byId('chapter-filter');
const levelInput = byId('level');
const shuffleInput = byId('shuffle');
const shuffleChoicesInput = byId('shuffle-choices');
const modes = Array.from(document.querySelectorAll('input[name="mode"]'));
const choices = byId('choices');
const feedback = byId('feedback');
const quizContent = byId('quiz-content');
const next = byId('next');
const previous = byId('previous');
const bankDialog = byId('bank-dialog');
const resetDialog = byId('reset-dialog');
const settingsDialog = byId('settings-dialog');
const openSettings = byId('open-settings');
const explanation = byId('explanation');
const jumpExplanation = byId('jump-explanation');
const jumpChoices = byId('jump-choices');
const phoneLayout = matchMedia('(max-width: 720px)');
const isMining = new URLSearchParams(location.search).get('subject') === 'data-mining';
const storageKey = isMining ? 'on-trac-nghiem:data-mining:v1' : 'on-trac-nghiem:v1';
const bankOrderVersion = isMining ? 3 : 1;
const retryGap = 3;
const number = new Intl.NumberFormat('vi-VN');
const scopeLabels = new Map([['all', 'Toàn bộ ngân hàng']]);
const scopes = new Map();

let saved = readProgress();
let scope = 'all';
let level = '';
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

function sessionKey() {
  const questionOrder = shuffleInput.checked ? ':shuffled' : '';
  const choiceOrder = shuffleChoicesInput.checked ? ':choices' : '';
  // Level practice across all chapters keeps the key it was first saved under.
  const chapter = chapterFilter.value;
  const selection = !chapter ? scope : scope === 'all' ? chapter : `${scope}:${chapter}`;
  const range = !level ? selection : selection === 'all' ? level : `${selection}:${level}`;
  return `${range}:${mode}${questionOrder}${choiceOrder}`;
}

function saveProgress() {
  saved.scope = scope;
  saved.chapter = chapterFilter.value;
  saved.level = level;
  saved.mode = mode;
  saved.shuffle = shuffleInput.checked;
  saved.shuffleChoices = shuffleChoicesInput.checked;
  saved.sessions[sessionKey()] = session;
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

function canAdvance(question, response) {
  return Boolean(response?.choice) && (mode === 'free' || response.choice === question.answer);
}

function shuffleItems(items) {
  for (let index = items.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [items[index], items[randomIndex]] = [items[randomIndex], items[index]];
  }
  return items;
}

function shuffledQuestions(list, order) {
  const remaining = new Map(list.map(question => [question.id, question]));
  const restored = [];
  if (Array.isArray(order)) {
    for (const id of order) {
      if (!remaining.has(id)) continue;
      restored.push(remaining.get(id));
      remaining.delete(id);
    }
  }

  return restored.concat(shuffleItems([...remaining.values()]));
}

const labelReference = /(?:đáp án|phương án|lựa chọn|key(?: đề)?|chữ|chọn|tô)\s+(?:là\s+)?[A-D](?![\p{L}\p{N}])/iu;
const labelList = /(?<![\p{L}\p{N}])[A-D]\s*(?:[,;/+&]|và|hay|hoặc)\s*[A-D](?![\p{L}\p{N}])/iu;
const positionReference = /(?:đáp án|phương án|lựa chọn|ý)\s+(?:(?:ở|nêu|bên)\s+)?(?:trên|dưới|(?:đầu|cuối)\b|thứ\s+(?:nhất|hai|ba|tư|\d))/iu;
const combinedChoice = /^(?:tất cả|cả\s+(?:hai|ba|bốn|0?[2-4]))(?:\s+(?:các\s+)?(?:đáp án|phương án|lựa chọn|ý)|.*\btrên\b)|^tất cả[.!]?$/iu;

function canShuffleChoices(question) {
  const texts = [question.text, question.explanation, question.textbookReview?.note, ...question.choices.map(choice => choice.text)];
  return !texts.some(text => labelReference.test(text) || labelList.test(text) || positionReference.test(text))
    && !question.choices.some(choice => combinedChoice.test(choice.text.trim()));
}

function shuffledChoiceOrders(previousOrders) {
  const orders = {};
  for (const question of questions) {
    if (!canShuffleChoices(question)) continue;
    const ids = question.choices.map(choice => choice.id);
    const previous = previousOrders?.[question.id];
    const valid = Array.isArray(previous) && previous.length === ids.length
      && new Set(previous).size === ids.length && previous.every(id => ids.includes(id));
    orders[question.id] = valid ? previous : shuffleItems(ids);
  }
  return orders;
}

function displayedChoices(question, order) {
  const list = order ? order.map(id => question.choices.find(choice => choice.id === id)) : question.choices;
  return list.map((choice, index) => ({ ...choice, label: question.choices[index].id }));
}

function restoreAttempts(previousSession) {
  const byQuestionId = new Map(questions.map(question => [question.id, question]));
  const remaining = new Set(byQuestionId.keys());
  const pending = new Set();
  const attempts = [];
  let savedCurrent;
  let savedAttempts = previousSession?.attempts;
  let savedIndex = previousSession?.index;
  const legacySession = !Array.isArray(savedAttempts);

  if (legacySession) {
    // Preserve answered attempts from sessions that kept retries at the end.
    const savedRetries = Array.isArray(previousSession?.retries) ? previousSession.retries : [];
    savedAttempts = questions.map(({ id }) => ({ ...previousSession?.responses?.[id], id }));
    savedAttempts.push(...savedRetries.map(retry => ({ ...retry, retry: true })));
    savedIndex = Number.isInteger(previousSession?.retryIndex)
      ? questions.length + previousSession.retryIndex
      : questions.findIndex(question => question.id === previousSession?.currentId);
  }

  for (const [index, savedAttempt] of savedAttempts.entries()) {
    const question = byQuestionId.get(savedAttempt?.id);
    if (!question) continue;
    const { id } = question;
    const retry = savedAttempt.retry === true;
    const choice = question.choices.find(option => option.id === savedAttempt.choice)?.id;
    if (retry) {
      if (mode !== 'free' || (legacySession && !choice) || !pending.delete(id)) continue;
    } else if (!remaining.delete(id)) {
      continue;
    }
    if (mode === 'free' && choice && choice !== question.answer) pending.add(id);
    const attempt = { id, choice };
    if (retry) attempt.retry = true;
    if (savedAttempt.hadMistake === true) attempt.hadMistake = true;
    attempts.push(attempt);
    if (index === savedIndex) savedCurrent = attempt;
  }

  for (const id of remaining) attempts.push({ id });
  let firstIncomplete = attempts.findIndex(attempt => !canAdvance(byQuestionId.get(attempt.id), attempt));
  if (firstIncomplete === -1) firstIncomplete = attempts.length;
  if (pending.size) {
    const retryIndex = Math.min(firstIncomplete + retryGap, attempts.length);
    attempts.splice(retryIndex, 0, ...Array.from(pending, id => ({ id, retry: true })));
  }
  const savedPosition = attempts.indexOf(savedCurrent);
  const lastReachable = Math.min(firstIncomplete, attempts.length - 1);
  return {
    attempts,
    index: savedPosition === -1 ? lastReachable : Math.min(savedPosition, lastReachable),
    finished: firstIncomplete === attempts.length && previousSession?.finished === true,
  };
}

function reorderBankSession(previousSession) {
  const savedAttempts = previousSession?.attempts;
  if (previousSession?.bankOrderVersion === bankOrderVersion || !Array.isArray(savedAttempts)) return previousSession;

  const byQuestionId = new Map(questions.map(question => [question.id, question]));
  const history = [];
  const unfinished = new Map();
  const started = new Set();
  for (const attempt of savedAttempts) {
    const question = byQuestionId.get(attempt?.id);
    if (!question) continue;
    if (canAdvance(question, attempt)) {
      history.push(attempt);
      started.add(attempt.id);
    } else if (!attempt.retry) {
      unfinished.set(attempt.id, attempt);
    }
  }

  const attempts = history.concat(questions
    .filter(question => !started.has(question.id))
    .map(({ id }) => unfinished.get(id) ?? { id }));
  const savedIndex = history.indexOf(savedAttempts[previousSession.index]);
  return { ...previousSession, attempts, index: savedIndex === -1 ? history.length : savedIndex };
}

function questionsAtLevel(list, id) {
  return id ? list.filter(question => question.level === id) : list;
}

function selectedQuestions() {
  const list = scopes.get(scopeInput.value);
  if (!isMining) return list;
  for (const option of chapterFilter.options) {
    const count = option.value ? list.filter(q => Object.hasOwn(q.chapters, option.value)).length : list.length;
    option.textContent = `${option.value ? scopeLabels.get(option.value) : 'Tất cả chương'} (${count} câu)`;
    option.disabled = !count;
  }
  if (chapterFilter.selectedOptions[0]?.disabled) chapterFilter.value = '';
  if (!chapterFilter.value) return list;
  return list.filter(q => Object.hasOwn(q.chapters, chapterFilter.value));
}

function updateLevelOptions(list) {
  for (const option of levelInput.options) {
    const count = questionsAtLevel(list, option.value).length;
    option.textContent = `${option.value ? scopeLabels.get(option.value) : 'Tất cả mức độ'} (${number.format(count)} câu)`;
    option.disabled = count === 0;
  }
  if (levelInput.selectedOptions[0]?.disabled) levelInput.value = '';
}

function startSession() {
  const list = selectedQuestions();
  updateLevelOptions(list);
  scope = scopeInput.value;
  level = levelInput.value;
  mode = modes.find(input => input.checked).value;
  const previousSession = saved.sessions[sessionKey()];
  const originalOrder = questionsAtLevel(list, level);
  questions = shuffleInput.checked ? shuffledQuestions(originalOrder, previousSession?.order) : originalOrder;
  const usesBankOrder = (isMining || scope === 'all') && !shuffleInput.checked;
  session = restoreAttempts(usesBankOrder ? reorderBankSession(previousSession) : previousSession);
  if (usesBankOrder) session.bankOrderVersion = bankOrderVersion;
  if (shuffleInput.checked) session.order = questions.map(question => question.id);
  if (shuffleChoicesInput.checked) session.choiceOrders = shuffledChoiceOrders(previousSession?.choiceOrders);
  saveProgress();
  render();
  quizContent.scrollTop = 0;
}

function renderProgress() {
  const answers = new Map();
  const firstAnswers = new Map();
  for (const attempt of session.attempts) {
    if (!attempt.choice) continue;
    answers.set(attempt.id, attempt.choice);
    if (!attempt.retry) firstAnswers.set(attempt.id, attempt);
  }
  const completed = questions.filter(question => answers.get(question.id) === question.answer).length;
  const firstTry = questions.filter(question => {
    const response = firstAnswers.get(question.id);
    return response?.choice === question.answer && !response.hadMistake;
  }).length;
  const attempted = firstAnswers.size;

  byId('progress-count').textContent = `${number.format(completed)} / ${number.format(questions.length)}`;
  byId('progress').max = questions.length;
  byId('progress').value = completed;
  byId('first-try').textContent = `${number.format(firstTry)} / ${number.format(attempted)}`;
  byId('open-reset').disabled = attempted === 0 && !shuffleInput.checked && !shuffleChoicesInput.checked;
  byId('result-summary').textContent = `Bạn đã hoàn thành ${number.format(completed)} câu, trong đó ${number.format(firstTry)} câu đúng ngay lần đầu.`;
}

function renderChoices(question, response, options) {
  const locked = canAdvance(question, response);
  const revealAnswer = response && (mode === 'free' || locked);
  const buttons = options.map((choice, index) => {
    const selected = response?.choice === choice.id;
    const correct = revealAnswer && choice.id === question.answer;
    const wrong = selected && !correct;
    const button = element('button', 'choice');
    button.type = 'button';
    button.dataset.choice = choice.id;
    button.setAttribute('aria-pressed', String(selected));
    button.setAttribute('aria-disabled', String(locked));
    if (index < 4) button.setAttribute('aria-keyshortcuts', String(index + 1));
    button.append(element('span', 'choice-letter', choice.label), element('span', '', choice.text));
    if (correct || wrong) {
      button.classList.add(correct ? 'is-correct' : 'is-wrong');
      const answerLabel = question.warning ? 'Đáp án theo khóa LMS'
        : question.textbookReview?.status === 'insufficient_evidence' ? 'Đáp án theo khóa đề' : 'Đáp án đúng';
      const incorrectLabel = question.textbookReview?.status === 'insufficient_evidence' ? 'Khác khóa đề' : 'Đã chọn sai';
      button.setAttribute('aria-label', `${choice.label}. ${choice.text}. ${correct ? answerLabel : incorrectLabel}`);
      button.append(icon(correct ? 'check' : 'close'));
    } else if (!locked && index < 4) {
      const key = element('kbd', 'shortcut-key', String(index + 1));
      key.setAttribute('aria-hidden', 'true');
      button.append(key);
    }
    return button;
  });
  choices.replaceChildren(...buttons);
}

function appendTextbookReview(container, review) {
  if (!review) return;
  if (review.status === 'corrected') container.append(element('p', 'source', 'Đáp án đã chỉnh sau khi đối chiếu.'));
  if (review.note) container.append(element('p', '', review.note));
  for (const { title, url, pages, locator } of review.evidence) {
    const reference = element('p', 'source');
    const appendLink = (label, href) => {
      const link = element('a', '', label);
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      reference.append(link);
    };
    if (url && !pages.length) appendLink(title, url);
    else reference.append(title);
    if (locator) reference.append(' · ' + locator);
    if (pages.length) {
      reference.append(' · Trang PDF ');
      if (url) {
        for (const [index, page] of pages.entries()) {
          if (index) reference.append(', ');
          appendLink(String(page), url + '#page=' + page);
        }
      } else {
        reference.append(pages.join(', '));
      }
    }
    container.append(reference);
  }
}

function renderExplanation(question, response, options) {
  const content = byId('explanation-content');
  content.replaceChildren();
  explanation.hidden = !response;
  if (!response) return;

  const insufficient = question.textbookReview?.status === 'insufficient_evidence';
  if (canAdvance(question, response)) {
    const answer = options.find(choice => choice.id === question.answer);
    const label = question.warning ? 'Đáp án theo khóa LMS' : insufficient ? 'Đáp án theo khóa đề' : 'Đáp án đúng';
    const key = element('p');
    key.append(element('strong', '', label + ' · '), `${answer.label}. ${answer.text}`);
    content.append(key);
  }

  if (question.textbookReview) {
    appendTextbookReview(content, question.textbookReview);
  } else {
    content.append(element('p', '', question.explanation));
    if (question.explanationVi) {
      const translation = element('p', 'explanation-vi');
      translation.lang = 'vi';
      translation.append(element('strong', '', 'Giải thích tiếng Việt · '), question.explanationVi);
      content.append(translation);
    }
    const source = element('p', 'source');
    if (question.basisUrl) {
      const link = element('a', '', question.basis);
      link.href = question.basisUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      source.append(link);
    } else {
      source.textContent = question.basis ?? '';
    }
    if (question.confidence === 'low') source.append(' · Độ tin cậy thấp');
    if (question.confidence === 'medium') source.append(' · Độ tin cậy trung bình');
    if (question.pages.length) source.append(` · Trang PDF tham khảo ${question.pages.join(', ')}`);
    content.append(source);
  }
}

function updateQuizShortcuts() {
  const overflows = quizContent.scrollHeight > quizContent.clientHeight;
  jumpChoices.hidden = !explanation.hidden || !overflows;
  jumpExplanation.hidden = explanation.hidden || !overflows;
}

function renderFeedback(question, response) {
  if (!response) {
    feedback.dataset.result = '';
    feedback.textContent = 'Chọn một phương án';
    return;
  }

  const isCorrect = response.choice === question.answer;
  const insufficient = question.textbookReview?.status === 'insufficient_evidence';
  const correctLabel = question.warning ? 'Khớp khóa LMS' : insufficient ? 'Khớp khóa đề' : 'Chính xác!';
  const wrongLabel = insufficient ? 'Khác khóa đề' : 'Chưa chính xác';
  feedback.dataset.result = isCorrect ? 'correct' : 'wrong';
  feedback.textContent = isCorrect
    ? correctLabel
    : `${wrongLabel} · ${mode === 'strict' ? 'Hãy chọn lại' : 'Sẽ hỏi lại'}`;
}

function currentAttempt() {
  const attempt = session.attempts[session.index];
  const questionIndex = questions.findIndex(question => question.id === attempt.id);
  const question = questions[questionIndex];
  return { attempt, questionIndex, question };
}

function render() {
  renderProgress();
  byId('question-view').hidden = session.finished;
  byId('result-view').hidden = !session.finished;
  if (session.finished) return;

  const { attempt, questionIndex, question } = currentAttempt();
  const response = attempt.choice ? attempt : undefined;
  const advanceAllowed = canAdvance(question, response);
  const questionLabel = `Câu ${number.format(questionIndex + 1)} / ${number.format(questions.length)}`;
  byId('question-index').textContent = attempt.retry ? `Hỏi lại · ${questionLabel}` : questionLabel;
  const chapter = Object.keys(question.chapters ?? {}).sort()[0];
  byId('quiz-scope').textContent = scope === 'lms'
    ? `LMS · Nhóm ${question.group}, câu ${question.groupQuestion}`
    : isMining || scope === 'all' ? scopeLabels.get(chapter) ?? 'Tổng ôn' : scopeLabels.get(scope);
  if (question.level) byId('quiz-scope').prepend(`${scopeLabels.get(question.level)} · `);
  byId('question').textContent = question.text;
  byId('question-translation').textContent = question.textVi ?? '';
  byId('question-translation').hidden = !question.textVi;
  const context = byId('question-context');
  context.replaceChildren();
  if (question.details) context.append(element('p', 'question-data', question.details));
  if (question.figure) {
    const figure = element('img', 'question-figure');
    figure.src = question.figure;
    figure.alt = 'Figure for the question';
    figure.addEventListener('load', updateQuizShortcuts, { once: true });
    context.append(figure);
  }
  const warning = byId('question-warning');
  warning.textContent = question.warning ?? (question.textbookReview?.status === 'insufficient_evidence'
    ? 'Chưa đủ căn cứ để chốt đáp án. Web chấm tạm theo khóa đề.'
    : '');
  warning.hidden = !warning.textContent;
  const choiceOrder = session.choiceOrders?.[question.id];
  const options = displayedChoices(question, choiceOrder);
  byId('choice-order-note').hidden = !shuffleChoicesInput.checked || Boolean(choiceOrder);
  renderChoices(question, response, options);
  renderFeedback(question, response);
  renderExplanation(question, response, options);
  updateQuizShortcuts();
  previous.disabled = session.index === 0;
  next.disabled = !advanceAllowed;
  byId('next-label').textContent = session.index === session.attempts.length - 1 ? 'Xem kết quả' : 'Câu tiếp theo';
}

function showQuestion(index) {
  session.index = index;
  session.finished = false;
  saveProgress();
  render();
  quizContent.scrollTop = 0;
  byId('question').focus({ preventScroll: true });
}

function showBank(graded, excluded) {
  byId('bank-summary').textContent = `${number.format(graded.length)} câu có thể ôn tập. ${number.format(excluded.length)} câu lỗi đề hoặc chưa có đáp án được giữ lại để tham khảo.`;
  for (const question of excluded) {
    const detail = element('details');
    const options = element('ul');
    for (const choice of question.choices) {
      options.append(element('li', '', `${choice.id}. ${choice.text}`));
    }
    const title = question.textbookReview ? 'Chưa chốt đáp án · ' + question.text : question.text;
    detail.append(element('summary', '', title), options);
    if (question.textbookReview) {
      appendTextbookReview(detail, question.textbookReview);
    } else {
      detail.append(element('p', '', question.explanation));
    }
    byId('excluded').append(detail);
  }
  const unconfirmed = graded.filter(question => question.textbookReview?.status === 'insufficient_evidence');
  byId('unconfirmed').hidden = unconfirmed.length === 0;
  byId('unconfirmed-summary').textContent = `${number.format(unconfirmed.length)} câu chưa đủ căn cứ, đang chấm tạm theo khóa đề`;
  for (const question of unconfirmed) {
    const detail = element('details');
    const chapterLabels = Object.keys(question.chapters).map(chapter => scopeLabels.get(chapter));
    detail.append(element('summary', '', [...chapterLabels, question.text].join(' · ')));
    appendTextbookReview(detail, question.textbookReview);
    byId('unconfirmed-items').append(detail);
  }
}

function initialize({ questions: graded, excluded = [], lms, history, chapters: labels, topics = {}, levels = {}, mockExams = [] }) {
  const levelIds = Object.keys(levels);
  const chapterIds = labels ? Object.keys(labels) : [...new Set(graded.flatMap(question => Object.keys(question.chapters)))].sort();
  const chapters = chapterIds.map(chapter => [
    chapter,
    graded.filter(question => Object.hasOwn(question.chapters, chapter))
      .sort((left, right) => levelIds.indexOf(left.level) - levelIds.indexOf(right.level)
        || left.chapters[chapter] - right.chapters[chapter]),
  ]);
  scopes.set('all', [...new Set([...chapters.flatMap(([, list]) => list), ...graded])]);
  for (const [chapter, chapterQuestions] of chapters) {
    scopeLabels.set(chapter, labels?.[chapter] ?? `Chương ${chapter.slice(1)}`);
    if (!isMining) scopes.set(chapter, chapterQuestions);
  }
  if (isMining) {
    document.querySelector('label[for="scope"]').textContent = 'Bộ câu hỏi';
    byId('chapter-field').hidden = false;
    chapterFilter.add(new Option('', ''));
    for (const chapter of chapterIds) chapterFilter.add(new Option('', chapter));
    for (const [id, label] of [
      ['final-review', 'Ôn tập cuối kỳ · Ptweb'],
      ['studocu', 'Đề trắc nghiệm · Studocu'],
      ['extra-practice', 'Câu luyện thêm (tiếng Anh)'],
    ]) {
      const list = graded.filter(question => question.topic === id);
      if (!list.length) continue;
      scopeLabels.set(id, label);
      scopes.set(id, list);
    }
    if (Object.keys(topics).length) {
      scopeLabels.set('slide-practice', 'Câu chuyên sâu theo slide');
      scopes.set('slide-practice', graded.filter(question => Object.hasOwn(topics, question.topic)));
    }
    scopeLabels.set('calculation', 'Bài tính toán');
    scopes.set('calculation', graded.filter(question => question.kind === 'calculation'));
    scopeLabels.set('concept', 'Khái niệm và thuật toán');
    scopes.set('concept', graded.filter(question => question.kind === 'concept'));
  } else {
    scopeLabels.set('lms', 'LMS');
    scopes.set('lms', lms);
    scopeLabels.set('history', 'Mốc lịch sử và trích dẫn');
    scopes.set('history', history);
  }
  for (const [id, list] of scopes) {
    const option = new Option(`${scopeLabels.get(id)} (${number.format(list.length)} câu)`, id);
    scopeInput.add(option);
  }
  levelInput.add(new Option('', ''));
  for (const id of levelIds) {
    scopeLabels.set(id, levels[id]);
    levelInput.add(new Option('', id));
  }
  byId('level-field').hidden = levelIds.length === 0;
  // The level menu used to be part of the scope menu.
  const savedLevel = levelIds.includes(saved.scope) ? saved.scope : saved.level;
  levelInput.value = levelIds.includes(savedLevel) ? savedLevel : '';
  scopeInput.value = scopes.has(saved.scope) ? saved.scope : 'all';
  shuffleInput.checked = saved.shuffle === true;
  shuffleChoicesInput.checked = saved.shuffleChoices === true;
  modes.find(input => input.value === (saved.mode === 'strict' ? 'strict' : 'free')).checked = true;
  if (isMining) {
    const lastChapter = chapterIds.includes(saved.scope) ? saved.scope : saved.chapter;
    chapterFilter.value = chapterIds.includes(lastChapter) ? lastChapter : '';
    const url = new URL(location.href);
    const linkedSet = url.searchParams.get('set');
    if (scopes.has(linkedSet)) {
      scopeInput.value = linkedSet;
      chapterFilter.value = levelInput.value = '';
      url.searchParams.delete('set');
      window.history.replaceState(null, '', url);
    }
    const calculations = scopes.get('calculation').length;
    byId('subject-summary').textContent = `${graded.length} câu luyện tập · ${chapterIds.length} chương theo slide · ${mockExams.length} đề mô phỏng`;
    byId('bank-summary').textContent = `${calculations} câu tính toán và ${graded.length - calculations} câu về khái niệm, thuật toán, đều có lời giải.`;
    byId('bank-context').textContent = 'Chọn Bộ câu hỏi, sau đó lọc theo Chương trong slide và Mức độ. Mọi câu, kể cả kiến thức bổ sung, đều thuộc một trong sáu chương 1, 2, 4, 6, 8 và 11. Hai bộ Ptweb và Studocu có số trang PDF trong lời giải để đối chiếu.';
  } else {
    byId('subject-summary').textContent = `${number.format(graded.length)} câu trong ngân hàng · ${chapterIds.length} chương · Có bộ LMS và ôn mốc lịch sử, trích dẫn`;
    showBank(graded, excluded);
  }
  startSession();
  byId('load-status').hidden = true;
  byId('study').hidden = false;
  byId('open-bank').disabled = false;
  openSettings.disabled = false;
}

function placeSettings() {
  const sidebar = byId('sidebar');
  if (phoneLayout.matches) {
    settingsDialog.append(sidebar);
  } else {
    if (settingsDialog.open) settingsDialog.close();
    byId('study').prepend(sidebar);
  }
}

const quizResize = new ResizeObserver(updateQuizShortcuts);
quizResize.observe(quizContent);
quizResize.observe(choices);
quizResize.observe(explanation);
jumpChoices.addEventListener('click', () => {
  quizContent.scrollTop += choices.getBoundingClientRect().top - quizContent.getBoundingClientRect().top - 8;
  choices.firstElementChild?.focus({ preventScroll: true });
});
jumpExplanation.addEventListener('click', () => {
  quizContent.scrollTop += explanation.getBoundingClientRect().top - quizContent.getBoundingClientRect().top - 8;
  byId('explanation-title').focus({ preventScroll: true });
});

placeSettings();
phoneLayout.addEventListener('change', placeSettings);
openSettings.addEventListener('click', () => settingsDialog.showModal());
scopeInput.addEventListener('change', startSession);
chapterFilter.addEventListener('change', startSession);
levelInput.addEventListener('change', startSession);
shuffleInput.addEventListener('change', startSession);
shuffleChoicesInput.addEventListener('change', startSession);
for (const input of modes) input.addEventListener('change', startSession);

function selectChoice(choice) {
  const { attempt, question } = currentAttempt();
  if (canAdvance(question, attempt)) return;

  const isWrong = choice !== question.answer;
  attempt.choice = choice;
  if (isWrong) attempt.hadMistake = true;
  if (mode === 'free' && isWrong) {
    session.attempts.splice(session.index + retryGap + 1, 0, { id: question.id, retry: true });
  }
  saveProgress();
  render();
  Array.from(choices.children).find(option => option.dataset.choice === choice)?.focus({ preventScroll: true });
}

function goPrevious() {
  if (session.index > 0) showQuestion(session.index - 1);
}

function goNext() {
  const { attempt, question } = currentAttempt();
  if (!canAdvance(question, attempt)) return;
  if (session.index < session.attempts.length - 1) {
    showQuestion(session.index + 1);
    return;
  }
  session.finished = true;
  saveProgress();
  render();
  byId('result-title').focus();
}

choices.addEventListener('click', event => {
  const button = event.target.closest('button[data-choice]');
  if (!button) return;
  selectChoice(button.dataset.choice);
});

previous.addEventListener('click', goPrevious);
next.addEventListener('click', goNext);

document.addEventListener('keydown', event => {
  if (!session || session.finished || document.querySelector('dialog[open]')) return;
  if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const target = event.target instanceof Element ? event.target : null;
  if (target?.closest('select, textarea, [contenteditable="true"], input:not([type="checkbox"]):not([type="radio"])')) return;

  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    if (target?.closest('input[type="radio"]')) return;
    event.preventDefault();
    if (event.key === 'ArrowLeft') goPrevious();
    else goNext();
    return;
  }

  if (/^[1-4]$/.test(event.key)) {
    if (event.repeat) return;
    const button = choices.children[Number(event.key) - 1];
    if (!button) return;
    event.preventDefault();
    selectChoice(button.dataset.choice);
  }
});
byId('review').addEventListener('click', () => showQuestion(0));
byId('open-bank').addEventListener('click', () => bankDialog.showModal());
for (const id of ['open-reset', 'result-reset']) {
  byId(id).addEventListener('click', () => {
    const note = byId('reshuffle-note');
    const parts = [];
    if (shuffleInput.checked) parts.push('câu hỏi');
    if (shuffleChoicesInput.checked) parts.push('phương án');
    note.hidden = parts.length === 0;
    note.textContent = `Thứ tự ${parts.join(' và ')} sẽ được xáo lại.`;
    resetDialog.returnValue = '';
    resetDialog.showModal();
  });
}
resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue !== 'reset') return;
  delete saved.sessions[sessionKey()];
  startSession();
  byId('question').focus({ preventScroll: true });
});

const subjectSelect = byId('subject-select');
subjectSelect.value = isMining ? 'data-mining' : 'tthcm';
subjectSelect.addEventListener('change', () => {
  location.href = subjectSelect.value === 'data-mining' ? './?subject=data-mining' : './';
});
if (isMining) {
  document.title = 'Data Mining · Ôn Trắc Nghiệm';
  byId('subject').textContent = 'Khai phá dữ liệu (Data Mining)';
  for (const id of ['question', 'question-context', 'choices', 'explanation-content']) byId(id).lang = 'en';
}

try {
  const response = await fetch(isMining ? './data-mining.json' : './questions.json');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = await response.json();
  if (isMining) {
    const { initializeMining } = await import('./data-mining.js');
    initializeMining(data);
  }
  initialize(data);
} catch (error) {
  console.error(error);
  byId('subject-summary').textContent = 'Không tải được ngân hàng câu hỏi.';
  byId('load-status').textContent = 'Hãy tải lại trang để thử lại.';
}
