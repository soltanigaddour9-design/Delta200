// Kader's IELTS Advantage study plan (10-week roadmap, test 25 December 2026),
// mapped to the real VIP module links, plus the catch-up rules used from 5 December.

export const TEST_DATE = '2026-12-25';
export const PLAN_START = '2026-10-15';
export const VIP = 'https://pellacademy.mykajabi.com/products/';
const LIB = 'the-complete-vip-system-library/categories/', EFP = 'english-foundations-pack/categories/';

/* Skills: fixed colours used across the whole IELTS world */
export const SKILLS = {
  T1: { name: 'Writing Task 1', c: '#00b8ff' }, T2: { name: 'Writing Task 2', c: '#ff7a00' },
  L: { name: 'Listening', c: '#a06bff' }, R: { name: 'Reading', c: '#22c55e' }, S: { name: 'Speaking', c: '#ff3d7f' },
  G: { name: 'Grammar', c: '#ffd400' }, V: { name: 'Vocabulary', c: '#00e5c0' }, P: { name: 'Pronunciation', c: '#b5f23d' },
  FB: { name: 'Expert feedback', c: '#ff2d55' }, ONE: { name: '1-1 lesson', c: '#8b93ff' }, TEST: { name: 'Practice test', c: '#ffb020' },
  WEB: { name: 'Practice on this site', c: '#7cf5ff' }
};

