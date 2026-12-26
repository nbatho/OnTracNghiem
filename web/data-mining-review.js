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

async function initializeReview() {
  const status = document.getElementById('review-status');
  const layout = document.getElementById('review-layout');
  const content = document.getElementById('mining-review-content');
  const chapterList = document.getElementById('review-chapter-links');
  const lectureList = document.getElementById('review-slide-links');
  const picker = document.getElementById('review-chapter-select');

  try {
    const response = await fetch('./data-mining.json');
    if (!response.ok) throw new Error(`Data Mining review returned HTTP ${response.status}`);
    const { questions, review: { chapters, references } } = await response.json();
    const questionById = new Map(questions.map(question => [question.id, question]));
    const chaptersByHash = new Map(chapters.map(chapter => [`#chuong-${chapter.id}`, chapter]));
    const links = new Map();
    const defaultHash = `#chuong-${chapters[0].id}`;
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
      const hash = chaptersByHash.has(location.hash) ? location.hash : defaultHash;
      if (hash === activeHash) return;
      const { id, title, slides, slideUrl, studyGuide } = chaptersByHash.get(hash);
      const heading = element('h2', `${id}. ${title}`);
      heading.id = 'review-chapter-heading';
      heading.lang = 'en';
      const source = element('p', [slides, `Han, Pei & Tong (4th ed.), Chapter ${id}`].filter(Boolean).join(' · '), 'source');
      sources.open = false;
      const chapterHeader = element('div', '', 'review-chapter-header');
      chapterHeader.append(heading);
      if (slideUrl) chapterHeader.append(lectureLink('Mở slide PDF', slideUrl, 'bank-button'));
      content.replaceChildren(chapterHeader, source, renderChapterGuide(studyGuide, id, questionById), sources);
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
