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

function mathNode(tag, value) {
  const node = document.createElementNS('http://www.w3.org/1998/Math/MathML', tag);
  if (value) node.textContent = value;
  return node;
}

// A formula line is plain text or a list of text parts and [numerator, denominator] pairs.
function renderFormulaLine(line) {
  const row = mathNode('mrow');
  for (const [index, part] of [line].flat().entries()) {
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
    card.append(element('h5', name), ...lines.map(renderFormulaLine));
    if (note) card.append(element('p', note, 'formula-note'));
    cards.append(card);
  }
  group.append(element('h4', title), cards);
  return group;
}

function renderTable(headers, rows, className) {
  const wrapper = element('div', '', 'mining-table');
  const table = element('table', '', className);
  const head = table.createTHead().insertRow();
  for (const name of headers) {
    const cell = element('th', name);
    cell.scope = 'col';
    head.append(cell);
  }
  const body = table.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    for (const value of values) row.insertCell().append(value);
  }
  wrapper.append(table);
  return wrapper;
}

function english(text) {
  const node = element('span', text);
  node.lang = 'en';
  return node;
}

// Tables marked recall-table can hide their right column for self-testing.
function renderMemory({ question, groups }, guide) {
  const label = element('label', '', 'recall-toggle');
  const toggle = element('input');
  toggle.type = 'checkbox';
  label.append(toggle, 'Che cột phải để tự kiểm tra');
  toggle.addEventListener('change', () => {
    guide.classList.toggle('recall-mode', toggle.checked);
    for (const row of guide.querySelectorAll('.recall-table tbody tr')) {
      row.classList.remove('shown');
      row.tabIndex = toggle.checked ? 0 : -1;
    }
  });
  const reveal = event => {
    const row = toggle.checked && event.target.closest('.recall-table tbody tr');
    if (!row || (event.type === 'keydown' && !['Enter', ' '].includes(event.key))) return;
    event.preventDefault();
    row.classList.toggle('shown');
  };
  guide.addEventListener('click', reveal);
  guide.addEventListener('keydown', reveal);

  const intro = element('p', 'Đọc mẹo nhớ, che cột phải, tự nói lại ý chính rồi bấm vào dòng để xem mình nhớ đúng chưa.');
  const parts = [element('p', question, 'chapter-question'), intro, label];
  for (const { title, hook, rows } of groups) {
    const tip = element('p', '', 'theory-note');
    tip.append(element('strong', 'Mẹo nhớ: '), hook);
    parts.push(element('h4', title), tip,
      renderTable(['Khái niệm', 'Nhớ là'], rows.map(([term, meaning]) => [english(term), element('span', meaning)]), 'recall-table'));
  }
  return parts;
}

function renderExamOverview({ questions, chapters, mockExams, examMinutes }) {
  const section = document.getElementById('exam-overview');
  const size = mockExams[0].length;
  const heading = element('h2', 'Đề thi cuối kỳ');
  heading.id = 'exam-overview-title';
  const rows = chapters.map(({ id, examTopic, studyGuide }) => {
    const link = element('a', `${id}. ${examTopic}`);
    link.href = `#chuong-${id}`;
    link.lang = 'en';
    return [link, studyGuide.memory.question, String(questions.filter(question => Object.hasOwn(question.chapters, `dm${id}`)).length)];
  });
  const practice = element('p');
  const understand = element('a', 'Hiểu bài theo chương');
  understand.href = './?subject=data-mining&set=focus';
  const scenarios = element('a', 'Tình huống');
  scenarios.href = './?subject=data-mining&set=scenario';
  const exams = element('a', `${mockExams.length} đề thi thử`);
  exams.href = './?subject=data-mining';
  practice.append('Đề hỏi lý thuyết và nguyên lý. Nên làm bộ ', understand, ' để nắm bản chất, rồi bộ ', scenarios,
    ' để tập chọn cách xử lý, cuối cùng làm ', exams, '.');
  section.append(heading,
    element('p', `${size} câu trắc nghiệm tiếng Anh, làm trên máy trong ${examMinutes} phút, trung bình ${Math.floor(examMinutes * 60 / size)} giây mỗi câu.`),
    renderTable(['Nội dung thi', 'Chương này trả lời câu hỏi', 'Số câu'], rows, 'exam-topics'), practice);
  section.hidden = false;
}