/* Every VIP module in the plan: [id, skill, title, url path, minutes at 1.25x speed, site "use" route, use label] */
const M = [
  ['T1-01', 'T1', 'Task 1 Academic: Welcome', LIB + '2157697094/posts/2187901576', 25, '#/ielts/task1', 'Task 1 overview page'],
  ['T1-02', 'T1', 'Task 1 Academic: Question Types and Marking Criteria', LIB + '2157697094/posts/2187901588', 40, '#/ielts/task1', 'Task 1 band 9 criteria'],
  ['T1-03', 'T1', 'Task 1 Academic: Analyse Graphs, Charts and Tables', LIB + '2157697094/posts/2187901602', 40, '#/ielts/play/groupit', 'Group It'],
  ['T1-04', 'T1', 'Task 1 Academic: Planning, Structure and Identifying Key Features', LIB + '2157697094/posts/2187901611', 40, '#/ielts/task1', 'The 3-minute plan'],
  ['T1-05', 'T1', 'Task 1 Academic: Introductions and Overviews', LIB + '2157697094/posts/2187901618', 40, '#/ielts/play/overview', 'Overview Spotter'],
  ['T1-06', 'T1', 'Task 1 Academic: Details Paragraphs', LIB + '2157697094/posts/2187901624', 40, '#/ielts/play/precision', 'Data Precision'],
  ['T1-07', 'T1', 'Task 1 Academic: Line Graphs and Bar Charts', LIB + '2157697094/posts/2187901667', 40, '#/ielts/task1/line', 'Line graph: write the overview'],
  ['T1-08', 'T1', 'Task 1 Academic: Pie Charts and Tables', LIB + '2157697094/posts/2187901692', 40, '#/ielts/task1/pie', 'Pie charts: write the overview'],
  ['T1-09', 'T1', 'Task 1 Academic: Multiple Graphs', LIB + '2157697094/posts/2187901703', 40, '#/ielts/task1/mixed', 'Two charts: write the overview'],
  ['T1-10', 'T1', 'Task 1 Academic: Grammar and Vocabulary Guide', LIB + '2157697094/posts/2187901757', 40, '#/ielts/vocab', 'C2 words: describing data'],
  ['T1-11', 'T1', 'Task 1 Academic: Process Questions', LIB + '2157697094/posts/2187901765', 40, '#/ielts/task1/process', 'Process: write the overview'],
  ['T1-12', 'T1', 'Task 1 Academic: Maps Questions', LIB + '2157697094/posts/2187901773', 40, '#/ielts/task1/map', 'Maps: write the overview'],
  ['T2-01', 'T2', 'Task 2: Welcome and Overview', LIB + '2157696996/posts/2187900428', 25, '#/ielts/task2', 'Task 2 overview page'],
  ['T2-02', 'T2', 'Task 2: Understand and Analyse ANY Task 2 Question', LIB + '2157696996/posts/2187900597', 40, '#/ielts/play/decoder', 'Question Decoder'],
  ['T2-03', 'T2', 'Task 2: How to Think Like an Examiner', LIB + '2157696996/posts/2187900609', 40, '#/ielts/task2', 'Task 2 band 9 criteria'],
  ['T2-04', 'T2', 'Task 2: Ideas and Reducing Language Errors', LIB + '2157696996/posts/2187900638', 40, '#/ielts/play/picktwo', 'Pick Two, then Error Hunter'],
  ['T2-05', 'T2', 'Task 2: Introductions', LIB + '2157696996/posts/2187900668', 40, '#/ielts/task2/opinion', 'Write a thesis, check with Claude'],
  ['T2-06', 'T2', 'Task 2: Main Body Paragraphs', LIB + '2157696996/posts/2187900689', 40, '#/ielts/play/paragraph', 'Paragraph Builder'],
  ['T2-07', 'T2', 'Task 2: Conclusions and Review', LIB + '2157696996/posts/2187900727', 40, '#/ielts/play/planner', '6-Minute Planner'],
  ['T2-08', 'T2', 'Task 2: Opinion Essays', LIB + '2157696996/posts/2187901322', 40, '#/ielts/task2/opinion', 'Opinion essays'],
  ['T2-09', 'T2', 'Task 2: Discussion Essays', LIB + '2157696996/posts/2187901339', 40, '#/ielts/task2/discussion', 'Discussion essays'],
  ['T2-10', 'T2', 'Task 2: Problems/Causes and Solutions', LIB + '2157696996/posts/2187901360', 40, '#/ielts/task2/problem', 'Problem and solution'],
  ['T2-11', 'T2', 'Task 2: Advantages and Disadvantages', LIB + '2157696996/posts/2187901369', 40, '#/ielts/task2/advdis', 'Advantages and disadvantages'],
  ['T2-12', 'T2', 'Task 2: Double Questions', LIB + '2157696996/posts/2187901375', 40, '#/ielts/task2/twopart', 'Two-part questions'],
  ['L-SUM', 'L', 'Listening: Summary Completion', LIB + '2157696733/posts/2187901573', 30],
  ['L-MC', 'L', 'Listening: Multiple Choice', LIB + '2157696733/posts/2187901597', 30],
  ['L-TAB', 'L', 'Listening: Table Completion', LIB + '2157696733/posts/2187901621', 30],
  ['L-SEN', 'L', 'Listening: Sentence Completion', LIB + '2157696733/posts/2187901693', 30],
  ['L-MAT', 'L', 'Listening: Matching', LIB + '2157696733/posts/2187901711', 30],
  ['L-MAP', 'L', 'Listening: Labelling Maps or Plans', LIB + '2157696733/posts/2187901774', 30],
  ['L-SHO', 'L', 'Listening: Short Answer', LIB + '2157696733/posts/2187901784', 30],
  ['L-FOR', 'L', 'Listening: Form Filling', LIB + '2157696733/posts/2187901816', 30],
  ['L-PRE', 'L', 'Listening: Prediction', LIB + '2157696738/posts/2187901849', 30],
  ['L-SYN', 'L', 'Listening: Synonyms and Paraphrasing', LIB + '2157696738/posts/2187902002', 30],
  ['L-WOR', 'L', 'Listening: Word Limit', LIB + '2157696738/posts/2187902028', 25],
  ['L-NUM', 'L', 'Listening: Numbers', LIB + '2157696738/posts/2187902047', 25],
  ['L-LET', 'L', 'Listening: Letters', LIB + '2157696738/posts/2187902075', 20],
  ['L-ADD', 'L', 'Listening: Addresses', LIB + '2157696738/posts/2187902087', 20],
  ['L-DAT', 'L', 'Listening: Dates', LIB + '2157696738/posts/2187902121', 20],
  ['L-CON', 'L', 'Listening: Connected Speech', LIB + '2157696738/posts/2187902185', 30],
  ['L-SIG', 'L', 'Listening: Signposting', LIB + '2157696738/posts/2187902194', 30],
  ['L-VOC', 'L', 'Listening: Vocabulary', LIB + '2157696738/posts/2187902211', 30],
  ['L-PRA', 'L', 'Listening: Practice', LIB + '2157696740/posts/2187902274', 30],
  ['R-SA', 'R', 'Reading: Short Answer', LIB + '2157696883/posts/2187903074', 30],
  ['R-MH', 'R', 'Reading: Matching Headings', LIB + '2157696883/posts/2187903078', 30],
  ['R-MC', 'R', 'Reading: Multiple Choice', LIB + '2157696883/posts/2187903088', 30],
  ['R-TF', 'R', 'Reading: True / False / Not Given', LIB + '2157696883/posts/2187903090', 30],
  ['R-LD', 'R', 'Reading: Labelling a Diagram', LIB + '2157696883/posts/2187903108', 30],
  ['R-MN', 'R', 'Reading: Matching Names', LIB + '2157696883/posts/2187903117', 30],
  ['R-MI', 'R', 'Reading: Matching Information', LIB + '2157696883/posts/2187903140', 30],
  ['R-TC', 'R', 'Reading: Table Completion', LIB + '2157696883/posts/2187903181', 30],
  ['R-YN', 'R', 'Reading: Yes / No / Not Given', LIB + '2157696883/posts/2187903190', 30],
  ['R-SC', 'R', 'Reading: Summary Completion', LIB + '2157696883/posts/2187903207', 30],
  ['R-MS', 'R', 'Reading: Matching Sentences', LIB + '2157696883/posts/2187903210', 30],
  ['R-SE', 'R', 'Reading: Sentence Completion', LIB + '2157696883/posts/2187903217', 30],
  ['S-01', 'S', 'Speaking: Overview', LIB + '2157697520/posts/2187903119', 25, '#/ielts/speaking', 'Speaking page'],
  ['S-02', 'S', 'Speaking: Think Like an Examiner', LIB + '2157697522/posts/2187903189', 35, '#/ielts/speaking', 'What a 9 sounds like'],
  ['S-03', 'S', 'Speaking: Everything You Need to Know About Part 1', LIB + '2157697523/posts/2187903226', 35, '#/ielts/play/frames', 'Frame Trainer: Part 1'],
  ['S-04', 'S', 'Speaking: My Unique Part 2 Strategy', LIB + '2157697523/posts/2187903248', 35, '#/ielts/play/frames', 'Frame Trainer: Part 2'],
  ['S-05', 'S', 'Speaking: Everything You Need to Know About Part 3', LIB + '2157697523/posts/2187903271', 35, '#/ielts/play/frames', 'Frame Trainer: Part 3'],
  ['S-06', 'S', 'Speaking: Vocabulary', LIB + '2157697565/posts/2187903310', 35, '#/ielts/vocab', 'C2 speaking phrases'],
  ['S-07', 'S', 'Speaking: Grammar', LIB + '2157697565/posts/2187903315', 35, '#/ielts/play/errors', 'Error Hunter'],
  ['S-08', 'S', 'Speaking: Pronunciation', LIB + '2157697565/posts/2187903321', 35, '#/ielts/play/frames', 'Frame Trainer with recording'],
  ['S-09', 'S', 'Speaking: Fluency and Coherence', LIB + '2157697565/posts/2187903328', 35, '#/ielts/play/frames', 'Frame Trainer, marked by Claude'],
  ['S-10', 'S', 'Speaking: Practice and Final Test Day', LIB + '2157697576/posts/2187903614', 35, '#/ielts/play/frames', 'Frame Trainer: full run'],
  ['V-01', 'V', 'Vocabulary Builder: Improvement Plan', EFP + '2157716152/posts/2187927536', 25, '#/ielts/vocab', 'C2 words'],
  ['V-02', 'V', 'Vocabulary Builder: Vocabulary Habit', EFP + '2157716152/posts/2187927548', 25, '#/ielts/vocab', 'C2 words: Test me'],
  ['V-03', 'V', 'Vocabulary Builder: Paraphrasing', EFP + '2157716153/posts/2187927566', 30, '#/ielts/play/upgrade', 'Upgrade It'],
  ['V-04', 'V', 'Vocabulary Builder: Using Higher-Level Vocabulary', EFP + '2157716153/posts/2187927567', 30, '#/ielts/play/upgrade', 'Upgrade It'],
  ['V-05', 'V', 'Vocabulary Builder: Accuracy', EFP + '2157716153/posts/2187927593', 30, '#/ielts/play/register', 'Register Sort'],
  ['V-06', 'V', 'Vocabulary Builder: Collocations', EFP + '2157716153/posts/2187927598', 30, '#/ielts/vocab', 'C2 words: topic collocations'],
  ['V-07', 'V', 'Vocabulary Builder: Reviewing Vocabulary', EFP + '2157716153/posts/2187927602', 25, '#/ielts/vocab', 'C2 words: Test me'],
  ['V-08', 'V', 'Vocabulary Builder: Synonyms', EFP + '2157716153/posts/2187927608', 25, '#/ielts/play/upgrade', 'Upgrade It'],
  ['V-09', 'V', 'Vocabulary Builder: Keeping It Simple', EFP + '2157716153/posts/2187927616', 25, '#/ielts/vocab', 'Overused phrases list'],
  ['V-10', 'V', 'Vocabulary Builder: Describing Feelings', EFP + '2157716154/posts/2187927630', 25, '#/ielts/vocab', 'C2 speaking phrases'],
  ['V-11', 'V', 'Vocabulary Builder: The Environment', EFP + '2157716154/posts/2187927647', 25, '#/ielts/vocab', 'Topic collocations'],
  ['V-12', 'V', 'Vocabulary Builder: Health', EFP + '2157716154/posts/2187927667', 25, '#/ielts/vocab', 'Topic collocations'],
  ['V-13', 'V', 'Vocabulary Builder: Business', EFP + '2157716154/posts/2187927632', 25, '#/ielts/vocab', 'Topic collocations'],
  ['G-01', 'G', 'Grammar: Marking Criteria, Common Errors and Proofreading', EFP + '2157716203/posts/2187927742', 30, '#/ielts/play/errors', 'Error Hunter'],
  ['G-02', 'G', 'Grammar: Simple vs. Complex Sentences', EFP + '2157716204/posts/2187927753', 30],
  ['G-03', 'G', 'Grammar: Practice, Complex Sentences 1', EFP + '2157716204/posts/2187927764', 20],
  ['G-04', 'G', 'Grammar: Practice, Complex Sentences 2', EFP + '2157716204/posts/2187927767', 20],
  ['G-05', 'G', 'Grammar: Relative Clauses', EFP + '2157716204/posts/2187927776', 30],
  ['G-06', 'G', 'Grammar: Practice, Relative Clauses', EFP + '2157716204/posts/2187927782', 20],
  ['G-07', 'G', 'Grammar: Conditionals', EFP + '2157716204/posts/2187927785', 30],
  ['G-08', 'G', 'Grammar: Practice, Conditionals', EFP + '2157716204/posts/2187927793', 20],
  ['G-09', 'G', 'Grammar: Punctuation', EFP + '2157716204/posts/2187927798', 30, '#/ielts/play/errors', 'Error Hunter'],
  ['G-10', 'G', 'Grammar: Practice, Punctuation', EFP + '2157716204/posts/2187927800', 20],
  ['G-11', 'G', 'Grammar: Subject-Verb Agreement', EFP + '2157716207/posts/2187927861', 30, '#/ielts/play/errors', 'Error Hunter'],
  ['G-12', 'G', 'Grammar: Practice, Subject-Verb Agreement', EFP + '2157716207/posts/2187927903', 20],
  ['G-13', 'G', 'Grammar: Tenses', EFP + '2157716207/posts/2187928037', 30],
  ['G-14', 'G', 'Grammar: Practice, Tenses', EFP + '2157716207/posts/2187928176', 20],
  ['G-15', 'G', 'Grammar: -ing or to + infinitive', EFP + '2157716207/posts/2187928214', 30],
  ['G-16', 'G', 'Grammar: Practice, -ing or to infinitive', EFP + '2157716207/posts/2187928220', 20],
  ['G-17', 'G', 'Grammar: Passive vs. Active', EFP + '2157716207/posts/2187928224', 30],
  ['G-18', 'G', 'Grammar: Prepositions', EFP + '2157716207/posts/2187928233', 30],
  ['G-19', 'G', 'Grammar: Practice, Prepositions', EFP + '2157716207/posts/2187928244', 20],
  ['G-20', 'G', 'Grammar: Nouns', EFP + '2157716209/posts/2187928667', 30],
  ['G-21', 'G', 'Grammar: Practice, Countable and Uncountable Nouns', EFP + '2157716209/posts/2187928720', 20],
  ['G-22', 'G', 'Grammar: Articles', EFP + '2157716209/posts/2187928722', 30, '#/ielts/play/errors', 'Error Hunter'],
  ['G-23', 'G', 'Grammar: Practice, Articles', EFP + '2157716209/posts/2187928724', 20],
  ['P-01', 'P', 'Pronunciation: Common Mistakes and Useful Resources', EFP + '2157716032/posts/2187927027', 30],
  ['P-02', 'P', 'Pronunciation: The Individual Sounds of English', EFP + '2157716032/posts/2187927029', 30],
  ['P-03', 'P', 'Pronunciation: Pronouncing Each Sound Correctly', EFP + '2157716032/posts/2187927038', 30],
  ['P-04', 'P', 'Pronunciation: Forming Words', EFP + '2157716032/posts/2187927041', 30],
  ['P-05', 'P', 'Pronunciation: Correcting Mispronounced Words', EFP + '2157716032/posts/2187927048', 30],
  ['P-06', 'P', 'Pronunciation: Sentences and Pronunciation Features', EFP + '2157716032/posts/2187927053', 30, '#/ielts/play/frames', 'Frame Trainer with recording'],
  ['P-07', 'P', 'Pronunciation: Noticing Pronunciation Features', EFP + '2157716032/posts/2187927096', 30],
  ['P-08', 'P', 'Pronunciation: Producing Features Accurately', EFP + '2157716032/posts/2187927107', 30],
  ['P-09', 'P', 'Pronunciation: Grammatical Intonation', EFP + '2157716032/posts/2187927125', 30],
  ['P-10', 'P', 'Pronunciation: Complex Intonation', EFP + '2157716032/posts/2187927129', 30],
  ['P-11', 'P', 'Pronunciation: Maintaining Improvements and Test Day', EFP + '2157716032/posts/2187927133', 30],
  ['P-12', 'P', 'Phonemic Chart: Symbols with Audio', EFP + '2157716033/posts/2187927318', 20],
  ['P-13', 'P', 'Phonemic Chart: Symbols with Audio and Mouth Positions', EFP + '2157716033/posts/2187927453', 20],
  ['P-14', 'P', 'Phonemic Chart: Mouth Positions with Audio', EFP + '2157716033/posts/2187927455', 20]
];
export const MODULES = Object.fromEntries(M.map(([id, s, t, u, mins, use, useL]) => [id, { id, s, t, u: VIP + u, mins, use, useL, kind: 'module' }]));

