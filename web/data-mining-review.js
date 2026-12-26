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
  link.href = `./${slideUrl}`;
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

function renderChapterGuide({ topics, formulaGroups, workedExample, exercises = [], questionSlugs = [] }, chapterId, questionById) {
  const guide = element('div', '', 'chapter-study-guide');
  guide.lang = 'vi';
  guide.append(element('h3', 'Kiến thức cần nắm'), studyList(topics));
  const formulaHeading = chapterId === 1 ? 'Quy tắc nhận diện bài toán' : 'Công thức cần dùng';
  guide.append(element('h3', formulaHeading), ...formulaGroups.map(renderFormulaGroup));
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

function renderCalculationProblem({ title, page, question, steps, answer, adapted, fields }, slideUrl, chapterId, number, worked = false) {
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
  problem.append(heading, source, prompt);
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
    element('p', 'Tự giải đề tiếng Anh, nhập kết quả rồi bấm Kiểm tra để xem đúng sai và mở lời giải.'),
    ...practice.map((problem, index) => renderCalculationProblem(problem, slideUrl, id, index + 1)),
  );
  return guide;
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
  const calculationsMode = new URLSearchParams(location.search).get('mode') === 'calculations';

  if (calculationsMode) {
    const heading = 'Luyện bài tính Khai phá dữ liệu';
    document.title = `${heading} · Ôn Trắc Nghiệm`;
    document.querySelector('main h1').textContent = heading;
    summaryLink.removeAttribute('aria-current');
    calculationLink.setAttribute('aria-current', 'page');
  }

  try {
    const response = await fetch('./data-mining.json');
    if (!response.ok) throw new Error(`Data Mining review returned HTTP ${response.status}`);
    const { questions, review: { chapters, references } } = await response.json();
    const questionById = new Map(questions.map(question => [question.id, question]));
    const availableChapters = calculationsMode ? chapters.filter(chapter => chapter.calculations) : chapters;
    const chaptersByHash = new Map(availableChapters.map(chapter => [`#chuong-${chapter.id}`, chapter]));
    const supplementParents = new Map();
    for (const [hash, chapter] of chaptersByHash) {
      for (const supplement of chapter.supplements ?? []) supplementParents.set(`#chuong-${supplement.id}`, hash);
    }
    const links = new Map();
    const calculationGuides = new Map();
    const defaultHash = `#chuong-${availableChapters[0].id}`;
    let activeHash;

    for (const [hash, { id, title, slideUrl }] of chaptersByHash) {
      const label = `${id}. ${title}`;
      const link = element('a', label);
      link.href = hash;
      link.lang = 'en';
      const item = element('li');
      item.append(link);
      chapterList.append(item);
      links.set(hash, link);
      const option = new Option(label, hash);
      option.lang = 'en';
      picker.add(option);
      if (slideUrl) {
        const lecture = element('li');
        lecture.append(lectureLink(label, slideUrl));
        lectureList.append(lecture);
      }
    }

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
      const hash = chaptersByHash.has(location.hash) ? location.hash : supplementParents.get(location.hash) ?? defaultHash;
      if (hash === activeHash) return;
      const chapter = chaptersByHash.get(hash);
      const { id, title, slides, slideUrl, studyGuide } = chapter;
      const heading = element('h2', `${id}. ${title}`);
      heading.id = 'review-chapter-heading';
      heading.lang = 'en';
      const source = element('p', [slides, `Han, Pei & Tong (4th ed.), Chapter ${id}`].filter(Boolean).join(' · '), 'source');
      sources.open = false;
      const chapterHeader = element('div', '', 'review-chapter-header');
      chapterHeader.append(heading);
      if (slideUrl) chapterHeader.append(lectureLink('Mở slide PDF', slideUrl, 'bank-button'));
      if (calculationsMode && !calculationGuides.has(id)) {
        calculationGuides.set(id, renderCalculationGuide(chapter));
      }
      const body = calculationsMode ? calculationGuides.get(id) : renderChapterGuide(studyGuide, id, questionById);
      if (!calculationsMode) {
        for (const supplement of chapter.supplements ?? []) {
          const section = element('details', '', 'chapter-supplement');
          section.open = location.hash === `#chuong-${supplement.id}`;
          section.append(element('summary', `Đọc thêm · ${supplement.title}`),
            renderChapterGuide(supplement.studyGuide, supplement.id, questionById));
          body.append(section);
        }
      }
      content.replaceChildren(chapterHeader, source, body, sources);
      summaryLink.href = `./data-mining-review.html${hash}`;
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
