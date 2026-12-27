import { appendContext, renderVietnameseSolution } from './data-mining.js';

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

function lectureLink(text, slideUrl, className) {
  const link = element('a', text, className);
  link.href = slideUrl;
  link.target = '_blank';
  link.rel = 'noopener';
  return link;
}

function mathNode(tag, value) {
  const node = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag);
  if (value) node.textContent = value;
  return node;
}

function renderFormulaLine(line) {
  const row = mathNode('mrow');
  const parts = typeof line === 'string' ? [line] : line;
  for (const [index, part] of parts.entries()) {
    if (index > 0) {
      const space = mathNode('mspace');
      space.setAttribute('width', '0.25em');
      row.append(space);
    }
    if (typeof part === 'string') {
      row.append(mathNode('mtext', part));
    } else {
      const fraction = mathNode('mfrac');
      fraction.append(mathNode('mtext', part[0]), mathNode('mtext', part[1]));
      row.append(fraction);
    }
  }
  const math = mathNode('math');
  math.append(row);
  const expression = element('div', '', 'formula-expression');
  expression.append(math);
  return expression;
}

function renderFormulaGroup({ title, items }) {
  const group = element('div', '', 'formula-group');
  const cards = element('ul', '', 'formula-cards');
  for (const { title: name, lines = [], note } of items) {
    const card = element('li', '', 'formula-card');
    card.append(element('h5', name));
    for (const line of lines) card.append(renderFormulaLine(line));
    if (note) card.append(element('p', note, 'formula-note'));
    cards.append(card);
  }
  group.append(element('h4', title), cards);
  return group;
}

function renderTheory({ terms, note }) {
  const list = element('dl', '', 'theory-terms');
  for (const [term, explanation] of Object.entries(terms)) {
    const name = element('dt', term);
    name.lang = 'en';
    list.append(name, element('dd', explanation));
  }
  const example = element('p', note, 'theory-note');
  const block = element('div');
  block.append(list, example);
  return block;
}

function renderChapterGuide({ topics, formulaGroups, workedExample, exercises = [], questionSlugs = [] }, chapterId, questionById) {
  const guide = element('div', '', 'chapter-study-guide');
  guide.lang = 'vi';
  const jump = element('select', '', 'review-jump');
  jump.setAttribute('aria-label', 'Đi đến nội dung trong chương');
  jump.add(new Option('Đi đến nội dung trong chương…', ''));
  guide.append(element('h3', 'Kiến thức cần nắm'), jump);
  for (const [index, topic] of topics.entries()) {
    const section = element('section', '', 'theory-topic');
    section.append(element('h4', `${index + 1}. ${topic.title}`), renderTheory(topic));
    guide.append(section);
  }
  const formulaHeading = chapterId === 1 ? 'Quy tắc nhận diện bài toán' : 'Công thức cần dùng';
  guide.append(element('h3', formulaHeading), ...formulaGroups.map(renderFormulaGroup));
  const exampleTitle = element('h4', workedExample.title);
  const exampleQuestion = element('p', workedExample.question);
  exampleTitle.lang = exampleQuestion.lang = 'en';
  guide.append(
    element('h3', 'Ví dụ giải mẫu'),
    exampleTitle,
    exampleQuestion,
    element('p', workedExample.questionVi, 'question-translation'),
    renderVietnameseSolution(workedExample.solution),
    element('p', workedExample.source, 'source'),
  );
  guide.append(element('h3', 'Bài tập tự luyện'));
  guide.append(element('p', 'Hãy tự làm trước khi mở lời giải.'));
  for (const [index, { title, pages, question, questionVi, solution }] of exercises.entries()) {
    const exercise = element('div', '', 'chapter-study-exercise');
    const heading = element('h4', `${index + 1}. ${title}`);
    const prompt = element('p', question);
    heading.lang = prompt.lang = 'en';
    const answer = element('details');
    answer.append(element('summary', 'Xem lời giải'), renderVietnameseSolution(solution));
    exercise.append(heading, element('p', `Data.pdf · trang ${pages}`, 'source'), prompt,
      element('p', questionVi, 'question-translation'), answer);
    guide.append(exercise);
  }
  for (const [index, slug] of questionSlugs.entries()) {
    const { text, textVi, choices, answer, explanationVi, basis, basisUrl } = questionById.get(`dm${chapterId}-${slug}`);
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
    answerDetails.append(element('summary', 'Xem lời giải'), answerText, renderVietnameseSolution(explanationVi));
    const source = element('p', '', 'source');
    source.append(lectureLink(basis, basisUrl));
    exercise.append(element('h4', `Câu ${exercises.length + index + 1}`), prompt,
      element('p', textVi, 'question-translation'), options, answerDetails, source);
    guide.append(exercise);
  }
  const headings = [...guide.querySelectorAll('.theory-topic h4, :scope > h3')].slice(1);
  for (const heading of headings) jump.add(new Option(heading.textContent));
  jump.addEventListener('change', () => {
    const heading = headings[jump.selectedIndex - 1];
    if (!heading) return;
    jump.selectedIndex = 0;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView();
  });
  return guide;
}