const FBURL = VIP + 'one-on-one-expert-writing-feedback/categories/2157700110/posts/2187865847';
export const EVENTS = {
  FB1: { s: 'FB', t: 'Expert feedback 1: Task 1 Academic', mins: 60, u: FBURL, task: 'T1', note: 'Write it timed (20 min), pre-check with Claude, then submit to VIP.' },
  FB2: { s: 'FB', t: 'Expert feedback 2: Task 2 opinion essay', mins: 60, u: FBURL, task: 'T2', note: 'At least 96 hours after the previous submission.' },
  FB3: { s: 'FB', t: 'Expert feedback 3: Task 2 discussion essay', mins: 60, u: FBURL, task: 'T2', note: 'At least 96 hours after the previous submission.' },
  FB4: { s: 'FB', t: 'Expert feedback 4: Task 1 Academic (second piece)', mins: 60, u: FBURL, task: 'T1', note: 'At least 96 hours after the previous submission.' },
  FB5: { s: 'FB', t: 'Expert feedback 5: Task 2 problem/solution or advantages', mins: 60, u: FBURL, task: 'T2', note: 'Last one: feedback arrives within 24 to 48 hours.' },
  BOOK: { s: 'ONE', t: 'Book both 1-1 lessons now (mock test and personalised lesson)', mins: 10, u: VIP + '2-x-1-on-1-lessons/categories/2157729878', note: 'Ask for the mock around Day 8 and the lesson around Day 15.' },
  MOCK: { s: 'ONE', t: '1-1 lesson 1: Mock Speaking Test', mins: 30, u: VIP + '2-x-1-on-1-lessons/categories/2157729878' },
  LESSON: { s: 'ONE', t: '1-1 lesson 2: Personalised lesson (your weakest area)', mins: 50, u: VIP + '2-x-1-on-1-lessons/categories/2157729877' },
  LTEST1: { s: 'TEST', t: 'Listening: Are you ready? Full test + analyse every mistake', mins: 105, u: VIP + LIB + '2157696740/posts/2187902458' },
  LTEST2: { s: 'TEST', t: 'Listening: second full test + analysis', mins: 105, u: VIP + LIB + '2157696740/posts/2187902458' },
  LTEST3: { s: 'TEST', t: 'Listening: third full test + analysis', mins: 105, u: VIP + LIB + '2157696740/posts/2187902458' },
  RTEST1: { s: 'TEST', t: 'Reading: Are you ready? Full test + analyse every mistake', mins: 105, u: VIP + LIB + '2157710113/posts/2187903611' },
  RTEST2: { s: 'TEST', t: 'Reading: second full test + analysis', mins: 105, u: VIP + LIB + '2157710113/posts/2187903611' },
  RTEST3: { s: 'TEST', t: 'Reading: third full test + analysis', mins: 105, u: VIP + LIB + '2157710113/posts/2187903611' },
  RREV: { s: 'R', t: 'Revisit the 2 or 3 Reading modules where your test showed most errors', mins: 100 },
  LREV: { s: 'L', t: 'Revisit the Listening modules where your test showed most errors', mins: 100 },
  FBREV: { s: 'FB', t: 'Review all five feedback videos: log recurring errors in your red list', mins: 60, use: '#/ielts/mark', useL: 'Marking desk: red list' },
  FBREV2: { s: 'FB', t: 'Light review of the five feedback videos: are the corrections in place?', mins: 60, use: '#/ielts/mark', useL: 'Marking desk: red list' },
  NOTES: { s: 'WEB', t: 'Light review of your personal notes: nothing new', mins: 60, use: '#/ielts/mark', useL: 'Your red list' },
  NOTES2: { s: 'WEB', t: 'Light notes review: confidence only', mins: 45, use: '#/ielts/mark', useL: 'Your red list' },
  CALM: { s: 'WEB', t: 'Calm review: red list and frames only. Sleep early.', mins: 45, use: '#/ielts/mark', useL: 'Your red list' },
  TEST: { s: 'TEST', t: 'TEST DAY: trust the system', mins: 0 }
};