function renderChapterGuide({ memory, topics, cues, decisions, confusions, formulaGroups, questionSlugs }, chapterId, questionById) {
  const guide = element('div', '', 'chapter-study-guide');
  guide.lang = 'vi';
  const jump = element('select', '', 'review-jump');
  jump.setAttribute('aria-label', 'Đi đến nội dung trong chương');
  jump.add(new Option('Đi đến nội dung trong chương…', ''));
  const pairs = element('dl', '', 'theory-terms');
  for (const [pair, difference] of confusions) {
    const name = element('dt', pair);
    name.lang = 'en';
    pairs.append(name, element('dd', difference));
  }
  guide.append(jump, element('h3', 'Nhớ nhanh cả chương'), ...renderMemory(memory, guide),
    element('h3', 'Dễ nhầm'), pairs,
    element('h3', 'Từ khóa tiếng Anh và đáp án'),
    element('p', 'Khi câu hỏi có cụm từ ở cột trái, hãy nghĩ ngay tới khái niệm ở cột phải.'),
    renderTable(['Cụm từ trong câu hỏi', 'Đáp án cần nghĩ tới'], cues.map(pair => pair.map(english)), 'cue-table recall-table'),
    element('h3', 'Tình huống: chọn gì và vì sao'),
    renderTable(['Tình huống', 'Nên chọn', 'Vì sao không chọn cách khác'], decisions, 'decision-table'),
    element('h3', 'Kiến thức chi tiết'),
    element('p', 'Bấm vào từng mục khi cần đọc kỹ hơn.'),
  );
  for (const [index, topic] of topics.entries()) {
    const section = element('details', '', 'theory-topic');
    const summary = element('summary');
    summary.append(element('h4', `${index + 1}. ${topic.title}`));
    section.append(summary, renderTheory(topic));
    guide.append(section);
  }
  guide.append(element('h3', 'Công thức cần hiểu'), ...formulaGroups.map(renderFormulaGroup),
    element('h3', 'Trắc nghiệm luyện nhanh'));
  for (const [index, slug] of questionSlugs.entries()) {
    const question = questionById.get(`dm${chapterId}-${slug}`);
    const { text, textVi, choices, answer, explanationVi, basis, basisUrl } = question;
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
    answerDetails.append(element('summary', 'Xem bản dịch và lời giải'),
      element('p', textVi, 'question-translation'), answerText, renderVietnameseSolution(explanationVi));
    const source = element('p', '', 'source');
    source.append(lectureLink(basis, basisUrl));
    exercise.append(element('h4', `Câu ${index + 1}${question.topic === 'scenario' ? ' · Tình huống' : ''}`), prompt);
    appendContext(exercise, question);
    exercise.append(options, answerDetails, source);
    guide.append(exercise);
  }
  const headings = [...guide.querySelectorAll('.theory-topic h4, :scope > h3')];
  for (const heading of headings) jump.add(new Option(heading.textContent));
  jump.addEventListener('change', () => {
    const heading = headings[jump.selectedIndex - 1];
    if (!heading) return;
    jump.selectedIndex = 0;
    const topic = heading.closest('details');
    if (topic) topic.open = true;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView();
  });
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
          feedback.append(element('strong', `${result} Đáp án ${question.answer}.`),
            element('p', question.textVi, 'question-translation'), renderVietnameseSolution(question.explanationVi));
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
      panel.replaceChildren(heading, theory, prompt);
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
  const milestoneLink = document.getElementById('review-mode-milestones');
  const mode = new URLSearchParams(location.search).get('mode');
  const milestoneMode = mode === 'milestones';

  if (milestoneMode) {
    const heading = 'Ôn theo mốc · Khai phá dữ liệu';
    document.title = `${heading} · Ôn Trắc Nghiệm`;
    document.querySelector('main h1').textContent = heading;
    summaryLink.removeAttribute('aria-current');
    milestoneLink.setAttribute('aria-current', 'page');
    document.getElementById('review-chapters-title').textContent = 'Lộ trình ôn tập';
    document.querySelector('label[for="review-chapter-select"]').textContent = 'Chọn mốc';
    chapterList.classList.add('milestone-list');
  }

  try {
    const response = await fetch('./data-mining.json');
    if (!response.ok) throw new Error(`Data Mining review returned HTTP ${response.status}`);
    const { questions, mockExams, examMinutes, review: { chapters, references, milestones } } = await response.json();
    const questionById = new Map(questions.map(question => [question.id, question]));
    const availableChapters = milestoneMode ? milestones.map(id => chapters.find(chapter => chapter.id === id)) : chapters;
    const chaptersByHash = new Map(availableChapters.map(chapter => [`#chuong-${chapter.id}`, chapter]));
    const links = new Map();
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
      const body = milestoneMode ? path.render(chapter) : renderChapterGuide(studyGuide, id, questionById);
      content.replaceChildren(chapterHeader, source, body, sources);
      summaryLink.href = `./data-mining-review.html${hash}`;
      milestoneLink.href = `./data-mining-review.html?mode=milestones${location.hash ? hash : ''}`;
      links.get(activeHash)?.removeAttribute('aria-current');
      links.get(hash).setAttribute('aria-current', 'location');
      picker.value = hash;
      if (activeHash) (milestoneMode ? document.body : layout).scrollIntoView();
      activeHash = hash;
    }

    if (!milestoneMode) renderExamOverview({ questions, chapters, mockExams, examMinutes });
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