const decimalPattern = '[+-]?(?:\\d+(?:[.,]\\d+)?|[.,]\\d+)';
const numericAnswerPattern = new RegExp('^(' + decimalPattern + ')(?:/(' + decimalPattern + '))?$');
const rootAnswerPattern = new RegExp('^(?:√(' + decimalPattern + ')|(?:√|sqrt)\\((' + decimalPattern + ')\\))$', 'i');

function parseCalculationNumber(text, percent = false) {
  const normalized = text.normalize('NFKC').replaceAll('−', '-').replaceAll('⁄', '/')
    .replace(/\s*([/√()%])\s*/g, '$1');
  const number = value => Number(value.replace(',', '.'));
  const root = rootAnswerPattern.exec(normalized);
  if (root && !percent) return Math.sqrt(number(root[1] ?? root[2]));
  const parts = numericAnswerPattern.exec(percent ? normalized.replace(/%$/, '') : normalized);
  if (!parts) return NaN;
  const value = number(parts[1]);
  if (!parts[2]) return value;
  return value / number(parts[2]) * (percent && !normalized.endsWith('%') ? 100 : 1);
}

function checkCalculationField(raw, { kind, value, unit, tolerance = 1e-9 }) {
  const text = raw.trim();
  if (!text) return 'empty';
  if (kind === 'text') {
    const comparable = input => input.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
    return value.some(accepted => comparable(accepted) === comparable(text)) ? 'correct' : 'incorrect';
  }
  if (kind === 'list' || kind === 'set') {
    const list = text.replace(/^\((.*)\)$|^\[(.*)\]$|^\{(.*)\}$/, '$1$2$3')
      .split(/[\s,;]+/).filter(Boolean).map(item => parseCalculationNumber(item));
    if (!list.length || list.some(item => !Number.isFinite(item))) return 'format';
    const actual = kind === 'set' ? [...new Set(list)].sort((a, b) => a - b) : list;
    const expected = kind === 'set' ? [...value].sort((a, b) => a - b) : value;
    return actual.length === expected.length && actual.every((item, index) => Math.abs(item - expected[index]) <= tolerance)
      ? 'correct' : 'incorrect';
  }
  const actual = parseCalculationNumber(text, unit === '%');
  if (!Number.isFinite(actual)) return 'format';
  return Math.abs(actual - value) <= tolerance ? 'correct' : 'incorrect';
}

