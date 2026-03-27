import { getDb, closeDb } from './database.js'

function seed() {
  const db = getDb()

  // Clear existing data
  db.exec(`
    DELETE FROM student_lesson_entries;
    DELETE FROM lessons;
    DELETE FROM reports;
    DELETE FROM prompt_versions;
    DELETE FROM curriculum_outcomes;
    DELETE FROM students;
    DELETE FROM teachers;
    DELETE FROM school;
  `)

  console.log('Cleared existing data')

  // ============================================================
  // SCHOOL
  // ============================================================
  db.prepare(`INSERT INTO school (name, state, curriculum_framework) VALUES (?, ?, ?)`)
    .run('Riverside International School', 'QLD', 'Australian Curriculum v9')

  console.log('Seeded school')

  // ============================================================
  // TEACHERS
  // ============================================================
  const insertTeacher = db.prepare(`
    INSERT INTO teachers (name, email, role, year_levels, subjects) VALUES (?, ?, ?, ?, ?)
  `)

  const teachers = [
    {
      name: 'Ms Sarah Chen',
      email: 'sarah.chen@riverside.qld.edu.au',
      role: 'Classroom Teacher',
      year_levels: JSON.stringify([3]),
      subjects: JSON.stringify(['English', 'Mathematics']),
    },
    {
      name: 'Mr David Thompson',
      email: 'david.thompson@riverside.qld.edu.au',
      role: 'Specialist - Science & HASS',
      year_levels: JSON.stringify([3, 4]),
      subjects: JSON.stringify(['Science', 'HASS']),
    },
    {
      name: 'Ms Priya Patel',
      email: 'priya.patel@riverside.qld.edu.au',
      role: 'Learning Support',
      year_levels: JSON.stringify([1, 2, 3, 4, 5, 6]),
      subjects: JSON.stringify(['Learning Support']),
    },
    {
      name: 'Mr James Walker',
      email: 'james.walker@riverside.qld.edu.au',
      role: 'Specialist - Music & Arts',
      year_levels: JSON.stringify([1, 2, 3, 4, 5, 6]),
      subjects: JSON.stringify(['Music', 'Visual Arts']),
    },
    {
      name: 'Ms Rachel Adams',
      email: 'rachel.adams@riverside.qld.edu.au',
      role: 'Specialist - HPE',
      year_levels: JSON.stringify([1, 2, 3, 4, 5, 6]),
      subjects: JSON.stringify(['HPE']),
    },
  ]

  const teacherIds = {}
  for (const t of teachers) {
    const result = insertTeacher.run(t.name, t.email, t.role, t.year_levels, t.subjects)
    teacherIds[t.name] = result.lastInsertRowid
  }

  console.log('Seeded teachers:', Object.keys(teacherIds).length)

  // ============================================================
  // STUDENTS
  // ============================================================
  const insertStudent = db.prepare(`
    INSERT INTO students (first_name, last_name, year_level, class_group, diagnoses, accommodations, learning_preferences, engagement_patterns, effective_strategies, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const students = [
    {
      first_name: 'Cooper',
      last_name: 'Mitchell',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['ADHD']),
      accommodations: 'IEP in place. Visual timer on desk. Movement breaks every 15-20 minutes. Preferential seating away from windows. Chunked instructions (max 2 steps). Private redirection only — no public correction.',
      learning_preferences: JSON.stringify({
        visual: true,
        kinesthetic: true,
        needs_movement_breaks: true,
        best_time: 'morning',
        responds_to: ['visual timers', 'chunked instructions', 'leadership roles', 'hands-on activities'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'morning',
        struggles_with: ['extended writing', 'sitting still > 15 min', 'afternoon focus'],
        motivators: ['dinosaurs', 'building', 'leadership roles', 'cricket'],
        triggers: ['public correction', 'open-ended tasks without structure'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Visual timer for task focus (5-10 min blocks)', evidence_count: 12, source: 'Ms Chen, Mr Thompson, Ms Patel, Ms Adams' },
        { strategy: 'Leadership roles in group work (table captain, materials manager)', evidence_count: 7, source: 'Ms Chen, Mr Walker, Mr Thompson' },
        { strategy: 'Movement breaks every 15-20 minutes', evidence_count: 8, source: 'Ms Chen, Ms Adams, Mr Thompson, Ms Patel' },
        { strategy: 'Chunked instructions — max 2 steps at a time', evidence_count: 9, source: 'Ms Chen, Mr Thompson, Ms Patel' },
        { strategy: 'Interest-based entry points (dinosaurs, building)', evidence_count: 6, source: 'Mr Thompson, Ms Chen' },
        { strategy: 'Quiet private redirection — crouch, eye level, calm voice', evidence_count: 5, source: 'Ms Chen, Ms Patel' },
        { strategy: 'Giving a "job" as a physical reset when struggling', evidence_count: 3, source: 'Ms Chen' },
      ]),
      notes: 'Cooper is a bright, energetic kid who needs the right structures to shine. His dinosaur passion is a genuine asset — use it. Morning sessions are dramatically better than afternoons.',
    },
    {
      first_name: 'Sophie',
      last_name: 'Williams',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['ASD']),
      accommodations: 'IEP in place. Visual schedule required for every lesson. Noise-cancelling headphones permitted at all times. Advance warning before transitions (2-3 min). Seated near window for natural light. Access to sensory room. No cold-calling — give processing time before questions.',
      learning_preferences: JSON.stringify({
        visual: true,
        reading_writing: true,
        needs_predictability: true,
        responds_to: ['visual schedules', 'advance warnings', 'timers', 'structured tasks', 'drawing as entry point'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent throughout day when routine is maintained',
        struggles_with: ['unexpected changes', 'whole-class discussions', 'noisy environments', 'figurative language'],
        motivators: ['drawing', 'art', 'marine life', 'factual texts', 'octopuses'],
        triggers: ['surprise schedule changes', 'public correction', 'ambiguous instructions', 'loud noise'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Written schedule of lesson steps on board or desk', evidence_count: 9, source: 'Ms Chen, Mr Thompson, Ms Patel' },
        { strategy: 'Visual timer for time-bound tasks', evidence_count: 6, source: 'Ms Chen, Mr Thompson, Ms Patel' },
        { strategy: 'Advance warning 2-3 minutes before transitions', evidence_count: 7, source: 'Ms Chen, Mr Thompson, Mr Walker, Ms Adams' },
        { strategy: 'Drawing as entry point to writing tasks', evidence_count: 4, source: 'Ms Chen, Mr Walker' },
        { strategy: 'Pairing with Lily Fraser for group work', evidence_count: 5, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Noise-cancelling headphones for independent work', evidence_count: 4, source: 'Ms Chen, Ms Patel' },
        { strategy: 'Explicit invitation to participate rather than open-floor', evidence_count: 5, source: 'Ms Chen, Mr Thompson' },
      ]),
      notes: 'Sophie is a talented artist with exceptional attention to detail. Her octopus knowledge is remarkable. The visual timer discovery in Term 2 has been transformative for her writing output.',
    },
    {
      first_name: 'Riley',
      last_name: 'Nguyen',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['Anxiety']),
      accommodations: 'Anxiety management plan in place. Access to school counsellor. Allowed to use calming strategies (deep breathing card on desk). No cold-calling. Exemplars provided for all tasks. Reassurance and check-ins.',
      learning_preferences: JSON.stringify({
        visual: true,
        reading_writing: true,
        needs_structure: true,
        responds_to: ['clear instructions', 'exemplars', 'think-pair-share', 'private check-ins'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'morning — anxiety tends to build through the day',
        struggles_with: ['open-ended tasks', 'speaking in front of class', 'timed assessments', 'new situations'],
        motivators: ['animals', 'nature', 'helping others', 'one-on-one time with teacher'],
        triggers: ['being put on the spot', 'not understanding what to do', 'conflict between peers'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Clear, specific instructions with exemplars', evidence_count: 8, source: 'Ms Chen, Mr Thompson, Mr Walker' },
        { strategy: 'Think-pair-share before whole-class discussion', evidence_count: 7, source: 'Ms Chen, Mr Thompson, Ms Patel' },
        { strategy: 'Private check-ins — quiet "How are you going?"', evidence_count: 5, source: 'Ms Chen, Ms Patel' },
        { strategy: 'No cold-calling — advance notice or choice about sharing', evidence_count: 6, source: 'Ms Chen, Mr Thompson, Mr Walker, Ms Adams' },
        { strategy: 'Specific praise for effort and process', evidence_count: 5, source: 'Ms Chen, Mr Thompson, Ms Patel' },
      ]),
      notes: 'Riley is a thoughtful, caring student whose anxiety can mask his real capability. When he feels safe, his work is excellent. He\'s been making good progress this year with the consistent strategies.',
    },
    {
      first_name: 'Liam',
      last_name: "O'Brien",
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['Dyslexia']),
      accommodations: 'IEP in place. Visual word cards on desk. One-on-one reading conferences weekly with Ms Chen. Withdrawal sessions with Ms Patel twice weekly for phonics/spelling. Oral dictation option for written tasks. Word banks provided for all writing. No reading aloud in class unless voluntary.',
      learning_preferences: JSON.stringify({
        auditory: true,
        kinesthetic: true,
        responds_to: ['word cards', 'oral dictation', 'multi-sensory spelling', 'one-on-one reading', 'word banks'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent — engagement drops when faced with heavy reading/writing',
        struggles_with: ['independent reading', 'spelling tests', 'worksheets with lots of text', 'writing for extended periods'],
        motivators: ['cricket', 'AFL', 'sport', 'adventure stories', 'maths', 'being helpful'],
        triggers: ['reading aloud in front of others', 'red pen corrections', 'comparison with fast writers'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Visual word cards for key vocabulary', evidence_count: 7, source: 'Ms Chen, Ms Patel' },
        { strategy: 'One-on-one reading conferences', evidence_count: 6, source: 'Ms Chen' },
        { strategy: 'Oral dictation as first step for writing', evidence_count: 5, source: 'Ms Chen, Ms Patel' },
        { strategy: 'Word banks specific to each writing topic', evidence_count: 6, source: 'Ms Chen, Ms Patel, Mr Thompson' },
        { strategy: 'Sentence starters to reduce blank-page anxiety', evidence_count: 4, source: 'Ms Chen' },
        { strategy: 'Multi-sensory spelling (sand tray, magnetic letters)', evidence_count: 3, source: 'Ms Patel' },
      ]),
      notes: 'Liam\'s oral expression is outstanding — there\'s a significant gap between what he knows and what he can write. His confidence in maths and sport is a protective factor. The word card system is working well and his sight word recognition is improving steadily.',
    },
    {
      first_name: 'Mia',
      last_name: 'Chen',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['Gifted']),
      accommodations: 'Extension plan in place. Open-ended extension tasks after core work. Access to Year 4 reading material. Independent research project option. Peer mentoring role (monitored — should not always be the helper).',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        responds_to: ['extension tasks', 'choice and autonomy', 'real-world connections', 'independent research'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent — disengages when bored, not when tired',
        struggles_with: ['repetitive practice', 'waiting for others to finish', 'tasks too easy for her', 'being asked to be a helper instead of learning'],
        motivators: ['creative writing', 'reading', 'real-world problems', 'science experiments', 'being challenged'],
        triggers: ['boredom', 'repetitive tasks', 'being given the same work as everyone else when she\'s already mastered it'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Open-ended extension tasks after core work', evidence_count: 6, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Choice in how to demonstrate learning', evidence_count: 5, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Independent research projects on topics of interest', evidence_count: 4, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Access to above year-level reading material', evidence_count: 3, source: 'Ms Chen' },
      ]),
      notes: 'Mia is a voracious reader and talented writer. She needs intellectual challenge — when she\'s bored, she either zones out or corrects other students, which doesn\'t help her social relationships. The extension plan is working but needs regular refreshing.',
    },
    {
      first_name: 'Zara',
      last_name: 'Ahmed',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['ASD', 'ADHD']),
      accommodations: 'IEP in place. Visual schedule with built-in movement breaks (non-negotiable). Fidget ring permitted. Noise-cancelling headphones available. Seated at end of row. Yellow card system for sensory room access. Social stories for new events. Feelings thermometer on desk. Private redirection only.',
      learning_preferences: JSON.stringify({
        visual: true,
        kinesthetic: true,
        needs_predictability: true,
        needs_movement: true,
        responds_to: ['visual schedules with movement breaks', 'fidget tools', 'structured tasks', 'manipulatives', 'patterns and sequences'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'variable — depends on sensory environment more than time of day',
        struggles_with: ['unstructured time', 'ambiguous instructions', 'surprise changes', 'noisy environments', 'creative writing', 'large group activities'],
        motivators: ['maths patterns', 'science experiments', 'music (glockenspiel)', 'space', 'weather', 'how things work'],
        triggers: ['unexpected routine changes', 'sensory overload', 'social confusion', 'open-ended creative tasks'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Visual schedule with built-in movement breaks (starred items)', evidence_count: 10, source: 'Ms Chen, Mr Thompson, Ms Patel' },
        { strategy: 'Fidget ring for quiet sensory regulation', evidence_count: 5, source: 'Ms Chen, Ms Patel' },
        { strategy: 'Structured tasks over open-ended ones (procedural writing over creative)', evidence_count: 4, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Pairing with Jack Patterson for calm, patient partner work', evidence_count: 3, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Feelings thermometer instead of verbal emotional check-ins', evidence_count: 4, source: 'Ms Chen, Ms Patel' },
        { strategy: 'Geometric/structured art tasks over free-form art', evidence_count: 2, source: 'Mr Walker' },
      ]),
      notes: 'Zara\'s dual diagnosis requires a careful balance of routine (ASD) and movement (ADHD). The visual schedule with built-in movement breaks has been the breakthrough strategy. Her parents are incredibly supportive. Red zone incidents have halved since Term 1.',
    },
    {
      first_name: 'Jack',
      last_name: 'Patterson',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        kinesthetic: true,
        auditory: true,
        responds_to: ['group work', 'practical activities', 'sport-based metaphors'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent throughout the day',
        motivators: ['sport', 'helping others', 'teamwork', 'building things'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: 'Jack is a reliable, good-natured student. He\'s an excellent peer partner — patient, kind, and doesn\'t take things personally. He\'s been specifically paired with Zara and Cooper at various times and handles both relationships well. Academically solid across all areas.',
    },
    {
      first_name: 'Olivia',
      last_name: 'Torres',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        responds_to: ['quiet work time', 'written instructions', 'independent tasks'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['reading', 'writing', 'dance', 'helping teacher'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: 'Olivia is a quiet achiever who consistently produces quality work but rarely draws attention to herself. She\'s at risk of being "invisible" in a busy classroom. Teachers should make a conscious effort to check in with her and acknowledge her contributions. She has a lovely friendship with Lily.',
    },
    {
      first_name: 'Ethan',
      last_name: 'Kumar',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify(['Anxiety']),
      accommodations: 'Anxiety management plan. Selective mutism tendencies — never force verbal participation. Non-verbal response options always available (mini whiteboard, thumbs up/down, written notes). Gradual exposure approach for speaking in groups. Access to school counsellor fortnightly.',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        responds_to: ['written response options', 'non-verbal participation methods', 'one-on-one with teacher', 'small group (2-3)'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'morning — more withdrawn as the day progresses',
        struggles_with: ['speaking in groups', 'being called on', 'whole-class discussions', 'new social situations'],
        motivators: ['coding/technology', 'maths puzzles', 'reading (especially graphic novels)', 'one-on-one conversations'],
        triggers: ['being asked to speak publicly', 'new people', 'noisy group activities'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Non-verbal response options (whiteboard, pointing, thumbs)', evidence_count: 5, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Written answers instead of verbal participation', evidence_count: 4, source: 'Ms Chen, Mr Thompson' },
        { strategy: 'Gradual exposure — one-on-one, then pair, then small group', evidence_count: 2, source: 'Ms Patel' },
        { strategy: 'Communication through trusted peer (whispers to Lily or Jack)', evidence_count: 3, source: 'Ms Chen' },
      ]),
      notes: 'Ethan is very capable academically — his written work and maths are strong. The selective mutism tendencies mean he rarely speaks in class but this is not a reflection of his understanding. He\'s made small progress this year — he whispered an answer to Ms Chen one-on-one in Week 6 of Term 2, which was a significant moment. Patience and zero pressure are key.',
    },
    {
      first_name: 'Lily',
      last_name: 'Fraser',
      year_level: 3,
      class_group: '3C',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        auditory: true,
        kinesthetic: true,
        responds_to: ['collaborative work', 'discussion', 'creative projects', 'leadership opportunities'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['helping friends', 'creative projects', 'drama', 'stories', 'organising things'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: 'Lily is the social glue of 3C. She naturally includes everyone and is particularly intuitive with Sophie, Ethan, and Riley — she gives them space when needed and includes them gently when she senses they\'re ready. She\'s academically strong across the board and loves creative expression. A genuine asset to the class dynamic.',
    },
  ]

  const studentIds = {}
  for (const s of students) {
    const result = insertStudent.run(
      s.first_name, s.last_name, s.year_level, s.class_group,
      s.diagnoses, s.accommodations, s.learning_preferences,
      s.engagement_patterns, s.effective_strategies, s.notes
    )
    studentIds[s.first_name] = result.lastInsertRowid
  }

  console.log('Seeded students:', Object.keys(studentIds).length)

  // ============================================================
  // CURRICULUM OUTCOMES — Australian Curriculum v9 (QLD), Year 3
  // ============================================================
  const insertOutcome = db.prepare(`
    INSERT INTO curriculum_outcomes (kla, year_level, outcome_code, outcome_description, strand) VALUES (?, ?, ?, ?, ?)
  `)

  const outcomes = [
    // ENGLISH — Year 3
    { kla: 'English', year_level: 3, code: 'AC9E3LA01', desc: 'Understand that languages have different written and visual communication systems, different oral traditions and different ways of constructing meaning', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA02', desc: 'Understand that successful cooperation with others depends on shared use of social conventions', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA03', desc: 'Examine how evaluative language can be varied to be more or less forceful', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA04', desc: 'Understand how different types of texts vary in use of language choices, depending on their purpose and context', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA05', desc: 'Identify the effect on audiences of techniques such as shot size, vertical camera angle and layout in picture books, comics and film segments', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA06', desc: 'Understand that a clause is a unit of grammar usually containing a subject and a verb, and that these need to be in agreement', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA07', desc: 'Understand that verbs represent different processes (doing, thinking, saying, and relating) and that these processes are anchored in time through tense', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LA08', desc: 'Know that word contractions are a feature of informal language and that apostrophes of possession can be used to show ownership', strand: 'Language' },
    { kla: 'English', year_level: 3, code: 'AC9E3LE01', desc: 'Discuss texts in which characters, events and settings are portrayed in different ways, and speculate on the authors\' reasons', strand: 'Literature' },
    { kla: 'English', year_level: 3, code: 'AC9E3LE02', desc: 'Discuss the nature and effects of some language devices used to enhance meaning and shape the reader\'s reaction', strand: 'Literature' },
    { kla: 'English', year_level: 3, code: 'AC9E3LE03', desc: 'Create texts that adapt language features and patterns encountered in literary texts', strand: 'Literature' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY01', desc: 'Use comprehension strategies when listening and viewing to build literal and inferred meaning by drawing on growing knowledge of context, text structures and language features', strand: 'Literacy' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY02', desc: 'Use phonics knowledge and word recognition strategies to read and decode unfamiliar words in context', strand: 'Literacy' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY03', desc: 'Read an increasing range of different types of texts by combining contextual, semantic, grammatical and phonic knowledge', strand: 'Literacy' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY04', desc: 'Use an increasing range of skills, strategies and knowledge to fluently read, view and comprehend a range of texts', strand: 'Literacy' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY05', desc: 'Plan, draft and publish imaginative, informative and persuasive texts, demonstrating increasing control over text structures and language features', strand: 'Literacy' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY06', desc: 'Reread and edit text for meaning, appropriate structure, grammatical choices and punctuation', strand: 'Literacy' },
    { kla: 'English', year_level: 3, code: 'AC9E3LY07', desc: 'Write using joined letters that are clearly formed and consistent in size', strand: 'Literacy' },

    // MATHEMATICS — Year 3
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3N01', desc: 'Recognise, represent and order natural numbers to at least 10 000 using physical and virtual materials, numerals, number lines and charts', strand: 'Number' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3N02', desc: 'Identify, describe and apply the place value of digits in numbers to 10 000', strand: 'Number' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3N03', desc: 'Add and subtract two- and three-digit numbers using place value to partition, rearrange and regroup numbers', strand: 'Number' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3N04', desc: 'Multiply and divide one- and two-digit numbers, representing problems using number sentences, diagrams and arrays', strand: 'Number' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3N05', desc: 'Recognise and represent unit fractions including 1/2, 1/3, 1/4, 1/5 and 1/10, and their multiples to a complete whole', strand: 'Number' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3N06', desc: 'Represent money values in multiple ways and count the change required for simple transactions', strand: 'Number' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3A01', desc: 'Recall and demonstrate proficiency with multiplication facts for 2, 3, 5 and 10; extend and apply facts to develop related division facts', strand: 'Algebra' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3A02', desc: 'Follow and create algorithms involving a sequence of steps and decisions to investigate numbers', strand: 'Algebra' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3M01', desc: 'Measure, order and compare objects using familiar metric units of length, mass and capacity', strand: 'Measurement' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3M02', desc: 'Identify and use familiar metric units of time, including seconds, and use instruments to accurately measure time', strand: 'Measurement' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3SP01', desc: 'Make, compare and classify objects, identifying key features and explaining why they fit or do not fit a classification', strand: 'Space' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3SP02', desc: 'Interpret and create two-dimensional representations of familiar environments', strand: 'Space' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3ST01', desc: 'Acquire data for categorical and discrete numerical variables to address a question of interest or purpose using digital tools', strand: 'Statistics' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3ST02', desc: 'Create and compare different graphical representations of data sets including using software where appropriate', strand: 'Statistics' },
    { kla: 'Mathematics', year_level: 3, code: 'AC9M3P01', desc: 'Conduct guided chance experiments, identify and describe possible outcomes and recognise variation in results', strand: 'Probability' },

    // SCIENCE — Year 3
    { kla: 'Science', year_level: 3, code: 'AC9S3U01', desc: 'Investigate how heat energy is produced and can be transferred and transformed', strand: 'Science Understanding' },
    { kla: 'Science', year_level: 3, code: 'AC9S3U02', desc: 'Investigate the effect of contact and non-contact forces on the behaviour of objects', strand: 'Science Understanding' },
    { kla: 'Science', year_level: 3, code: 'AC9S3U03', desc: 'Examine how living things can be grouped on the basis of observable features and can be distinguished from non-living things', strand: 'Science Understanding' },
    { kla: 'Science', year_level: 3, code: 'AC9S3U04', desc: 'Investigate how changes to the physical environment or the community of living things affect the survival of living things', strand: 'Science Understanding' },
    { kla: 'Science', year_level: 3, code: 'AC9S3U05', desc: 'Recognise that Earth\'s rotation on its axis causes regular changes, including night and day', strand: 'Science Understanding' },
    { kla: 'Science', year_level: 3, code: 'AC9S3H01', desc: 'Explore how science knowledge and applications affect people\'s lives and how science is influenced by people and their needs', strand: 'Science as a Human Endeavour' },
    { kla: 'Science', year_level: 3, code: 'AC9S3I01', desc: 'Use questioning to explore and investigate a science concept or everyday phenomenon', strand: 'Science Inquiry Skills' },
    { kla: 'Science', year_level: 3, code: 'AC9S3I02', desc: 'With guidance, plan and conduct investigations to answer questions, including fair tests, and make appropriate predictions', strand: 'Science Inquiry Skills' },
    { kla: 'Science', year_level: 3, code: 'AC9S3I03', desc: 'Use formal and informal measurements to collect and record observations, using digital technologies as appropriate', strand: 'Science Inquiry Skills' },
    { kla: 'Science', year_level: 3, code: 'AC9S3I04', desc: 'Use provided tables and column graphs to organise data and identify patterns in data', strand: 'Science Inquiry Skills' },
    { kla: 'Science', year_level: 3, code: 'AC9S3I05', desc: 'Compare results with predictions, suggesting possible reasons for findings', strand: 'Science Inquiry Skills' },
    { kla: 'Science', year_level: 3, code: 'AC9S3I06', desc: 'Write and create texts to communicate ideas and findings for an investigation', strand: 'Science Inquiry Skills' },

    // HASS — Year 3
    { kla: 'HASS', year_level: 3, code: 'AC9HS3K01', desc: 'Explore and identify important events, people and places that shaped the local community', strand: 'Knowledge and Understanding' },
    { kla: 'HASS', year_level: 3, code: 'AC9HS3K02', desc: 'Investigate how the community has changed over time and the contributions of different groups', strand: 'Knowledge and Understanding' },
    { kla: 'HASS', year_level: 3, code: 'AC9HS3K03', desc: 'Describe the diverse characteristics of different places at the local scale', strand: 'Knowledge and Understanding' },
    { kla: 'HASS', year_level: 3, code: 'AC9HS3K04', desc: 'Examine why people participate within communities and how people can contribute to community cohesion', strand: 'Knowledge and Understanding' },
    { kla: 'HASS', year_level: 3, code: 'AC9HS3S01', desc: 'Develop questions to investigate people, events, places and issues', strand: 'Skills' },
    { kla: 'HASS', year_level: 3, code: 'AC9HS3S02', desc: 'Locate, collect, and sort information and data from given sources', strand: 'Skills' },

    // THE ARTS — Year 3 (Visual Arts and Music)
    { kla: 'The Arts', year_level: 3, code: 'AC9AVA3E01', desc: 'Explore ideas, experiences, observations and imagination to create visual artworks', strand: 'Visual Arts' },
    { kla: 'The Arts', year_level: 3, code: 'AC9AVA3D01', desc: 'Develop and refine visual arts works through exploration of techniques and processes', strand: 'Visual Arts' },
    { kla: 'The Arts', year_level: 3, code: 'AC9AVA3P01', desc: 'Present artworks and share them with peers, using relevant art terminology', strand: 'Visual Arts' },
    { kla: 'The Arts', year_level: 3, code: 'AC9AVA3R01', desc: 'Respond to artworks by identifying where and why artworks are created and presented', strand: 'Visual Arts' },
    { kla: 'The Arts', year_level: 3, code: 'AC9AMU3E01', desc: 'Explore and experiment with musical elements to create and organise sounds', strand: 'Music' },
    { kla: 'The Arts', year_level: 3, code: 'AC9AMU3D01', desc: 'Develop and practise musical ideas through singing, playing instruments and using body percussion', strand: 'Music' },
    { kla: 'The Arts', year_level: 3, code: 'AC9AMU3P01', desc: 'Rehearse and perform songs and instrumental pieces, moving and maintaining a steady beat', strand: 'Music' },

    // HPE — Year 3
    { kla: 'HPE', year_level: 3, code: 'AC9HP3P01', desc: 'Practise and refine fundamental movement skills in a variety of movement sequences and situations', strand: 'Movement and Physical Activity' },
    { kla: 'HPE', year_level: 3, code: 'AC9HP3P02', desc: 'Apply innovative and creative thinking in solving movement challenges', strand: 'Movement and Physical Activity' },
    { kla: 'HPE', year_level: 3, code: 'AC9HP3P03', desc: 'Propose and apply strategies to work cooperatively with a partner and in a small group', strand: 'Movement and Physical Activity' },
    { kla: 'HPE', year_level: 3, code: 'AC9HP3H01', desc: 'Identify and describe strategies to keep safe and healthy in given situations', strand: 'Personal, Social and Community Health' },
    { kla: 'HPE', year_level: 3, code: 'AC9HP3H02', desc: 'Describe how emotional responses vary and the personal and social skills that help them interact respectfully with others', strand: 'Personal, Social and Community Health' },

    // TECHNOLOGIES — Year 3
    { kla: 'Technologies', year_level: 3, code: 'AC9TDI3P01', desc: 'Define simple problems, and describe and follow a sequence of steps and decisions to solve them', strand: 'Digital Technologies' },
    { kla: 'Technologies', year_level: 3, code: 'AC9TDI3P02', desc: 'Create and communicate ideas and information safely, using agreed protocols', strand: 'Digital Technologies' },
    { kla: 'Technologies', year_level: 3, code: 'AC9TDE3P01', desc: 'Investigate, generate and communicate design ideas and processes for audiences using technical terms and graphical representation techniques', strand: 'Design and Technologies' },
  ]

  const insertOutcomes = db.transaction(() => {
    for (const o of outcomes) {
      insertOutcome.run(o.kla, o.year_level, o.code, o.desc, o.strand)
    }
  })
  insertOutcomes()

  console.log('Seeded curriculum outcomes:', outcomes.length)

  // ============================================================
  // SAMPLE TRANSCRIPTS & PRE-PROCESSED LESSONS
  // ============================================================

  const transcript1 = `[Lesson Recording — Ms Chen's Year 3 English / Writing — Tuesday 18 March 2025, Period 2]

Right everyone, come and sit on the mat please. Quickly and quietly. Cooper, feet on the floor mate, not on Liam's chair. Thank you. OK so today we're going to keep working on our narrative writing. Remember yesterday we planned our stories? Today you're going to write your first draft. And remember — first drafts are sloppy copies. They don't have to be perfect. They just have to get your ideas down. Alright?

Before we start, let me put the steps on the board so everyone knows what's happening. Step one: I'm going to read you a short story as a mentor text. Step two: we'll talk about what made that story interesting. Step three: you'll go back to your desks and write your first draft using your planning from yesterday. Step four: if you finish early, you can illustrate your favourite scene. Everyone see the steps? Good. Sophie, I've put a copy of the steps on your desk too, love.

OK so the mentor text today is called "The Night Garden" and it's about a little girl who discovers that her garden comes alive at night. Listen carefully because I want you to notice how the author makes us feel like we're really there. Here we go.

[Reads story — approximately 4 minutes]

Beautiful. Now, what did you notice? What made that story feel real? Mia?

Mia: She used lots of describing words. Like when she said the flowers were "whispering silver secrets" — that's a metaphor.

That's a great observation, Mia, and you're right, that IS a metaphor. She's comparing the sound of the flowers to whispering, even though flowers don't actually whisper. That makes us imagine the sound. Did anyone else notice something? Lily?

Lily: I liked how she told us what the girl could smell and hear, not just what she could see.

Yes! The senses! She didn't just describe what things looked like — she told us about the cool grass under bare feet, the smell of jasmine, the sound of crickets. That's called sensory language and it's really powerful in narrative writing. We're going to try using at least two senses in our own stories today. Not just sight — smell, sound, touch, taste. Who can give me an example? What might your character hear?

Jack: Like if they're at the beach, the waves crashing?

Exactly, Jack. Waves crashing. That puts us right there at the beach. Good.

Riley, what do you think? What sense might you use in your story?

Riley: Um... maybe... the smell? Like if my character is in a bakery, the smell of bread?

That's a lovely example, Riley. The warm smell of fresh bread — I can almost smell it now. Well done for having a go.

OK, now before you head back to your desks, remember the deal. You've got 25 minutes of writing time. Use your planning sheet from yesterday. Try to use at least two senses in your descriptions. Sloppy copies, remember — get the ideas down, we'll edit tomorrow.

Cooper, I've got a job for you, mate. Can you hand out the writing books from the shelf? Table captains, make sure everyone at your table has a pencil and their planning sheet.

[Students move to desks — some shuffling, chairs scraping]

Right, everyone should be settled now. Timer's going on the board — 25 minutes. You can see it counting down. Off you go.

[5 minutes of writing time — quiet murmuring, pencils scratching]

Cooper, that's a great start, mate. You've got your character in the dinosaur museum already — I love it. Keep going. Can you think about what your character can HEAR in the museum? The echo of footsteps maybe?

Cooper: Oh yeah! And like, the bones creaking? Like the dinosaur bones are alive?

That's such a cool idea. Write that down before you forget it. Brilliant.

[3 minutes later]

Liam, come sit with me for a sec, love. Let's look at your planning sheet together. OK so your story's about the cricket match, yeah? Great topic. Let's get your first sentence down. Tell me out loud — what happens first?

Liam: So it's the grand final and my character Jake is really nervous because...

Great, keep going!

Liam: Because he's never batted in a final before and everyone's watching.

That's a fantastic opening. Really strong. Let me write that starter for you: "It was the grand final and Jake had never felt more nervous." Now you keep going from there. Here are your word cards for sport words — pitch, boundary, wicket, stumps. And remember, it doesn't have to be spelled perfectly. Sloppy copy.

Liam: Thanks, Ms Chen.

[4 minutes later]

Mia, I can see you've already written a full page. That's wonderful. Have you used any sensory language?

Mia: I used three senses! Sound, sight, and touch. And I put in a simile — "the stars scattered like diamonds thrown across black velvet."

That is gorgeous, Mia. Beautiful writing. Now, I've got an extension challenge for you. Can you add a section where your character's emotions change? Start with one feeling and shift to another. Show the reader that change through actions, not just by telling us.

Mia: Like, she starts scared and then gets brave?

Exactly. Show us what scared looks like and then show us what brave looks like. Use her body — what do her hands do? Her breathing? That's advanced writing and I think you're ready for it.

[6 minutes later]

OK everyone, just a reminder — about 12 minutes left on the timer. You should be well into your story by now. If you're stuck, look at your planning sheet. If you're still stuck, put your hand up quietly and I'll come to you.

Cooper, I can see you've stopped writing. What's going on, mate?

Cooper: I'm stuck. I don't know what happens after the dinosaur wakes up.

OK, that's fine. Let's think about it. What would be the most exciting thing that could happen? Close your eyes for a second and picture it.

Cooper: He — the T-Rex — he breaks out of the museum and goes to the park?

I love it. Write it down. Don't worry about how you get there yet — just write what happens at the park. We can fill in the middle bit tomorrow. Get those exciting ideas down while they're in your head.

Cooper: OK.

Good lad. Timer says 10 more minutes. You can do this.

[5 minutes later]

Sophie, how are you going? I can see you've done a beautiful illustration at the top of your page. Can you tell me about your story?

Sophie: It's about an octopus who lives in a coral reef and the reef is dying because the water's getting warm.

That's a really interesting topic, Sophie. Very thoughtful. How much have you written so far?

Sophie: Three sentences.

OK, three sentences is good. Can we try for two more before the timer finishes? You've got about 5 minutes. What happens next in your story? What does the octopus do?

Sophie: She tries to find a new home.

Write that down. "The octopus searched for a new home." And then tell us what she sees while she's searching — use your senses, remember? What does the reef feel like, sound like?

[Timer beeps]

OK everyone, pens down. Well done. That was a great writing session. I could see some really creative stories happening. Tomorrow we're going to read our drafts with a partner and start editing. If you didn't finish today, that's completely fine — you'll have more time.

Cooper, can you collect the writing books for me? Stack them neatly on my desk. Thank you, table captain.

Right, pack up your pencils and planning sheets. Next we've got maths, so get your maths books out and I'll see you back on the mat in 2 minutes. Sophie, 2 minutes until maths on the mat, OK love?

Sophie: OK, Ms Chen.`

  const transcript2 = `[Lesson Recording — Mr Thompson's Year 3 Science — Wednesday 19 March 2025, Period 3]

Alright Year 3, settle down please. Find your seats. Today's science lesson is going to be really hands-on, so I need everyone listening carefully before we start touching anything. I mean it, Cooper — hands in your lap for now, mate. You'll get to touch everything in a minute, I promise.

OK so this term we've been learning about living things and how scientists group them. Last week we talked about vertebrates and invertebrates. Who remembers the difference? Show me thumbs up if you remember. Good, lots of thumbs. Jack, tell us.

Jack: Vertebrates have a backbone and invertebrates don't.

Spot on. And today we're going to look more closely at invertebrates, because actually most animals on Earth are invertebrates. Can anyone guess what percentage? Mia?

Mia: Is it like, 90 percent?

Close! It's actually about 97 percent. So almost every animal is an invertebrate. Pretty wild, hey? Today we're going to be real scientists. You're going to observe real invertebrates — I've got samples at each table — and you're going to classify them into groups based on what you observe. Not what you already know, but what you can actually see and feel and describe.

Here's how it's going to work. I've put the steps on the board:
Step one: I'll explain the classification groups. About 5 minutes.
Step two: You'll observe the invertebrate samples at your table. About 10 minutes.
Step three: You and your table partner will classify them and record your observations. About 10 minutes.
Step four: We'll come back together and compare our classifications. About 5 minutes.
Zara, I've put a printed copy of the steps on your desk, and I've highlighted the movement break between steps two and three — you can get up and stretch then, yeah?

Zara: Thank you.

Right, the groups. Invertebrates can be classified into several groups. For today, we're focusing on four: insects, arachnids, crustaceans, and molluscs. Insects have six legs, three body segments, and usually wings. Arachnids have eight legs — think spiders and scorpions. Crustaceans have a hard external shell and usually live in water — crabs, lobsters, prawns. And molluscs have soft bodies, sometimes with a shell — snails, slugs, octopuses.

Sophie just lit up. Sophie, do you want to tell us something about molluscs?

Sophie: Octopuses are the smartest invertebrates. They have three hearts and blue blood and they can change colour in milliseconds.

That is absolutely correct, and that's an impressive amount of detail, Sophie. Three hearts! The class didn't know that, did they? Thank you for sharing that.

OK, at your tables you'll find four specimen containers. Each one has a preserved invertebrate sample in resin — so you can touch them, turn them over, look closely. You've also got a magnifying glass and an observation sheet. I want you to look carefully, draw what you see, and classify each specimen. Work with your table partner.

Partners today — I've got them on the board: Cooper and Jack, Sophie and Lily, Mia and Riley, Zara and Liam, Olivia and Ethan.

Before you start — Cooper and Jack, I know you two get excited, so here's the deal. I need you to draw FIRST, then discuss. Don't just shout out what you think it is. Be scientists — observe carefully, draw what you see, THEN classify. Cooper, I'm making you the team's lead scientist. That means you're in charge of making sure both of you record your observations properly before you classify. Can you do that?

Cooper: Yeah! I'm the lead scientist.

That's the spirit. Right, off you go. Start observing. I'll come around.

[Students move to tables — increased noise, excitement about specimens]

Zara, before you sit down — there's your stretch break. Have a quick walk to the water fountain and back, then start with Liam when you're ready.

[5 minutes of observation time]

Cooper and Jack, great drawings lads. Cooper, I can see you've drawn all the legs on that spider specimen really carefully. How many legs did you count?

Cooper: Eight! So it's an arachnid, right?

Hold on — did you draw first, then classify? Let me see... yes, good drawing, good counting. Yes, you're right — eight legs makes it an arachnid. What other features can you see? Look with the magnifying glass.

Jack: It's got like these pincher things at the front?

Those are called pedipalps. Great observation, Jack. Write that down — "pedipalps at the front near the mouth."

[Moves to next table]

Sophie and Lily, how are you two going?

Lily: Sophie knows all of them already. She told me what they all are.

I bet she does! But Sophie, even though you know, can you show me the evidence? What features did you OBSERVE that told you this one is a crustacean?

Sophie: It has a hard exoskeleton, segmented body, two pairs of antennae, and jointed legs. It's a yabby.

That is textbook-perfect observation, Sophie. I love that you listed the specific features. Can you write all of those down on your observation sheet? That's exactly what scientists do — they record the evidence, not just the answer.

[Moves to next table]

Mia and Riley, what have you found?

Mia: We think this one's a mollusc because it has a spiral shell and a soft body inside, but we're not sure about this other one — it looks like an insect but we can only count four legs.

Interesting problem. Riley, what do you think?

Riley: Maybe... two of the legs are hidden? Or broken off? Because it looks like the body has three segments like an insect.

That's really good scientific thinking, Riley. You're using multiple features to classify, not just one. And you're right — two legs might be tucked under the body. Have a careful look with the magnifying glass. Great problem-solving, both of you.

[Moves to next table]

Liam and Zara, how's it going?

Liam: Zara counted all the legs on everything already. She's really good at this.

Zara: This one has exactly 42 legs. I counted three times. It's a millipede but it's not really in any of our four groups. Millipedes are myriapods.

You're absolutely right, Zara. That's a challenge specimen I put in on purpose to see if anyone would catch it. Millipedes are myriapods, which is a fifth group of invertebrates. Well spotted. Liam, can you draw the millipede while Zara writes down the features she observed?

Liam: Yeah, I'm good at drawing! Look at my spider — it's pretty sick.

That IS a good spider drawing, Liam. Nice work.

[5 more minutes of observation]

Right everyone, hands up if your team has classified at least three of the four specimens. Excellent. Let's come back together on the mat. Bring your observation sheets.

[Students move to mat]

OK, so who wants to share what they found? Let's go through specimen A first — the one with the shell. Zara, what did your team find?

Zara: Crustacean. It's a yabby. Hard exoskeleton, two antennae, jointed legs, segmented body.

Perfect. Did any team get something different? No? Great. What about specimen B — the one with eight legs?

Cooper: Arachnid! I counted eight legs and it has pedipalps. Jack found the pedipalps.

Well done team. Cooper, you did a great job as lead scientist — I could see you making sure Jack recorded his observations before jumping to conclusions. That's exactly what a lead scientist does.

Sophie, any last fact for us about invertebrates before we wrap up?

Sophie: Octopuses can unscrew jars from the inside.

And on that mind-blowing note... great work today, Year 3. You were real scientists — you observed, recorded, and classified using evidence. I'm really impressed with the quality of your drawings and descriptions. Tomorrow we'll look at how invertebrates are adapted to their environments.

Pack up your observation sheets in your science folders. Ms Chen's waiting for you for maths, so move along quickly please. Zara, here's your movement break before you go — take the long way around past the water fountain.

Zara: [checks off her schedule] Done.`

  // Insert pre-processed lessons
  const insertLesson = db.prepare(`
    INSERT INTO lessons (teacher_id, date, period_or_time, subject, year_level, class_group, raw_transcript, ai_summary, topics_covered, curriculum_outcomes_addressed, differentiation_notes, lesson_review, inclusivity_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // Lesson 1 — Ms Chen's English/Writing
  const lesson1Review = JSON.stringify({
    overall_assessment: "A well-structured writing lesson with strong differentiation for several students. Ms Chen demonstrates excellent awareness of individual needs and uses multiple strategies to support diverse learners.",
    inclusivity_score: 0.72,
    strengths: [
      "Visual schedule provided for Sophie — lesson steps on board and printed copy on her desk",
      "Advance transition warning given to Sophie at the end of the lesson",
      "Movement-based role for Cooper (handing out books, collecting books) channels his energy",
      "Leadership role (table captain) for Cooper increases his investment",
      "One-on-one writing support for Liam with oral dictation and word cards",
      "Extension challenge for Mia that pushes her beyond the standard task",
      "'Sloppy copy' framing reduces anxiety about perfect first drafts",
      "Sensory language lesson engages multiple learning modalities",
      "Think-pair-share approach used (though not explicitly for the whole class)"
    ],
    per_student: [
      { student_name: "Cooper", engagement_prediction: "medium", likely_experience: "Cooper likely found the 25-minute seated writing block challenging, though the dinosaur topic he chose shows strong personal engagement. The timer on the board helped him track time. He needed redirection once when he got stuck but responded well to Ms Chen's verbal scaffolding. The leadership roles (handing out and collecting books) provided bookend movement breaks.", evidence: "Stopped writing midway, needed scaffolding to continue. Responded positively to the dinosaur museum idea validation. Collected books at the end.", what_worked: "Interest-based topic choice (dinosaurs), timer on board, table captain role, physical jobs", potential_challenges: "25 minutes of seated writing is long for ADHD. Only one movement break during writing time.", suggestions: ["Consider splitting the 25-minute writing block into two 12-minute blocks with a brief movement break in between"] },
      { student_name: "Sophie", engagement_prediction: "medium", likely_experience: "Sophie had the security of a visual schedule and the advance warning before the transition to maths. Her topic choice (octopus, coral reef) reflects her deep interest. However, she only produced three sentences in the writing time, suggesting the open-ended nature of narrative writing may have been challenging. The creative/imaginative demands of narrative writing are harder for her than factual writing would be.", evidence: "Received printed schedule. Drew illustration before writing (her entry point). Three sentences produced. Responded to scaffolding about what happens next.", what_worked: "Visual schedule, drawing as entry point, direct individual check-in", potential_challenges: "Narrative writing requires imagination and emotional inference which can be harder for ASD. Open-ended 'write a story' task.", suggestions: ["Consider offering a structured narrative framework (first, then, next, finally) to scaffold the open-ended nature of creative writing"] },
      { student_name: "Riley", engagement_prediction: "high", likely_experience: "Riley participated verbally when called on (bakery smell example) and received positive reinforcement. The clear structure of the lesson (steps on board, mentor text, defined writing time with timer) suits his need for predictability. The 'sloppy copy' framing likely reduced his anxiety about getting it wrong.", evidence: "Contributed a sensory language example when asked. Received specific praise from Ms Chen.", what_worked: "Structured lesson with clear steps, exemplar/mentor text provided, specific praise, 'sloppy copy' reduces perfectionism anxiety", potential_challenges: "No explicit check-in during independent writing time", suggestions: ["Consider a quiet check-in with Riley during independent writing to see how he's managing"] },
      { student_name: "Liam", engagement_prediction: "high", likely_experience: "Liam received excellent differentiated support — one-on-one time with Ms Chen, oral dictation to get started, word cards for sport vocabulary, and reassurance about spelling. His topic choice (cricket) shows personal engagement. This is exactly the support he needs.", evidence: "Called to work with Ms Chen individually. Oral dictation of opening sentence. Given word cards. Chose cricket topic.", what_worked: "One-on-one support, oral dictation, word cards, topic choice reflecting interests", potential_challenges: "None observed — this was well-supported", suggestions: [] },
      { student_name: "Mia", engagement_prediction: "high", likely_experience: "Mia thrived. She completed a full page quickly, used advanced techniques (simile, three senses), and received an extension challenge from Ms Chen. The extension task (showing emotional change through actions) is well-pitched for her ability level.", evidence: "Full page written. Identified metaphor in mentor text. Used simile in own writing. Given extension task.", what_worked: "Extension challenge, recognition of advanced techniques, autonomy", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Zara", engagement_prediction: "low", likely_experience: "Zara was not individually addressed during this lesson. The visual schedule on the board would help, but there's no mention of her personal schedule being set up or movement breaks being offered during the 25-minute writing block. Creative narrative writing is a known challenge for her. Without her visual schedule with movement stars and without check-ins, she may have struggled silently.", evidence: "Not mentioned in the transcript at any point.", what_worked: "Lesson steps on board (general, not personalised)", potential_challenges: "25-minute creative writing block without movement break. No personal visual schedule mentioned. No check-in. Narrative writing is her weakest area.", suggestions: ["Ensure Zara's personal visual schedule is set up with a movement break during long writing sessions", "Consider offering her a structured writing option (procedural or informational) alongside the narrative option"] },
      { student_name: "Jack", engagement_prediction: "high", likely_experience: "Jack contributed to the class discussion (waves crashing example) and was engaged with the task. The lesson structure suits his needs.", evidence: "Contributed sensory language example.", what_worked: "Collaborative discussion, practical examples", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Olivia", engagement_prediction: "medium", likely_experience: "Olivia was not individually mentioned at any point in the transcript. As a quiet achiever, she likely worked steadily and produced good work, but she received no individual attention, feedback, or recognition during the entire lesson. This pattern may contribute to her feeling invisible.", evidence: "Not mentioned in the transcript.", what_worked: "The structured lesson likely suits her working style", potential_challenges: "No individual feedback or acknowledgment", suggestions: ["Make a conscious effort to check in with Olivia during writing time and acknowledge her work"] },
      { student_name: "Ethan", engagement_prediction: "medium", likely_experience: "Ethan was not individually addressed. The whole-class discussion format at the start may have been stressful — several students were called on by name. There's no mention of non-verbal response options being offered. Ethan likely worked quietly during independent writing time, which suits him, but received no check-in.", evidence: "Not mentioned in the transcript.", what_worked: "Independent writing time is comfortable for him", potential_challenges: "Whole-class discussion without non-verbal options. No individual check-in.", suggestions: ["Offer non-verbal response options during discussions (mini whiteboard, thumbs up/down)", "Check in with Ethan quietly during writing time"] },
      { student_name: "Lily", engagement_prediction: "high", likely_experience: "Lily contributed to the discussion (sensory language observation) and is likely engaged socially and academically. The collaborative elements of the lesson suit her.", evidence: "Contributed observation about senses in mentor text.", what_worked: "Discussion, creative writing, collaborative elements", potential_challenges: "None observed", suggestions: [] }
    ],
    suggestions: [
      { suggestion: "Split the 25-minute writing block into two shorter blocks with a 2-minute movement break in between", affected_students: ["Cooper", "Zara"], rationale: "Both students have ADHD-related needs for regular movement. A single 25-minute block of seated writing is the longest continuous task in the lesson.", priority: "high" },
      { suggestion: "Offer a structured writing alternative alongside the narrative option — such as an informational text or procedural writing", affected_students: ["Zara", "Sophie"], rationale: "Both students find creative/imaginative writing more challenging than factual or structured writing. Giving a choice respects their strengths while still addressing the writing outcomes.", priority: "medium" },
      { suggestion: "Include non-verbal response options during the whole-class discussion (mini whiteboards or thumbs up/down)", affected_students: ["Ethan", "Riley", "Sophie"], rationale: "These students find whole-class verbal participation difficult. Non-verbal options allow them to engage without anxiety.", priority: "medium" },
      { suggestion: "Check in individually with Olivia and Ethan during independent work time — even a brief acknowledgment matters", affected_students: ["Olivia", "Ethan"], rationale: "Both students were invisible in this lesson. Quiet students who work independently can be overlooked, but they still need teacher connection.", priority: "medium" }
    ],
    invisible_students: ["Zara", "Olivia", "Ethan"]
  })

  const lesson1Result = insertLesson.run(
    teacherIds['Ms Sarah Chen'],
    '2025-03-18',
    'Period 2 (9:30-10:15)',
    'English',
    3,
    '3C',
    transcript1,
    'Ms Chen delivered a narrative writing lesson focused on sensory language. Students listened to a mentor text ("The Night Garden"), discussed techniques used by the author (metaphor, sensory descriptions), then wrote first drafts of their own narratives. Differentiated support included one-on-one writing scaffolding for Liam with word cards and oral dictation, a visual schedule for Sophie, leadership roles for Cooper (table captain, collecting materials), and an extension challenge for Mia to show emotional change through character actions.',
    JSON.stringify(['narrative writing', 'sensory language', 'first drafts', 'mentor text analysis', 'metaphor', 'descriptive writing']),
    JSON.stringify(['AC9E3LE02', 'AC9E3LE03', 'AC9E3LY05', 'AC9E3LY06', 'AC9E3LA03']),
    'Significant differentiation observed: one-on-one writing support for Liam (word cards, oral dictation, sentence starters), visual schedule for Sophie, physical roles for Cooper (table captain, material distribution), extension task for Mia (emotional change through actions). The "sloppy copy" framing normalises imperfect first drafts, benefiting anxious and struggling writers.',
    lesson1Review,
    0.72
  )

  const lesson1Id = lesson1Result.lastInsertRowid

  // Insert student lesson entries for Lesson 1
  const insertEntry = db.prepare(`
    INSERT INTO student_lesson_entries (lesson_id, student_id, was_mentioned, activities, engagement_notes, strategies_used, curriculum_outcomes, predicted_experience, engagement_prediction, ai_extracted)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // Cooper — Lesson 1
  insertEntry.run(lesson1Id, studentIds['Cooper'], 1,
    'Wrote a narrative about a dinosaur museum where a T-Rex comes alive. Used sensory language (hearing bones creak). Handed out writing books at start and collected them at end. Was given table captain role.',
    'Started well with dinosaur museum topic, showed genuine excitement. Stopped writing after about 12 minutes and needed scaffolding from Ms Chen. Responded positively to verbal prompting and got back on track. Timer on board helped.',
    'Visual timer on board for 25-minute writing session. Leadership role (table captain). Physical tasks (distributing and collecting materials). Interest-based topic (dinosaurs). Verbal scaffolding when stuck.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LE03']),
    'Cooper was engaged when writing about his dinosaur interest but the 25-minute block was challenging. Movement breaks through physical jobs helped.',
    'medium', 1)

  // Sophie — Lesson 1
  insertEntry.run(lesson1Id, studentIds['Sophie'], 1,
    'Wrote a narrative about an octopus in a dying coral reef. Drew an illustration at the top of her page before writing. Produced three sentences during the writing session.',
    'Started with drawing (her preferred entry point), then moved to writing. Produced three sentences — below typical class output but understandable given narrative writing is challenging for her. Responded to Ms Chen\'s scaffolding about what happens next.',
    'Printed visual schedule on desk with lesson steps. Drawing as entry point to writing. Direct individual check-in. Advance transition warning (2 minutes to maths).',
    JSON.stringify(['AC9E3LY05', 'AC9E3LE03']),
    'Sophie had the security of her visual schedule and used drawing as her entry point. Three sentences is lower output but she was engaged with her topic (octopus/marine life).',
    'medium', 1)

  // Riley — Lesson 1
  insertEntry.run(lesson1Id, studentIds['Riley'], 1,
    'Participated in class discussion — provided a sensory language example (smell of bread in a bakery). Wrote narrative during independent time.',
    'Volunteered an answer during discussion (with gentle prompting from Ms Chen) and received specific positive feedback. Appeared settled during writing time.',
    'Think-pair-share discussion format. Specific praise for effort. Clear task structure with steps on board. Exemplar mentor text.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LE02']),
    'Riley likely found the structured lesson with clear expectations reassuring. The "sloppy copy" framing reduces his anxiety about getting it wrong.',
    'high', 1)

  // Liam — Lesson 1
  insertEntry.run(lesson1Id, studentIds['Liam'], 1,
    'Wrote a narrative about a cricket grand final. Received one-on-one support from Ms Chen including oral dictation of opening sentence. Used word cards for sport vocabulary.',
    'Engaged and positive during one-on-one time. Chose a topic he\'s passionate about (cricket). Said "Thanks, Ms Chen" after support — indicating comfort and gratitude. The oral dictation gave him a strong start.',
    'One-on-one writing conference with teacher. Oral dictation of first sentence. Word cards for sport vocabulary (pitch, boundary, wicket, stumps). Sentence starter provided. "Sloppy copy" framing to reduce spelling anxiety.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LE03']),
    'Excellent differentiated support. Liam was set up for success with oral dictation, word cards, and a topic he loves.',
    'high', 1)

  // Mia — Lesson 1
  insertEntry.run(lesson1Id, studentIds['Mia'], 1,
    'Identified the metaphor in the mentor text ("whispering silver secrets"). Wrote a full page with three senses and a simile ("stars scattered like diamonds thrown across black velvet"). Received extension challenge: showing emotional change through character actions rather than telling.',
    'Highly engaged throughout. Contributed sophisticated literary observation during discussion. Completed core task quickly. Responded enthusiastically to extension challenge.',
    'Extension challenge (emotional change through actions). Recognition of advanced techniques. Autonomy to extend beyond core task.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LE02', 'AC9E3LE03', 'AC9E3LA03']),
    'Mia thrived in this lesson. She needs challenge and got it through the extension task.',
    'high', 1)

  // Lesson 2 — Mr Thompson's Science
  const lesson2Review = JSON.stringify({
    overall_assessment: "An excellent hands-on science lesson with strong differentiation. Mr Thompson demonstrates awareness of multiple students' needs and creates genuine scientific investigation opportunities. The lesson format — practical, structured, with real specimens — suits most learners in this class well.",
    inclusivity_score: 0.82,
    strengths: [
      "Visual schedule on board AND printed copy for Zara with movement break highlighted",
      "Hands-on investigation engages kinesthetic learners",
      "Leadership role for Cooper (lead scientist) channels his energy productively",
      "Explicit structure for Cooper and Jack (draw first, then discuss)",
      "Sophie given a natural opportunity to share her expertise (molluscs/octopuses)",
      "Zara offered a movement break between observation phases",
      "Collaborative pair work rather than large groups",
      "Thoughtful partner pairings (Zara with calm Liam, Sophie with supportive Lily)",
      "Challenge specimen included to push higher-ability students",
      "Zara's schedule checking-off routine acknowledged and supported"
    ],
    per_student: [
      { student_name: "Cooper", engagement_prediction: "high", likely_experience: "Cooper thrived in this lesson. The hands-on specimens, the 'lead scientist' role, and the structured observation task gave him purpose and focus. The physical movement of examining specimens channels his energy. He counted legs carefully and learned 'pedipalps' — genuine scientific engagement.", evidence: "Counted eight spider legs, identified as arachnid. Jack found pedipalps. Drew all legs carefully. Described as doing a 'great job as lead scientist'.", what_worked: "Leadership role, hands-on activity, short focused observation bursts, partner work with Jack", potential_challenges: "Initial instruction period on mat (sitting still and listening)", suggestions: [] },
      { student_name: "Sophie", engagement_prediction: "high", likely_experience: "Sophie's deep knowledge of marine life gave her a moment to shine when sharing octopus facts. The structured observation task suits her detail-oriented approach. The pair work with Lily is ideal. She was able to classify specimens quickly using her existing knowledge, and Mr Thompson redirected her to record evidence rather than just answers — good scientific rigour.", evidence: "Shared three octopus facts (three hearts, blue blood, colour change). Gave textbook-perfect crustacean classification. Asked to record evidence.", what_worked: "Opportunity to share expertise, structured observation task, pair with trusted friend, evidence-based approach", potential_challenges: "None significant — this lesson format suits her well", suggestions: [] },
      { student_name: "Riley", engagement_prediction: "high", likely_experience: "Riley was engaged in the investigation with Mia. He offered a thoughtful hypothesis about the missing legs (maybe hidden or broken). Mr Thompson praised his scientific thinking specifically. The structured, hands-on nature reduces anxiety — there's a clear right and wrong way to classify.", evidence: "Suggested legs might be hidden, praised for 'really good scientific thinking'.", what_worked: "Structured task with clear criteria, partner work with Mia, specific praise for reasoning", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Liam", engagement_prediction: "high", likely_experience: "Liam enjoyed the drawing aspect (drew a spider he was proud of) and worked well with Zara on the practical task. The observation-and-draw format plays to his strengths — no heavy reading or writing required.", evidence: "Drew a 'pretty sick' spider. Complimented Zara's counting. Engaged with drawing the millipede.", what_worked: "Drawing as primary recording method, hands-on specimens, partner work", potential_challenges: "Writing observation descriptions may be harder — drawing was prioritised which is good", suggestions: [] },
      { student_name: "Mia", engagement_prediction: "high", likely_experience: "Mia was engaged with the scientific problem-solving (percentage of invertebrates, classifying ambiguous specimens). She identified the mollusc correctly and worked through the four-legged insect puzzle with Riley. The lesson provided enough intellectual challenge.", evidence: "Guessed 90% for invertebrate percentage. Identified mollusc. Flagged the problematic four-legged specimen.", what_worked: "Intellectual challenge, problem-solving, scientific reasoning", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Zara", engagement_prediction: "high", likely_experience: "Outstanding support for Zara in this lesson. She had a printed schedule with movement breaks highlighted, was given a movement break between phases, worked with calm partner Liam, and got to apply her methodical counting strength. She counted millipede legs THREE times and correctly identified it as a myriapod — the challenge specimen. She checked off her schedule at the end. This lesson was well-designed for her.", evidence: "Received printed schedule. Took movement break. Counted 42 legs three times. Identified myriapod. Checked off schedule.", what_worked: "Printed visual schedule, highlighted movement break, calm partner, structured task, opportunity to demonstrate methodical strength", potential_challenges: "Whole-class sharing at the end (but she was directly asked and answered confidently)", suggestions: [] },
      { student_name: "Jack", engagement_prediction: "high", likely_experience: "Jack was an engaged partner for Cooper. He found the pedipalps on the spider specimen and contributed to the classification. The collaborative, practical nature of the lesson suits him.", evidence: "Identified vertebrate/invertebrate difference. Found pedipalps.", what_worked: "Partner work, hands-on observation, collaborative discussion", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Olivia", engagement_prediction: "medium", likely_experience: "Olivia was paired with Ethan. Neither student is likely to drive loud, visible engagement, so this pair may have been very quiet. There's no mention of Mr Thompson checking in with their table. However, the structured observation task gives them a clear framework to work within.", evidence: "Not individually mentioned beyond the partner pairing.", what_worked: "Structured observation task, pair work", potential_challenges: "Paired with another quiet student — may have needed a check-in", suggestions: ["Check in with the Olivia-Ethan pair during observation time — two quiet students together may need encouragement"] },
      { student_name: "Ethan", engagement_prediction: "medium", likely_experience: "Ethan was paired with Olivia for observation. The practical, hands-on nature of the task doesn't require verbal participation, which suits him. However, there's no mention of a check-in with their pair, and two quiet students together may not have been well-supported.", evidence: "Not individually mentioned beyond the partner pairing.", what_worked: "Hands-on task requiring observation rather than speaking", potential_challenges: "Paired with another quiet student. No individual check-in.", suggestions: ["Consider pairing Ethan with a gentle, encouraging partner like Lily or Jack in future"] },
      { student_name: "Lily", engagement_prediction: "high", likely_experience: "Lily was paired with Sophie, which is their strongest partnership. She reported that 'Sophie knows all of them already' — showing she's happy to let Sophie lead when appropriate. The collaborative lesson format suits her.", evidence: "Reported on Sophie's knowledge to Mr Thompson.", what_worked: "Paired with best friend, collaborative task, active observation", potential_challenges: "None observed", suggestions: [] }
    ],
    suggestions: [
      { suggestion: "Check in with the Olivia-Ethan pair during practical work — two quiet students paired together may need more active support", affected_students: ["Olivia", "Ethan"], rationale: "Neither student is likely to ask for help or draw attention. A brief check-in ensures they're engaged and understanding.", priority: "medium" },
      { suggestion: "Consider offering Ethan a written observation role rather than relying on pair discussion", affected_students: ["Ethan"], rationale: "Ethan's selective mutism means pair discussion may not be comfortable. A clear written task gives him an active role without verbal pressure.", priority: "low" }
    ],
    invisible_students: ["Olivia", "Ethan"]
  })

  const lesson2Result = insertLesson.run(
    teacherIds['Mr David Thompson'],
    '2025-03-19',
    'Period 3 (11:00-11:45)',
    'Science',
    3,
    '3C',
    transcript2,
    'Mr Thompson led a hands-on invertebrate classification lesson. Students observed preserved invertebrate specimens in resin (insects, arachnids, crustaceans, molluscs) using magnifying glasses, drew detailed observations, and classified specimens based on observable features. A challenge specimen (millipede/myriapod) was included to extend higher-ability students. Strong differentiation through partner pairings, leadership roles, visual schedules, and movement breaks.',
    JSON.stringify(['invertebrate classification', 'observable features', 'scientific observation', 'drawing specimens', 'insects', 'arachnids', 'crustaceans', 'molluscs', 'myriapods']),
    JSON.stringify(['AC9S3U03', 'AC9S3I01', 'AC9S3I02', 'AC9S3I03', 'AC9S3I06']),
    'Excellent differentiation: printed visual schedule with highlighted movement break for Zara, lead scientist role for Cooper with explicit instructions to observe before classifying, Sophie given opportunity to share expertise, thoughtful partner pairings (Zara-Liam, Sophie-Lily, Cooper-Jack), challenge specimen for extension. Movement break built into lesson structure.',
    lesson2Review,
    0.82
  )

  const lesson2Id = lesson2Result.lastInsertRowid

  // Student entries for Lesson 2
  insertEntry.run(lesson2Id, studentIds['Cooper'], 1,
    'Lead scientist role for his pair. Drew spider specimen carefully, counted 8 legs, correctly classified as arachnid. Learned about pedipalps. Shared classification with class.',
    'Highly engaged with hands-on specimens. Took lead scientist role seriously — made sure Jack recorded observations before classifying. Drew legs carefully. Excited about the specimens.',
    'Leadership role (lead scientist). Explicit instruction to draw FIRST, then classify. Hands-on specimens. Paired with Jack (good partnership).',
    JSON.stringify(['AC9S3U03', 'AC9S3I01', 'AC9S3I03']),
    'Cooper thrived with the hands-on format and leadership responsibility.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Sophie'], 1,
    'Shared detailed octopus facts with the class (three hearts, blue blood, colour change). Gave textbook-perfect crustacean classification with specific features. Classified all specimens correctly.',
    'Visibly excited when molluscs mentioned. Confident when sharing knowledge. Demonstrated excellent scientific observation skills.',
    'Opportunity to share expertise. Paired with Lily (trusted friend). Structured observation task with clear framework. Evidence-based approach encouraged.',
    JSON.stringify(['AC9S3U03', 'AC9S3I01', 'AC9S3I03', 'AC9S3I06']),
    'Sophie shone in this lesson — her factual knowledge and detail-oriented approach were assets.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Riley'], 1,
    'Worked with Mia to classify specimens. Hypothesised that a specimen with only 4 visible legs might still be an insect with hidden legs, using body segments as additional evidence.',
    'Engaged in problem-solving. Offered a scientific hypothesis when faced with an ambiguous specimen. Received specific praise for scientific thinking.',
    'Paired with Mia (encouraging partner). Structured observation task. Specific praise for reasoning.',
    JSON.stringify(['AC9S3U03', 'AC9S3I01', 'AC9S3I05']),
    'Riley was confident in the structured scientific investigation format.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Liam'], 1,
    'Drew detailed spider specimen. Worked with Zara on observations. Drew the millipede specimen while Zara recorded features.',
    'Proud of his spider drawing ("pretty sick"). Engaged with the visual/drawing component. Complimented Zara\'s counting — good social interaction.',
    'Drawing as primary recording method. Hands-on specimens. Paired with Zara.',
    JSON.stringify(['AC9S3U03', 'AC9S3I03']),
    'The drawing-focused observation format suits Liam well — plays to his strengths without requiring heavy writing.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Mia'], 1,
    'Identified mollusc specimen. Flagged problematic specimen (4 visible legs on an insect). Guessed 90% for invertebrate percentage. Worked through classification problems with Riley.',
    'Intellectually engaged with the challenge aspects of the lesson.',
    'Intellectual challenge through problem-solving. Challenge specimen provided extension.',
    JSON.stringify(['AC9S3U03', 'AC9S3I01', 'AC9S3I05']),
    'Mia was challenged and engaged. The ambiguous specimens gave her something to think about.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Zara'], 1,
    'Counted millipede legs three times (42 legs). Correctly identified it as a myriapod — the challenge specimen. Classified crustacean with full feature list. Checked off her visual schedule at lesson end.',
    'Calm and focused throughout. Took movement break as planned. Her methodical counting was a standout strength. Confidently shared classification with the whole class.',
    'Printed visual schedule with highlighted movement break. Movement break between observation phases. Paired with calm partner (Liam). Structured task.',
    JSON.stringify(['AC9S3U03', 'AC9S3I01', 'AC9S3I03']),
    'Exceptional lesson for Zara. The structure, movement breaks, calm partner, and methodical observation task all aligned with her strengths.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Jack'], 1,
    'Defined vertebrate vs invertebrate difference for class. Found pedipalps on spider specimen. Worked with Cooper on classifications.',
    'Engaged and contributing. Good partner for Cooper.',
    'Paired with Cooper. Collaborative observation task.',
    JSON.stringify(['AC9S3U03', 'AC9S3I01']),
    'Jack was engaged and a reliable partner.',
    'high', 1)

  // Also insert a couple more pre-processed lessons to give profiles more depth
  // Lesson 3 — Ms Chen's Maths (brief, no transcript)
  const lesson3Result = insertLesson.run(
    teacherIds['Ms Sarah Chen'],
    '2025-03-12',
    'Period 4 (12:00-12:45)',
    'Mathematics',
    3,
    '3C',
    null, // no transcript for this one — it was processed earlier
    'Ms Chen taught a fractions lesson using hands-on manipulatives (fraction bars and circles). Students explored unit fractions (halves, thirds, quarters) by physically dividing shapes and comparing sizes. Cooper was table captain for distributing fraction kits. Liam excelled at the hands-on component. Sophie used her spatial awareness to quickly identify equivalent fractions. Mia worked on an extension activity comparing fractions with different denominators.',
    JSON.stringify(['fractions', 'unit fractions', 'halves', 'thirds', 'quarters', 'comparing fractions', 'manipulatives']),
    JSON.stringify(['AC9M3N05']),
    'Hands-on manipulatives suited all learners. Timer used for independent practice. Extension activity for Mia. Zara had visual schedule with movement break.',
    JSON.stringify({}),
    null
  )

  const lesson3Id = lesson3Result.lastInsertRowid

  insertEntry.run(lesson3Id, studentIds['Cooper'], 1,
    'Table captain — distributed fraction kits. Worked with fraction bars to identify halves and quarters. Used hands-on manipulatives throughout.',
    'Highly engaged with physical manipulatives. Timer helped him stay on task during independent practice.',
    'Table captain role. Hands-on manipulatives. Visual timer.',
    JSON.stringify(['AC9M3N05']),
    'Cooper is strong with hands-on maths — manipulatives are his preferred mode.',
    'high', 1)

  insertEntry.run(lesson3Id, studentIds['Sophie'], 1,
    'Quickly identified equivalent fractions using spatial reasoning. Drew precise fraction diagrams in her maths book.',
    'Focused and engaged. Her spatial awareness gave her an advantage with fraction concepts.',
    'Visual/spatial task. Structured activity.',
    JSON.stringify(['AC9M3N05']),
    'Sophie\'s spatial awareness is a genuine maths strength.',
    'high', 1)

  insertEntry.run(lesson3Id, studentIds['Liam'], 1,
    'Excelled at hands-on fraction work with manipulatives. Explained to his partner how to make thirds with the fraction circles.',
    'Confident and engaged — maths with manipulatives is where Liam shines.',
    'Hands-on manipulatives. Minimal writing required.',
    JSON.stringify(['AC9M3N05']),
    'Liam is strong at hands-on maths. This lesson removed the literacy barrier.',
    'high', 1)

  insertEntry.run(lesson3Id, studentIds['Mia'], 1,
    'Completed core task quickly. Worked on extension comparing fractions with different denominators (e.g. is 1/3 bigger than 1/4?).',
    'Engaged with extension task. Asked "Can fractions be bigger than one?" showing curiosity beyond year level.',
    'Extension activity for deeper thinking.',
    JSON.stringify(['AC9M3N05']),
    'Mia needed the extension — core task was too easy for her.',
    'high', 1)

  // Lesson 4 — Mr Walker's Music (brief)
  const lesson4Result = insertLesson.run(
    teacherIds['Mr James Walker'],
    '2025-03-14',
    'Period 5 (1:30-2:15)',
    'Music',
    3,
    '3C',
    null,
    'Mr Walker led a rhythm and percussion lesson. Students explored steady beat, rhythm patterns, and basic notation. Zara showed exceptional skill on the glockenspiel, accurately reproducing a 4-bar rhythm pattern. Cooper was instrument manager (set up and pack away). Sophie used noise-cancelling headphones during the louder group drumming section.',
    JSON.stringify(['rhythm', 'percussion', 'steady beat', 'notation', 'glockenspiel']),
    JSON.stringify(['AC9AMU3E01', 'AC9AMU3D01', 'AC9AMU3P01']),
    'Zara given glockenspiel (mathematical patterns suit her). Cooper as instrument manager. Sophie permitted headphones during loud sections.',
    JSON.stringify({}),
    null
  )

  const lesson4Id = lesson4Result.lastInsertRowid

  insertEntry.run(lesson4Id, studentIds['Cooper'], 1,
    'Instrument manager — set up and packed away all percussion instruments. Participated enthusiastically in group drumming.',
    'Very engaged during drumming. Took instrument manager role seriously — meticulous about setup and pack-away.',
    'Instrument manager role (physical responsibility). Group activity with movement.',
    JSON.stringify(['AC9AMU3D01', 'AC9AMU3P01']),
    'Cooper channels energy well through physical music activities.',
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Zara'], 1,
    'Played glockenspiel — accurately reproduced a 4-bar rhythm pattern. Showed exceptional understanding of musical patterns.',
    'Deeply focused during glockenspiel work. The mathematical nature of rhythm patterns suits her thinking style. Mr Walker noted this as a genuine strength.',
    'Glockenspiel (structured, mathematical instrument). Individual practice before group performance.',
    JSON.stringify(['AC9AMU3E01', 'AC9AMU3D01', 'AC9AMU3P01']),
    'Music via glockenspiel is a surprising strength for Zara — the patterns appeal to her.',
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Sophie'], 1,
    'Used noise-cancelling headphones during loud group drumming. Participated in quieter melodic activities.',
    'Headphones helped her manage the noise level. Engaged during quieter activities.',
    'Noise-cancelling headphones permitted. Quieter role during loud activities.',
    JSON.stringify(['AC9AMU3D01']),
    'Noise management was key — headphones are essential for Sophie in music.',
    'medium', 1)

  console.log('Seeded lessons and student entries')

  // ============================================================
  // PROMPT VERSIONS (in database)
  // ============================================================
  const insertPromptVersion = db.prepare(`
    INSERT INTO prompt_versions (prompt_type, version_number, prompt_content, eval_score, is_active, change_notes) VALUES (?, ?, ?, ?, ?, ?)
  `)

  insertPromptVersion.run('transcript_processing', 0,
    'Basic transcript processing prompt — v0. Generic analysis without student profiles or school context.',
    0.62, 0, 'Initial version. Basic analysis only.')

  insertPromptVersion.run('transcript_processing', 1,
    'Full transcript processing prompt — v1. Includes student profiles, school context, lesson review, and curriculum mapping.',
    0.78, 1, 'Added student profile injection, school context, lesson review with engagement predictions, and improved curriculum mapping.')

  insertPromptVersion.run('report_generation', 0,
    'Basic report generation prompt — v0. Generic report without student memory or detailed lesson data.',
    0.58, 0, 'Initial version. Generic reports only.')

  insertPromptVersion.run('report_generation', 1,
    'Full report generation prompt — v1. Includes student memory files, detailed lesson data, and curriculum gap analysis.',
    0.74, 1, 'Added student memory file integration, detailed lesson data injection, and curriculum gap analysis.')

  insertPromptVersion.run('lesson_review', 0,
    'Basic lesson review prompt — v0. Simple engagement assessment without student profiles.',
    0.55, 0, 'Initial version. Basic engagement assessment only.')

  insertPromptVersion.run('lesson_review', 1,
    'Full lesson review prompt — v1. Per-student engagement prediction with evidence, inclusivity scoring, and actionable suggestions.',
    0.76, 1, 'Added per-student profiles, evidence-based predictions, inclusivity scoring, invisible student detection, and supportive tone guidance.')

  console.log('Seeded prompt versions')

  console.log('\n✓ Seed complete!')
  console.log(`  School: 1`)
  console.log(`  Teachers: ${Object.keys(teacherIds).length}`)
  console.log(`  Students: ${Object.keys(studentIds).length}`)
  console.log(`  Curriculum outcomes: ${outcomes.length}`)
  console.log(`  Lessons: 4 (2 with full transcripts, 2 summary-only)`)
  console.log(`  Student lesson entries: multiple per lesson`)
  console.log(`  Prompt versions: 6 (v0 + v1 for 3 types)`)

  closeDb()
}

seed()
