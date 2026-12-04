import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const bank = JSON.parse(await readFile(new URL('../data/tthcm-question-bank.json', import.meta.url), 'utf8'));
const gradedStatuses = new Set(['verified', 'reference_verified', 'user_confirmed']);
const verifiedReviews = new Set(['verified', 'corrected', 'added']);
const questions = [];
const excluded = [];

for (const question of bank.questions) {
  const { canonicalSource, sources, secondReview, status, choices, answer } = question;
  const chapterNumbers = new Map();
  for (const { sourceId, questionNumber } of sources) {
    if (/^C[1-6]$/.test(sourceId)) {
      chapterNumbers.set(sourceId, Math.min(questionNumber, chapterNumbers.get(sourceId) ?? Infinity));
    }
  }

  const canonical = sources.find(({ sourceId, questionNumber }) =>
    sourceId === canonicalSource.sourceId && questionNumber === canonicalSource.questionNumber);
  const supportingSource = [canonical, ...sources].find(source => verifiedReviews.has(source?.review?.status));
  const review = supportingSource?.review ?? canonical?.review;
  const description = secondReview?.note ?? review?.reason;
  const shared = {
    id: question.id,
    text: question.question,
    choices,
    chapters: Object.fromEntries(chapterNumbers),
    explanation: description,
    pages: review?.pdfPages ?? [],
    basis: status === 'reference_verified'
      ? 'Rà soát theo giáo trình và sử liệu'
      : status === 'user_confirmed'
        ? 'Khóa đáp án LMS'
        : 'Đối chiếu bài giảng PTIT',
    confidence: secondReview?.confidence ?? null,
  };

  if (!description) throw new Error(`Thiếu giải thích cho ${question.id}`);
  if (!gradedStatuses.has(status) || !answer) {
    excluded.push(shared);
    continue;
  }
  if (question.type !== 'single_choice' || !choices.some(choice => choice.id === answer.choiceId)) {
    throw new Error(`Không thể chấm câu ${question.id}`);
  }
  questions.push({ ...shared, answer: answer.choiceId });
}

// These review notes refer to letters in the original LMS option order.
const lmsNotes = {
  'tthcm-lms-085': 'Bài giảng trình bày quyền độc lập, tự do, nền độc lập thật sự và mối liên hệ giữa độc lập với hạnh phúc của nhân dân. Mở rộng quan hệ đối ngoại không được đặt thành một tiểu mục ở đây.',
  'tthcm-lms-009': 'Bài giảng nêu vận động quần chúng, tổ chức các đoàn thể theo đối tượng và tập hợp các đoàn thể trong Mặt trận. Tổ chức hoạt động để tăng cường đoàn kết không được nêu thành một phương thức riêng trong mục này.',
  'tthcm-lms-073': 'Bài giảng xếp văn hóa là mục tiêu và động lực, văn hóa là một mặt trận và văn hóa phục vụ quần chúng vào phần vai trò của văn hóa. Bài giảng cũng nêu văn hóa do quần chúng sáng tạo, nên câu phủ định này chưa có đáp án rõ ràng khi đối chiếu.',
  'tthcm-lms-049': 'Bài giảng nêu các nhóm chuẩn mực gồm trung hiếu, cần kiệm liêm chính, thương yêu con người và tinh thần quốc tế. “Sống hài hòa, đảm bảo lợi ích của nhân dân” không phải tên một nhóm chuẩn mực trong mục này.',
};
const questionsById = new Map(bank.questions.map(question => [question.id, question]));
const lms = bank.sourceSets.LMS.userProvidedVersion.questionIdsInOrder.map((id, index) => {
  const source = questionsById.get(id)?.sources.find(entry => entry.sourceId === 'LMS' && entry.userProvidedVariant);
  const variant = source?.userProvidedVariant;
  if (
    variant?.position !== index + 1 ||
    !variant.choices.some(choice => choice.id === variant.answer?.choiceId) ||
    !source.review?.reason
  ) {
    throw new Error(`Dữ liệu LMS chưa đầy đủ cho câu ${id}`);
  }
  return {
    id,
    text: variant.question,
    choices: variant.choices,
    answer: variant.answer.choiceId,
    group: variant.group,
    groupQuestion: variant.questionNumber,
    basis: 'Khóa đáp án bản LMS',
    explanation: lmsNotes[id] ?? source.review.reason,
    pages: source.review.pdfPages ?? [],
    warning: source.review.status === 'invalid_question'
      ? 'Câu này được chấm theo khóa LMS. Bài giảng chưa cho một đáp án rõ ràng.'
      : null,
  };
});

const dist = new URL('../dist/', import.meta.url);
await mkdir(dist, { recursive: true });
await cp(new URL('../web/', import.meta.url), dist, { recursive: true });
await writeFile(new URL('questions.json', dist), JSON.stringify({ questions, excluded, lms }));
console.log(`Đã tạo dist với ${questions.length} câu ngân hàng, ${lms.length} câu trong bộ LMS riêng và ${excluded.length} câu tham khảo.`);