function renderCalculationForm(fields, problemId, solution) {
  const form = element('form', '', 'calculation-form');
  const fieldset = element('fieldset');
  const grid = element('div', '', 'calculation-fields');
  const status = element('p', '', 'calculation-feedback');
  status.setAttribute('role', 'status');
  const messages = { correct: 'Đúng', incorrect: 'Chưa đúng', empty: 'Chưa nhập', format: 'Định dạng chưa hợp lệ' };
  const inputs = fields.map((field, index) => {
    const row = element('div', '', 'calculation-field');
    const input = element('input');
    input.type = 'text';
    input.id = `${problemId}-${index + 1}`;
    input.autocomplete = 'off';
    input.spellcheck = false;
    input.maxLength = 120;
    const label = element('label', field.label);
    label.htmlFor = input.id;
    const feedback = element('span', '', 'calculation-field-feedback');
    feedback.id = `${input.id}-feedback`;
    const hintText = field.kind === 'list' || field.kind === 'set'
      ? 'Cách nhau bằng dấu chấm phẩy hoặc dấu phẩy. Dùng dấu chấm cho phần thập phân.'
      : field.unit === '%' ? 'Nhập theo thang 0–100, ví dụ 25 hoặc 25%.'
      : field.tolerance ? `Có thể dùng phân số hoặc làm tròn đến ${field.tolerance < 0.005 ? 'ba' : 'hai'} chữ số thập phân.` : '';
    const hint = element('small', hintText, 'calculation-field-hint');
    hint.id = `${input.id}-hint`;
    input.setAttribute('aria-describedby', hintText ? `${hint.id} ${feedback.id}` : feedback.id);
    row.append(label, input);
    if (hintText) row.append(hint);
    row.append(feedback);
    grid.append(row);
    input.addEventListener('input', () => {
      delete row.dataset.result;
      input.removeAttribute('aria-invalid');
      feedback.textContent = '';
      status.textContent = '';
    });
    return { field, row, input, feedback };
  });
  fieldset.append(element('legend', 'Đáp án của bạn'), grid);
  const submit = element('button', 'Kiểm tra', 'button button-primary');
  submit.type = 'submit';
  form.append(fieldset, submit, status);
  form.addEventListener('submit', event => {
    event.preventDefault();
    let correct = 0;
    let checked = 0;
    for (const { field, row, input, feedback } of inputs) {
      const result = checkCalculationField(input.value, field);
      row.dataset.result = result;
      input.setAttribute('aria-invalid', String(result === 'format' || result === 'incorrect'));
      feedback.textContent = messages[result];
      if (result === 'correct') correct++;
      if (result === 'correct' || result === 'incorrect') checked++;
    }
    status.textContent = checked ? `Đúng ${correct}/${inputs.length} ý.` : 'Hãy nhập ít nhất một đáp án hợp lệ để kiểm tra.';
    if (checked) solution.hidden = false;
  });
  return form;
}

function renderCalculationProblem({ title, page, question, questionVi, steps, answer, adapted, fields }, slideUrl, chapterId, number, worked = false) {
  const problem = element('section', '', worked ? 'calculation-problem calculation-worked' : 'calculation-problem');
  const heading = element('h4', worked ? title : `${number}. ${title}`);
  const prompt = element('p', question, 'calculation-prompt');
  heading.lang = prompt.lang = 'en';
  const label = `Slide trang ${page}${adapted ? ' · dữ kiện luyện thêm' : ''}`;
  const source = element('p', '', 'source');
  source.append(lectureLink(label, `${slideUrl}#page=${page}`));
  const solution = element('details', '', 'calculation-solution');
  solution.open = worked;
  solution.hidden = !worked;
  const stepList = element('ol');
  for (const step of steps) stepList.append(element('li', step));
  const finalAnswer = element('p', '', 'calculation-answer');
  finalAnswer.append(element('strong', 'Kết quả '), answer);
  solution.append(element('summary', 'Lời giải từng bước'), stepList, finalAnswer);
  problem.append(heading, source, prompt, element('p', questionVi, 'question-translation'));
  if (!worked) problem.append(renderCalculationForm(fields, `calc-${chapterId}-${number}`, solution));
  problem.append(solution);
  return problem;
}