/* The original IELTS Advantage plan, day by day. "rw:" = re-watch. */
export const ORIGINAL = [
  { w: 1, from: '2026-10-15', to: '2026-10-18', goal: 'Begin Writing Task 1 Academic: a strong foundation', end: 'All 12 Task 1 Academic modules done; ready for your first feedback submission.', days: [
    ['2026-10-15', 1, ['T1-01']], ['2026-10-16', 4, ['T1-02', 'T1-03', 'T1-04']], ['2026-10-17', 6, ['T1-05', 'T1-06', 'T1-07', 'T1-08', 'T1-09']], ['2026-10-18', 3, ['T1-10', 'T1-11', 'T1-12']]] },
  { w: 2, from: '2026-10-19', to: '2026-10-25', goal: 'First feedback, all Task 2 modules, vocabulary foundations', end: 'All 12 Task 2 modules done; two pieces submitted for feedback.', days: [
    ['2026-10-19', 2, ['FB1', 'T2-01']], ['2026-10-20', 3, ['T2-02', 'T2-03', 'T2-04']], ['2026-10-21', 2, ['T2-05', 'T2-06']], ['2026-10-22', 1, ['T2-07']], ['2026-10-23', 4, ['T2-08', 'T2-09', 'T2-10']], ['2026-10-24', 6, ['T2-11', 'T2-12', 'FB2', 'V-01', 'V-02']], ['2026-10-25', 3, ['V-03', 'V-04', 'V-05']]] },
  { w: 3, from: '2026-10-26', to: '2026-11-01', goal: 'All Listening modules: your second weak area', end: 'All Listening modules done; three feedback pieces submitted.', days: [
    ['2026-10-26', 2, ['L-SUM', 'L-MC']], ['2026-10-27', 3, ['L-TAB', 'L-SEN', 'L-MAT']], ['2026-10-28', 2, ['L-MAP', 'L-SHO']], ['2026-10-29', 1, ['L-FOR']], ['2026-10-30', 4, ['L-PRE', 'L-SYN', 'L-WOR', 'L-NUM']], ['2026-10-31', 6, ['L-LET', 'L-ADD', 'L-DAT', 'L-CON', 'L-SIG']], ['2026-11-01', 3, ['L-VOC', 'L-PRA', 'FB3']]] },
  { w: 4, from: '2026-11-02', to: '2026-11-08', goal: 'All Reading modules: close the half-band gap', end: 'All Reading modules done; four feedback pieces submitted.', days: [
    ['2026-11-02', 2, ['R-SA', 'R-MH']], ['2026-11-03', 3, ['R-MC', 'R-TF', 'R-LD']], ['2026-11-04', 2, ['R-MN', 'R-MI']], ['2026-11-05', 1, ['R-TC']], ['2026-11-06', 4, ['R-YN', 'R-SC', 'R-MS', 'R-SE']], ['2026-11-07', 6, ['FB4', 'V-06', 'V-07', 'V-08', 'V-09']], ['2026-11-08', 3, ['V-11', 'V-12', 'V-13']]] },
  { w: 5, from: '2026-11-09', to: '2026-11-15', goal: 'All Speaking modules: protect Band 8', end: 'All feedback submitted; all core skill modules done.', days: [
    ['2026-11-09', 2, ['S-01', 'S-02']], ['2026-11-10', 3, ['S-03', 'S-04', 'S-05']], ['2026-11-11', 2, ['S-06', 'S-07']], ['2026-11-12', 1, ['S-08']], ['2026-11-13', 4, ['S-09', 'S-10', 'FB5']], ['2026-11-14', 6, ['G-01', 'G-02', 'G-03', 'G-04', 'G-05']], ['2026-11-15', 3, ['G-06', 'G-07', 'G-08']]] },
  { w: 6, from: '2026-11-16', to: '2026-11-22', goal: 'Grammar Mastery and reviewing your feedback', end: 'Grammar course done; first mock speaking test done.', days: [
    ['2026-11-16', 2, ['G-09', 'G-10']], ['2026-11-17', 3, ['G-11', 'G-12', 'G-13']], ['2026-11-18', 2, ['G-14', 'G-15']], ['2026-11-19', 1, ['G-16']], ['2026-11-20', 4, ['G-17', 'G-18', 'G-19', 'G-20']], ['2026-11-21', 6, ['G-21', 'G-22', 'G-23', 'V-10', 'FBREV']], ['2026-11-22', 3, ['MOCK', 'P-01', 'P-02']]] },
  { w: 7, from: '2026-11-23', to: '2026-11-29', goal: 'Pronunciation Enhancement System and consolidation', end: 'Pronunciation done; first Reading and Listening self-assessments.', days: [
    ['2026-11-23', 2, ['P-03', 'P-04']], ['2026-11-24', 3, ['P-05', 'P-06', 'P-07']], ['2026-11-25', 2, ['P-08', 'P-09']], ['2026-11-26', 1, ['P-10']], ['2026-11-27', 4, ['P-11', 'P-12', 'P-13', 'P-14']], ['2026-11-28', 6, ['RTEST1', 'LTEST1']], ['2026-11-29', 3, ['rw:V-06', 'rw:V-08', 'rw:V-05']]] },
  { w: 8, from: '2026-11-30', to: '2026-12-06', goal: 'Consolidation: target your self-assessment weak spots', end: 'Two rounds of self-assessment; writing and speaking strategies refreshed.', days: [
    ['2026-11-30', 2, ['RREV']], ['2026-12-01', 3, ['LREV', 'rw:V-11']], ['2026-12-02', 2, ['rw:V-12', 'rw:V-13']], ['2026-12-03', 1, ['rw:V-10']], ['2026-12-04', 4, ['RTEST2', 'LTEST2']], ['2026-12-05', 6, ['rw:T1-05', 'rw:T1-06', 'rw:T2-03', 'rw:T2-06', 'rw:T2-07']], ['2026-12-06', 3, ['rw:S-02', 'rw:S-09', 'rw:S-10']]] },
  { w: 9, from: '2026-12-07', to: '2026-12-13', goal: 'Exam simulation and final sharpening', end: 'Second 1-1 lesson done; three self-assessment rounds.', days: [
    ['2026-12-07', 2, ['rw:T1-07', 'rw:T1-12']], ['2026-12-08', 3, ['rw:T2-08', 'rw:T2-09', 'rw:T2-11']], ['2026-12-09', 2, ['LESSON']], ['2026-12-10', 1, ['rw:L-PRE']], ['2026-12-11', 4, ['RTEST3', 'LTEST3']], ['2026-12-12', 6, ['rw:L-SYN', 'rw:L-CON', 'rw:L-SIG', 'rw:S-04', 'rw:S-05']], ['2026-12-13', 3, ['rw:G-17', 'rw:G-13', 'rw:G-22']]] },
  { w: 10, from: '2026-12-14', to: '2026-12-20', goal: 'Final consolidation and calm review', end: 'Preparation complete. Trust the system.', days: [
    ['2026-12-14', 2, ['rw:T2-02', 'rw:T2-04']], ['2026-12-15', 3, ['rw:T1-04', 'rw:T1-10', 'rw:S-06']], ['2026-12-16', 2, ['rw:L-WOR', 'rw:L-VOC']], ['2026-12-17', 1, ['rw:R-TF']], ['2026-12-18', 4, ['rw:R-MH', 'rw:R-YN', 'rw:S-10', 'FBREV2']], ['2026-12-19', 6, ['rw:L-PRA', 'rw:T2-12', 'rw:T2-10', 'rw:V-03', 'rw:V-04', 'rw:G-01']], ['2026-12-20', 3, ['rw:S-02', 'rw:T1-05', 'NOTES']]] },
  { w: 11, from: '2026-12-21', to: '2026-12-25', goal: 'Rest, mental preparation, very light reinforcement', end: 'Test day: go and get it.', days: [
    ['2026-12-21', 2, ['rw:S-01', 'rw:T2-05']], ['2026-12-22', 3, ['rw:L-PRE', 'rw:R-SC', 'rw:R-SE']], ['2026-12-23', 2, ['rw:S-09', 'NOTES2']], ['2026-12-24', 1, ['rw:S-10']], ['2026-12-25', 0, ['TEST']]] }
];