function renderCalculationGuide({ id, calculations, slideUrl }) {
  const guide = element('div');
  const [worked, ...practice] = calculations;
  guide.append(
    element('h3', 'Bài mẫu giải từng bước'),
    renderCalculationProblem(worked, slideUrl, id, 0, true),
    element('h3', 'Bài tự luyện'),
    element('p', 'Nhập kết quả rồi bấm Kiểm tra để xem từng bước giải.'),
    ...practice.map((problem, index) => renderCalculationProblem(problem, slideUrl, id, index + 1)),
  );
  return guide;
}

function createMilestones(chapters, questionById, links, picker) {
  const storageKey = 'on-trac-nghiem:data-mining:milestones:v1';
  const progress = document.getElementById('milestone-progress');
  progress.hidden = false;
  const meter = progress.querySelector('progress');
  const status = progress.querySelector('[role="status"]');
  const warning = progress.querySelector('small');
  const topics = chapters.flatMap(chapter => chapter.studyGuide.topics);
  meter.max = topics.length;
  const completed = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    for (const { questionId } of topics) {
      if (Array.isArray(saved) && saved.includes(questionId)) completed.add(questionId);
    }
  } catch {
    warning.hidden = false;
  }
  const pending = topic => !completed.has(topic.questionId);
  const firstIncomplete = () => chapters.find(chapter => chapter.studyGuide.topics.some(pending));

  function updateProgress() {
    let finished = 0;
    for (const [index, { id, title, studyGuide }] of chapters.entries()) {
      const total = studyGuide.topics.length;
      const done = total - studyGuide.topics.filter(pending).length;
      if (done === total) finished++;
      const label = `Mốc ${index + 1} · Chương ${id}`;
      const count = done === total ? '✓' : `${done}/${total}`;
      const link = links.get(`#chuong-${id}`);
      const name = element('span', title);
      name.lang = 'en';
      link.replaceChildren(element('small', label), element('strong', count), name);
      picker.options[index].text = `${label}. ${title} (${count})`;
    }
    meter.value = completed.size;
    status.textContent = `${finished}/${chapters.length} mốc · ${completed.size}/${topics.length} chủ đề`;
  }
  updateProgress();

  function setComplete(questionId, done) {
    if (done) completed.add(questionId);
    else completed.delete(questionId);
    updateProgress();
    try {
      localStorage.setItem(storageKey, JSON.stringify([...completed]));
    } catch {
      warning.hidden = false;
    }
  }

  function render(chapter) {
    const stage = chapters.indexOf(chapter);
    const group = chapter.studyGuide.topics;
    const guide = element('div', '', 'milestone-guide');
    const select = element('select', '', 'review-jump');
    select.id = 'milestone-topic';
    const label = element('label', 'Chủ đề tự kiểm tra', 'field-label');
    label.htmlFor = select.id;
    const panel = element('section');
    guide.append(element('p', 'Mỗi chủ đề có một câu tự kiểm tra. Trả lời đúng để đánh dấu đã nắm. Tiến độ được lưu riêng trên trình duyệt này.'),
      label, select, panel);
    for (const [index, topic] of group.entries()) select.add(new Option(topic.title, index));

    function showTopic(index, focus = false) {
      const topic = group[index];
      const question = questionById.get(topic.questionId);
      const heading = element('h3', topic.title);
      heading.tabIndex = -1;
      const theory = element('details', '', 'milestone-theory');
      theory.append(element('summary', 'Ôn lại lý thuyết'), renderTheory(topic));
      const prompt = element('p', question.text);
      prompt.lang = 'en';
      const choices = element('div', '', 'choices');
      choices.lang = 'en';
      const feedback = element('div', '', 'milestone-feedback');
      feedback.setAttribute('role', 'status');
      const actions = element('div', '', 'milestone-actions');
      const retry = element('button', 'Làm lại câu này', 'button button-secondary');
      const next = element('button', '', 'button button-primary');
      const buttons = question.choices.map(choice => {
        const button = element('button', '', 'choice');
        button.append(element('span', choice.id, 'choice-letter'), element('span', choice.text));
        button.addEventListener('click', () => {
          if (button.getAttribute('aria-disabled') === 'true') return;
          if (choice.id === question.answer) setComplete(question.id, true);
          showResult(choice.id);
        });
        choices.append(button);
        return button;
      });
      function showResult(selected) {
        for (const [i, item] of group.entries()) {
          select.options[i].text = `${pending(item) ? '' : '✓ '}${i + 1}. ${item.title}`;
        }
        const answered = Boolean(selected);
        const correct = selected === question.answer;
        buttons.forEach((button, i) => {
          const id = question.choices[i].id;
          button.setAttribute('aria-disabled', String(answered));
          button.classList.toggle('is-correct', answered && id === question.answer);
          button.classList.toggle('is-wrong', !correct && id === selected);
        });
        feedback.replaceChildren();
        if (answered) {
          const result = correct ? 'Chính xác!' : `Bạn chọn ${selected}. Chưa đúng.`;
          feedback.append(element('strong', `${result} Đáp án ${question.answer}.`), renderVietnameseSolution(question.explanationVi));
          if (correct && !group.some(pending)) {
            feedback.append(element('p', firstIncomplete() ? `Bạn đã hoàn thành mốc ${stage + 1}.` : 'Bạn đã hoàn thành tất cả các mốc!', 'milestone-complete'));
          }
        }
        retry.hidden = !answered;
        const last = index === group.length - 1;
        next.hidden = last && (!firstIncomplete() || group.findIndex(pending) === index);
        next.textContent = !last ? 'Chủ đề tiếp theo' : group.some(pending) ? 'Ôn phần còn thiếu'
          : stage < chapters.length - 1 ? 'Mốc tiếp theo' : 'Đến mốc chưa xong';
      }
      retry.addEventListener('click', () => {
        if (completed.has(question.id)) setComplete(question.id, false);
        showResult();
        buttons[0].focus();
      });
      next.addEventListener('click', () => {
        if (index + 1 < group.length) showTopic(index + 1, true);
        else if (group.some(pending)) showTopic(group.findIndex(pending), true);
        else location.hash = `chuong-${(chapters[stage + 1] ?? firstIncomplete()).id}`;
      });
      select.selectedIndex = index;
      showResult(completed.has(question.id) ? question.answer : undefined);
      actions.append(retry, next);
      panel.replaceChildren(heading, theory, prompt, element('p', question.textVi, 'question-translation'));
      appendContext(panel, question);
      panel.append(choices, feedback, actions);
      if (focus) {
        heading.focus({ preventScroll: true });
        label.scrollIntoView();
      }
    }
    select.addEventListener('change', () => showTopic(select.selectedIndex));
    showTopic(Math.max(0, group.findIndex(pending)));
    return guide;
  }
  return { render, start: firstIncomplete() ?? chapters[0] };
}

async function initializeReview() {
  const status = document.getElementById('review-status');
  const layout = document.getElementById('review-layout');
  const content = document.getElementById('mining-review-content');
  const chapterList = document.getElementById('review-chapter-links');
  const lectureList = document.getElementById('review-slide-links');
  const picker = document.getElementById('review-chapter-select');
  const summaryLink = document.getElementById('review-mode-summary');
  const calculationLink = document.getElementById('review-mode-calculations');
  const milestoneLink = document.getElementById('review-mode-milestones');
  const mode = new URLSearchParams(location.search).get('mode');
  const calculationsMode = mode === 'calculations';
  const milestoneMode = mode === 'milestones';

  if (calculationsMode || milestoneMode) {
    const heading = calculationsMode ? 'Luyện bài tính Khai phá dữ liệu' : 'Ôn theo mốc · Khai phá dữ liệu';
    document.title = `${heading} · Ôn Trắc Nghiệm`;
    document.querySelector('main h1').textContent = heading;
    summaryLink.removeAttribute('aria-current');
    const activeLink = calculationsMode ? calculationLink : milestoneLink;
    activeLink.setAttribute('aria-current', 'page');
  }
  if (milestoneMode) {
    document.getElementById('review-chapters-title').textContent = 'Lộ trình ôn tập';
    document.querySelector('label[for="review-chapter-select"]').textContent = 'Chọn mốc';
    chapterList.classList.add('milestone-list');
  }

  try {
    const response = await fetch('./data-mining.json');
    if (!response.ok) throw new Error(`Data Mining review returned HTTP ${response.status}`);
    const { questions, review: { chapters, references, milestones } } = await response.json();
    const questionById = new Map(questions.map(question => [question.id, question]));
    const availableChapters = milestoneMode ? milestones.map(id => chapters.find(chapter => chapter.id === id))
      : calculationsMode ? chapters.filter(chapter => chapter.calculations) : chapters;
    const chaptersByHash = new Map(availableChapters.map(chapter => [`#chuong-${chapter.id}`, chapter]));
    const links = new Map();
    const calculationGuides = new Map();
    let activeHash;

    for (const [hash, { id, title, slideUrl }] of chaptersByHash) {
      const label = `${id}. ${title}`;
      const link = element('a', label);
      link.href = hash;
      if (!milestoneMode) link.lang = 'en';
      const item = element('li');
      item.append(link);
      chapterList.append(item);
      links.set(hash, link);
      const option = new Option(label, hash);
      if (!milestoneMode) option.lang = 'en';
      picker.add(option);
      if (slideUrl) {
        const lecture = element('li');
        lecture.append(lectureLink(label, slideUrl));
        lectureList.append(lecture);
      }
    }

    const path = milestoneMode ? createMilestones(availableChapters, questionById, links, picker) : null;
    const defaultHash = `#chuong-${(path?.start ?? availableChapters[0]).id}`;
    const sources = element('details', '', 'review-sources');
    const sourceList = element('ul');
    for (const { title, url } of references) {
      const link = element('a', title);
      link.href = url;
      const item = element('li');
      item.append(link);
      sourceList.append(item);
    }
    sources.append(element('summary', 'Tài liệu tham khảo'), sourceList);

    function showChapter() {
      const hash = chaptersByHash.has(location.hash) ? location.hash : defaultHash;
      if (hash === activeHash) return;
      const chapter = chaptersByHash.get(hash);
      const { id, title, slides, slideUrl, studyGuide } = chapter;
      const heading = element('h2', `${id}. ${title}`);
      heading.id = 'review-chapter-heading';
      heading.lang = 'en';
      const source = element('p', milestoneMode ? `Mốc ${milestones.indexOf(id) + 1} / ${milestones.length} · ${slides}` : slides, 'source');
      sources.open = false;
      const chapterHeader = element('div', '', 'review-chapter-header');
      chapterHeader.append(heading);
      if (slideUrl) chapterHeader.append(lectureLink('Mở slide PDF', slideUrl, 'bank-button'));
      if (calculationsMode && !calculationGuides.has(id)) {
        calculationGuides.set(id, renderCalculationGuide(chapter));
      }
      const body = milestoneMode ? path.render(chapter)
        : calculationsMode ? calculationGuides.get(id) : renderChapterGuide(studyGuide, id, questionById);
      content.replaceChildren(chapterHeader, source, body, sources);
      summaryLink.href = `./data-mining-review.html${hash}`;
      milestoneLink.href = `./data-mining-review.html?mode=milestones${location.hash ? hash : ''}`;
      calculationLink.href = `./data-mining-review.html?mode=calculations${chapter.calculations ? hash : ''}`;
      links.get(activeHash)?.removeAttribute('aria-current');
      links.get(hash).setAttribute('aria-current', 'location');
      picker.value = hash;
      if (activeHash) window.scrollTo(0, 0);
      activeHash = hash;
    }

    showChapter();
    picker.addEventListener('change', () => { location.hash = picker.value; });
    window.addEventListener('hashchange', showChapter);
    status.hidden = true;
    layout.hidden = false;
  } catch (error) {
    status.textContent = 'Không tải được nội dung ôn tập. Hãy tải lại trang.';
    console.error(error);
  }
}

initializeReview();