/* Imported from the VIP dashboard on 5 December 2026: modules marked Complete there. */
export const VIP_IMPORT = { date: '2026-12-05', done: ['R-SA', 'R-MH', 'R-MC', 'R-TF', 'R-LD', 'R-MN', 'R-MI', 'R-TC'],
  note: 'Your VIP dashboard when this plan was made: Reading 60% (8 question types plus 2 strategy lessons). Writing, Listening, Speaking, Grammar, Vocabulary and Pronunciation: 0%.' };

/* ===================== Catch-up plan (from 5 December) =====================
   The original plan assumed Weeks 1 to 7 were done. They were not, so the remaining
   days are re-planned: Writing first (your biggest gap), Listening second, Speaking
   maintained, Reading finished, and grammar and vocabulary only where they fix errors. */
export const FIXED = [
  ['2026-12-06', 'FB1'], ['2026-12-06', 'BOOK'], ['2026-12-10', 'FB2'], ['2026-12-12', 'LTEST1'], ['2026-12-13', 'MOCK'],
  ['2026-12-14', 'FB3'], ['2026-12-18', 'FB4'], ['2026-12-19', 'LTEST2'], ['2026-12-19', 'RTEST1'], ['2026-12-20', 'LESSON'],
  ['2026-12-22', 'FB5'], ['2026-12-23', 'FBREV'], ['2026-12-24', 'CALM'], ['2026-12-25', 'TEST']
];
export const QUEUES = {
  W: ['T1-04', 'T1-05', 'T1-06', 'T1-07', 'T1-08', 'T2-02', 'T2-03', 'T2-05', 'T2-06', 'T2-07', 'T2-08', 'T2-09', 'T1-09', 'T1-11', 'T1-12', 'T2-04', 'T2-11', 'T2-10', 'T2-12', 'T1-10', 'T1-03', 'T1-02', 'T2-01', 'T1-01'],
  L: ['L-PRE', 'L-SYN', 'L-CON', 'L-SIG', 'L-FOR', 'L-TAB', 'L-SEN', 'L-SUM', 'L-MC', 'L-MAT', 'L-MAP', 'L-SHO', 'L-WOR', 'L-NUM', 'L-VOC', 'L-LET', 'L-ADD', 'L-DAT', 'L-PRA'],
  S: ['S-02', 'S-04', 'S-05', 'S-09', 'S-03', 'S-06', 'S-07', 'S-08', 'S-10', 'S-01'],
  R: ['R-YN', 'R-SC', 'R-MS', 'R-SE'],
  X: ['G-01', 'G-22', 'G-23', 'G-11', 'G-12', 'V-03', 'G-09', 'G-10', 'V-06', 'V-05', 'V-04', 'G-02', 'G-13', 'G-17', 'P-06', 'V-08', 'V-11', 'V-12', 'V-13', 'G-05', 'G-07']
};
/* Day patterns (0 = Sunday). Friday and Saturday are your weekend. P = 25-minute practice here, TW = timed writing marked by Claude. */
export const PATTERNS = { 0: ['W', 'L', 'P'], 1: ['W', 'S', 'P'], 2: ['W', 'L', 'P'], 3: ['W', 'L', 'S'], 4: ['L'], 5: ['W', 'W', 'L', 'S', 'TW', 'X'], 6: ['W', 'W', 'L', 'S', 'TW', 'R', 'X'] };
export const DEFAULT_MINUTES = { 0: 150, 1: 150, 2: 150, 3: 150, 4: 60, 5: 240, 6: 240 };
export const STEPS = [['Watch', 'once, at 1.25x, no notes'], ['Quiz', 'the VIP assessment, straight away'], ['Recall', '3 minutes, from memory, here'], ['Use', 'the matching practice on this site']];
