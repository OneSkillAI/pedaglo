import { getDb, closeDb } from './database.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

function seedPhase4() {
  const db = getDb()

  // Look up existing teachers (specialists teach across all Year 3 classes)
  const existingTeachers = db.prepare('SELECT id, name FROM teachers').all()
  if (existingTeachers.length === 0) {
    console.error('Run seed.js first — no teachers found.')
    process.exit(1)
  }
  const findTeacher = (name) => existingTeachers.find(t => t.name.includes(name))

  const thompson = findTeacher('David Thompson')
  const patel = findTeacher('Priya Patel')
  const walker = findTeacher('James Walker')
  const adams = findTeacher('Rachel Adams')

  // ============================================================
  // NEW TEACHERS
  // ============================================================
  const insertTeacher = db.prepare(`
    INSERT INTO teachers (name, email, role, year_levels, subjects) VALUES (?, ?, ?, ?, ?)
  `)

  const emmaResult = insertTeacher.run(
    'Ms Emma Liu', 'emma.liu@riverside.qld.edu.au', 'Classroom Teacher',
    JSON.stringify([3]), JSON.stringify(['English', 'Mathematics'])
  )
  const emma = { id: emmaResult.lastInsertRowid, name: 'Ms Emma Liu' }

  const tomResult = insertTeacher.run(
    "Mr Tom O'Reilly", 'tom.oreilly@riverside.qld.edu.au', 'Classroom Teacher',
    JSON.stringify([3]), JSON.stringify(['English', 'Mathematics'])
  )
  const tom = { id: tomResult.lastInsertRowid, name: "Mr Tom O'Reilly" }

  console.log("Added 2 new teachers: Ms Emma Liu (3A), Mr Tom O'Reilly (3B)")

  // ============================================================
  // 3A STUDENTS (8)
  // ============================================================
  const insertStudent = db.prepare(`
    INSERT INTO students (first_name, last_name, year_level, class_group, diagnoses, accommodations, learning_preferences, engagement_patterns, effective_strategies, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const students3A = [
    {
      first_name: 'Noah',
      last_name: 'Harrison',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify(['ADHD']),
      accommodations: 'IEP in place. Predominantly inattentive type — not hyperactive. Focus card on desk for silent redirection. Written instructions alongside verbal. Tasks broken into "mini missions" (8-10 min blocks). Seated near teacher, away from windows. Uncluttered desk surface.',
      learning_preferences: JSON.stringify({
        visual: true,
        kinesthetic: true,
        responds_to: ['visual cues', 'mini missions', 'interest hooks (comics, Minecraft)', 'drawing as processing', 'colour-coded steps'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'morning — drifts more after lunch',
        struggles_with: ['extended writing without check-ins', 'long verbal instructions', 'open-ended tasks', 'timed activities'],
        motivators: ['comics', 'Minecraft', 'drawing', 'building', 'graphic novels'],
        triggers: ['public redirection', 'dense text without visuals', 'boredom', 'comparison with peers'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Focus card on desk for silent redirection', evidence_count: 8, source: 'Ms Liu, Mr Thompson' },
        { strategy: 'Mini missions — break work into 8-10 min blocks with check-ins', evidence_count: 10, source: 'Ms Liu, Mr Thompson, Ms Patel' },
        { strategy: 'Interest-based entry points (comics, Minecraft)', evidence_count: 7, source: 'Ms Liu, Mr Thompson' },
        { strategy: 'Colour-coded task steps on desk', evidence_count: 5, source: 'Ms Liu' },
        { strategy: 'Drawing as processing — he draws to think and IS listening', evidence_count: 6, source: 'Ms Liu, Mr Walker' },
      ]),
      notes: "Noah is the daydreamer, not the disruptor. His inattentive ADHD means he drifts quietly rather than acting out — easy to overlook. When engaged through his interests (comics, Minecraft, building), his focus is extraordinary. His comic-style work is creative and detailed. The mini-missions approach has been transformative this term.",
    },
    {
      first_name: 'Ava',
      last_name: 'Petrova',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify(['ASD']),
      accommodations: 'IEP in place. Visual schedule on desk. Literal, precise instructions required — avoid idioms and figurative language without explanation. Advance notice of changes (5 min minimum). Step-by-step numbered instructions. Paired work only (not groups of 3+). Texture sensitivities in art — alternative materials provided.',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        needs_predictability: true,
        responds_to: ['literal instructions', 'numbered steps', 'structured tasks', 'train-connected content', 'clear success criteria'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent when routine is maintained',
        struggles_with: ['figurative language', 'ambiguous instructions', 'group work (3+)', 'creative/imaginative writing', 'schedule changes'],
        motivators: ['trains (QLD Rail network)', 'factual texts', 'data and timetables', 'patterns', 'precise tasks'],
        triggers: ['idioms without explanation', 'last-minute changes', 'open-ended creative tasks', 'unexpected loud noises'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Visual schedule on desk with lesson steps', evidence_count: 7, source: 'Ms Liu, Mr Thompson, Ms Patel' },
        { strategy: 'Train-connected task options across subjects', evidence_count: 8, source: 'Ms Liu, Mr Thompson' },
        { strategy: 'Explicit labelling of figurative language in texts', evidence_count: 5, source: 'Ms Liu' },
        { strategy: 'Clear success criteria (tick-box checklist)', evidence_count: 6, source: 'Ms Liu, Mr Thompson' },
        { strategy: 'Paired with Phoebe Grant for group work', evidence_count: 4, source: 'Ms Liu' },
      ]),
      notes: "Ava is verbal, articulate, and academically capable. Her ASD manifests in social communication and a need for literal language. Her train obsession (QLD Rail network) is a genuine engagement gateway — Ms Liu threads it into most subjects. She wrote her first persuasive text this term about train infrastructure. Bilingual (Russian at home).",
    },
    {
      first_name: 'Marcus',
      last_name: 'Tran',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        auditory: true,
        kinesthetic: true,
        responds_to: ['group discussion', 'oral tasks', 'sport-based activities', 'hands-on projects'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['football', 'sport', 'teamwork', 'being active', 'class discussions'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Marcus is popular, sporty, and socially confident. His oral language is strong — he contributes thoughtfully to discussions. His writing is below year level (ideas are good but he resists putting them on paper). He responds well to oral composition first, then writing. Natural leader in group activities.",
    },
    {
      first_name: 'Isla',
      last_name: 'Campbell',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        responds_to: ['clear expectations', 'rubrics', 'quiet work time', 'high-quality exemplars'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent — highly self-motivated',
        motivators: ['reading', 'writing', 'achieving high standards', 'helping others', 'organisation'],
        triggers: ['not meeting her own expectations', 'messy work', 'feeling unprepared'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Isla is high-achieving and conscientious. She holds herself to extremely high standards, which is mostly a strength but carries a risk of perfectionism. Ms Liu monitors for signs of stress when Isla erases work repeatedly or becomes upset about small mistakes. She benefits from explicit messaging that 'good enough is good enough' for first drafts.",
    },
    {
      first_name: 'Kai',
      last_name: 'Malu',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        auditory: true,
        kinesthetic: true,
        responds_to: ['storytelling', 'oral tasks', 'cultural connections', 'hands-on activities', 'outdoor learning'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent — more engaged with culturally connected content',
        motivators: ['storytelling', 'family', 'ocean and sea life', 'cooking', 'music'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Kai is Torres Strait Islander and a wonderful oral storyteller — his family stories are rich and engaging. His written skills are building (below year level for conventions but strong for voice and ideas). Ms Liu has been using oral composition and dictation to bridge the gap. His cultural knowledge is an asset to the class. His family (grandmother especially) is very engaged with the school's cultural programmes.",
    },
    {
      first_name: 'Phoebe',
      last_name: 'Grant',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        auditory: true,
        reading_writing: true,
        responds_to: ['quiet encouragement', 'small group work', 'music integration', 'one-on-one time'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'mid-morning once settled',
        motivators: ['music (plays violin)', 'reading', 'small group work', 'helping Ava'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Phoebe is shy but not diagnosed with anything — she just takes time to warm up. Once comfortable, she's a steady, capable student. She's a talented violinist (practises daily). Her friendship with Ava Petrova is one of the most important social relationships in 3A — Phoebe is patient with Ava's directness and Ava values Phoebe's calm presence. They run a 'Lunch Library' together.",
    },
    {
      first_name: 'Hamish',
      last_name: 'Reid',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        kinesthetic: true,
        auditory: true,
        responds_to: ['humour', 'active learning', 'competition', 'group work'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['sport', 'humour', 'being active', 'challenges', 'helping mates'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Hamish is the class clown with a good heart. His humour is never mean — he makes everyone laugh and lightens the mood. He's at year level academically and sporty. He's Noah Harrison's closest friend and a good partner for Noah because he can gently redirect him ('Come on, Noah, we've got this'). Ms Liu channels his energy through active learning tasks.",
    },
    {
      first_name: 'Chloe',
      last_name: 'Jennings',
      year_level: 3,
      class_group: '3A',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        visual: true,
        reading_writing: true,
        responds_to: ['logical tasks', 'quiet work time', 'clear structure', 'science experiments'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['maths', 'science', 'puzzles', 'reading'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Chloe is new to Riverside this term (transferred from a school in Townsville). She's quiet and still finding her social place but is academically strong, particularly in maths and science. Ms Liu has been pairing her with Isla for activities to help her settle in. She's making steady social progress.",
    },
  ]

  const students3B = [
    {
      first_name: 'Aiden',
      last_name: 'McCarthy',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify(['ADHD', 'ODD']),
      accommodations: 'IEP in place. ADHD Combined Type + ODD tendencies. Connection before correction — relationship-first approach. Private conversations only (public correction triggers ODD response). Choices not commands (limited to 2 options). Movement breaks every 10 minutes. Access to wildlife garden as calm-down space. De-escalation plan with Ms Patel. 5:1 positive-to-corrective ratio.',
      learning_preferences: JSON.stringify({
        kinesthetic: true,
        auditory: true,
        responds_to: ['choices not commands', 'animal-connected content', 'hands-on tasks', 'leadership roles', 'relationship-first approach'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'variable — depends on morning at home',
        struggles_with: ['power struggles', 'sitting still > 10 min', 'tasks perceived as pointless', 'competitive activities', 'unstructured group work'],
        motivators: ['animals (Australian wildlife)', 'being a vet', 'wildlife garden', 'hands-on science', 'helping younger students'],
        triggers: ['public correction', 'ultimatums', 'removal of privileges', 'comparison with peers', 'tasks without purpose'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: "Connection before correction — relationship first", evidence_count: 12, source: "Mr O'Reilly, Ms Patel" },
        { strategy: 'Choices not commands — "Would you like to start with reading or writing?"', evidence_count: 9, source: "Mr O'Reilly, Ms Patel" },
        { strategy: 'Animal-connected content across all subjects', evidence_count: 8, source: "Mr O'Reilly, Mr Thompson" },
        { strategy: 'Wildlife garden access as calm-down and responsibility space', evidence_count: 7, source: "Mr O'Reilly, Ms Patel, Ms Adams" },
        { strategy: "Walk away and return — don't engage in power struggles", evidence_count: 6, source: "Mr O'Reilly, Ms Patel" },
        { strategy: 'Repair conversations after incidents', evidence_count: 5, source: "Mr O'Reilly, Ms Patel" },
      ]),
      notes: "Aiden is the most complex behaviour profile in Year 3, and also one of the most rewarding when things go right. Mr O'Reilly's calm, connection-first approach has been transformative — Aiden has made more progress this year than in the previous three combined. His behaviour is communication. When he's defiant, he's overwhelmed or feeling powerless. Animals are his passion and his calm.",
    },
    {
      first_name: 'Sienna',
      last_name: 'Kapoor',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify(['Anxiety']),
      accommodations: 'Anxiety management plan. Social anxiety — avoid forced group interactions. Always allow her to work with Ruby Lawson when possible. Think-pair-share before whole-class sharing. No cold-calling. Private check-ins. Gradual exposure to larger group settings.',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        responds_to: ['working with Ruby', 'private encouragement', 'written tasks', 'clear expectations', 'quiet work time'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent when working alone or with Ruby',
        struggles_with: ['presenting to class', 'new group formations', 'unstructured social time', 'being observed while working'],
        motivators: ['reading', 'writing stories', 'working with Ruby', 'art', 'quiet creative tasks'],
        triggers: ['being asked to speak in front of the class', 'group changes', 'new social situations'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Always paired with Ruby Lawson for group tasks', evidence_count: 7, source: "Mr O'Reilly, Ms Patel" },
        { strategy: 'Think-pair-share before any whole-class discussion', evidence_count: 5, source: "Mr O'Reilly, Mr Thompson" },
        { strategy: 'Private check-ins rather than public attention', evidence_count: 6, source: "Mr O'Reilly, Ms Patel" },
        { strategy: 'Written response options instead of verbal', evidence_count: 4, source: "Mr O'Reilly" },
      ]),
      notes: "Sienna is academically capable — her anxiety is social, not academic. When working alone or with Ruby, her work quality is excellent. Her creative writing is particularly strong (vivid imagery, emotional depth). The challenge is expanding her social comfort zone beyond Ruby without pushing too fast. Mr O'Reilly uses gradual exposure: Sienna → Ruby pair → add one more → eventually small group.",
    },
    {
      first_name: 'Ruby',
      last_name: 'Lawson',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        auditory: true,
        kinesthetic: true,
        responds_to: ['collaborative work', 'helping others', 'teaching activities', 'creative projects'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['helping friends', 'teaching younger students', 'creative projects', 'drama', 'being kind'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Ruby is Sienna's best friend and a natural includer. She instinctively understands what Sienna needs without being told. She's warm, empathetic, and wants to be a teacher when she grows up. Academically solid across the board. She's also quietly important for Aiden — she's one of the few classmates who can de-escalate him through gentle humour. Mr O'Reilly considers her one of the most emotionally intelligent students he's ever taught.",
    },
    {
      first_name: 'Oscar',
      last_name: 'Fitzgerald',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        visual: true,
        reading_writing: true,
        responds_to: ['inquiry-based learning', 'experiments', 'asking questions', 'research tasks'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent — more engaged with inquiry tasks',
        motivators: ['science', 'asking questions', 'finding things out', 'interesting facts', 'experiments'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Oscar is curious about everything. He asks a million questions and genuinely wants to understand how the world works. Mr Thompson calls him 'the best questioner in the school.' He's friends with Harry Donovan — they're the 'did you know?' duo. Academically above year level in science and reading. He can occasionally frustrate teachers with the volume of questions, but Mr O'Reilly channels this through a 'Wonder Wall' where Oscar posts questions to be explored later.",
    },
    {
      first_name: 'Matilda',
      last_name: 'Huynh',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        reading_writing: true,
        visual: true,
        responds_to: ['clear structure', 'detailed instructions', 'quiet work time', 'high expectations'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['achieving well', 'reading', 'maths', 'helping at home'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Matilda is diligent, bilingual (Vietnamese at home, English at school), and quietly confident. She's strong across everything — a genuine all-rounder. She never draws attention to herself but consistently produces high-quality work. Mr O'Reilly makes a conscious effort to acknowledge her because she could easily become 'invisible' in a class with louder personalities.",
    },
    {
      first_name: 'Harry',
      last_name: 'Donovan',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify(['DCD']),
      accommodations: 'IEP in place. Developmental Coordination Disorder (Dyspraxia). School laptop for all extended writing. Modified art materials (larger tools, pre-cut shapes). Verbal demonstration options for assessment. Enlarged worksheets with extra writing space. Hand/finger stretch breaks. No timed handwriting tasks. OT support coordinated with Ms Patel.',
      learning_preferences: JSON.stringify({
        auditory: true,
        reading_writing: true,
        responds_to: ['laptop for writing', 'verbal demonstration', 'history-connected content', 'discussion and debate', 'research tasks'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'morning — fine motor fatigue builds through the day',
        struggles_with: ['extended handwriting', 'precise cutting/pasting', 'timed motor tasks', 'small-scale drawing'],
        motivators: ['history (ancient civilisations, Australian colonial)', 'reading non-fiction', 'interesting facts', 'presenting to class', 'research'],
        triggers: ['being forced to handwrite when laptop is available', 'timed writing', 'messy presentation being penalised'],
      }),
      effective_strategies: JSON.stringify([
        { strategy: 'Laptop for all extended writing — typing speed now functional', evidence_count: 9, source: "Mr O'Reilly, Ms Patel" },
        { strategy: 'Verbal demonstration of learning as assessment option', evidence_count: 6, source: "Mr O'Reilly, Mr Thompson" },
        { strategy: 'History-connected content across subjects', evidence_count: 7, source: "Mr O'Reilly, Mr Thompson" },
        { strategy: 'Hand/finger stretch breaks between writing tasks', evidence_count: 4, source: 'Ms Patel' },
        { strategy: 'Presenter/discussion leader role in group work', evidence_count: 5, source: "Mr O'Reilly" },
      ]),
      notes: "Harry is bright, articulate, and deeply curious — especially about history. His DCD creates a huge gap between what he knows and what he can produce on paper. Typing has transformed his output (recent Eureka Stockade report was 487 words at Year 5 quality). His oral language, vocabulary, and reasoning are well above year level. The laptop is normalised in 3B so well that other students sometimes ask to type too.",
    },
    {
      first_name: 'Jasmine',
      last_name: 'Walsh',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        kinesthetic: true,
        auditory: true,
        responds_to: ['creative projects', 'drama', 'movement', 'collaborative work', 'art integration'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['drama', 'art', 'creative writing', 'performing', 'designing things'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Jasmine is creative, artistic, and loves drama. She can be chatty (Mr O'Reilly seats her strategically) but her energy is positive. She shines in any task with a creative or performative element. Her writing is best when she can act out scenes first. She's developing a lovely friendship with Matilda, which balances her energy with Matilda's calm focus.",
    },
    {
      first_name: 'Will',
      last_name: 'Nguyen',
      year_level: 3,
      class_group: '3B',
      diagnoses: JSON.stringify([]),
      accommodations: '',
      learning_preferences: JSON.stringify({
        kinesthetic: true,
        visual: true,
        responds_to: ['sport', 'hands-on tasks', 'visual instructions', 'one-on-one reading support'],
      }),
      engagement_patterns: JSON.stringify({
        best_time: 'consistent',
        motivators: ['sport (swimming, rugby league)', 'being active', 'maths', 'helping with physical tasks'],
      }),
      effective_strategies: JSON.stringify([]),
      notes: "Will is sporty, quiet, and a hard worker. His reading is below year level but improving — Mr O'Reilly does brief one-on-one reading with him twice a week and he's made good progress. No diagnosis — just needs more time and practice. His maths is solid. He's a reliable, steady student who doesn't cause any concerns but needs regular check-ins to ensure he's not struggling silently.",
    },
  ]

  const studentIds = {}
  for (const s of [...students3A, ...students3B]) {
    const result = insertStudent.run(
      s.first_name, s.last_name, s.year_level, s.class_group,
      s.diagnoses, s.accommodations, s.learning_preferences,
      s.engagement_patterns, s.effective_strategies, s.notes
    )
    studentIds[s.first_name] = result.lastInsertRowid
  }

  console.log('Seeded 16 students (8 × 3A, 8 × 3B)')

  // ============================================================
  // LESSONS
  // ============================================================
  const insertLesson = db.prepare(`
    INSERT INTO lessons (teacher_id, date, period_or_time, subject, year_level, class_group, raw_transcript, ai_summary, topics_covered, curriculum_outcomes_addressed, differentiation_notes, lesson_review, inclusivity_score)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const insertEntry = db.prepare(`
    INSERT INTO student_lesson_entries (lesson_id, student_id, was_mentioned, activities, engagement_notes, strategies_used, curriculum_outcomes, predicted_experience, engagement_prediction, ai_extracted)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // ────────────────────────────────────────────────────────────
  // LESSON 1: 3A — Ms Liu — English (Persuasive Writing)
  // ────────────────────────────────────────────────────────────
  const transcript3A = `[Lesson Recording — Ms Liu's Year 3A English / Persuasive Writing — Monday 10 March 2025, Period 2]

OK 3A, on the mat please. Quickly and quietly. Hamish, save the joke for lunch, yeah? Alright. So today we're starting something new in English. We're going to learn about persuasive writing. Does anyone know what persuasive writing is? Isla?

Isla: It's when you try to convince someone to agree with you.

Exactly right. Persuasive writing is when you try to change someone's mind or convince them that your opinion is the right one. And we do this every day, don't we? When you ask your parents for ice cream after dinner and you give them reasons why — that's persuasion.

Hamish: Can I write about why we should have no homework?

Ha! You can, actually. That's a great persuasive topic. But let's learn the structure first, then you can choose your topic.

Right, let me put the lesson steps on the board so everyone knows what's happening today. Step one: we learn about the structure of a persuasive text. Step two: we look at a model together. Step three: you brainstorm your own topic and reasons. Step four: you start writing your introduction and first argument. Ava, I've put a printed copy on your desk too.

Ava: Thank you, Ms Liu.

OK so persuasive texts have a structure. I'm going to draw it on the board. First, you have your introduction where you state your opinion clearly. Then you have your arguments — usually two or three reasons why you're right. Each reason gets its own paragraph. And finally you have your conclusion where you restate your opinion strongly. Let me write that up.

[Writes structure on board]

Now I'm going to show you a model. This one is called "Why Every Classroom Should Have a Pet." Listen carefully and see if you can spot the structure. Where's the introduction? Where are the arguments?

[Reads model text — approximately 3 minutes]

What did you notice? Marcus?

Marcus: She gave three reasons. Like, pets help you learn responsibility, and they make you feel calm, and kids learn about animals.

Brilliant. Three clear arguments. And did you notice how she started each argument paragraph? She used a strong linking word. Firstly... Secondly... Finally. Those words tell the reader "here comes my next reason." Everyone say it with me — firstly, secondly, finally.

Class: Firstly, secondly, finally.

Good. Now what about the introduction? Kai, what did the author say at the very start?

Kai: Um, she said like... every classroom should have a pet and then said why.

Yes! She stated her opinion right at the start. "Every classroom deserves a class pet." Clear. Direct. We know exactly what she thinks. That's what your introduction needs to do.

OK, now here's the fun part. You're going to choose YOUR topic. It needs to be something you have a strong opinion about. Something you can give reasons for. Let me give you some ideas to get started...

[Writes topic suggestions on board: "School should have longer lunch breaks / Students should choose their own seats / Year 3 should go on more excursions / We should have a school garden"]

Ava, I know you've been thinking about trains. Would you like to write about whether our area should have better train connections?

Ava: Yes. I want to write about why Beerwah needs a direct train to Brisbane without changing at Nambour.

That's a fantastic, specific topic. You clearly feel strongly about it. Perfect for persuasion.

Noah, what are you thinking, mate?

Noah: Can I write about why Minecraft should be a school subject?

Love it. You'll need to give real reasons though, not just "because it's fun." Think about what skills you actually learn from Minecraft.

Noah: Building is like maths. And you have to plan things. And there's teamwork in multiplayer.

See? You've already got three arguments. Write those down before you forget them. Here — [places brainstorm sheet on his desk] — fill in this planner. Green box first, then blue, then purple. One reason per box.

[Students move to desks]

Right, everyone should have their brainstorm planner now. You've got about 10 minutes to choose your topic and list your three reasons. Then we'll start writing.

[8 minutes of brainstorming — quiet working]

Phoebe, how are you going? Have you chosen a topic?

Phoebe: [quietly] I want to write about why music should have more time in the school timetable.

That's a lovely topic, Phoebe. You'd know all about that, wouldn't you, with your violin. What's your first reason?

Phoebe: Music helps your brain develop?

Yes! There's actually research on that. Write it down. And what about your second reason?

Phoebe: It makes people happy?

Good. And maybe a third one about teamwork — playing in an ensemble teaches you to listen to others. Have a think.

[5 minutes later]

OK everyone, brainstorm time is up. Now we're going to start writing. I want you to write your introduction and your FIRST argument paragraph. That's it — just those two parts today. Remember, introduction states your opinion clearly. First argument starts with "Firstly" and gives a reason with an explanation.

Noah, you've got about 10 minutes of writing time. Mini mission one: write your introduction. Come show me when that's done and I'll give you mission two.

[Students write — 12 minutes of independent work]

Marcus, I can see you've got a great introduction about longer lunch breaks. Can you read it to me?

Marcus: "I strongly believe that Year 3 should have longer lunch breaks because we need more time to run around, eat properly, and play with our friends."

That's a strong opening. You've even previewed your three reasons in the introduction — that's a sophisticated technique. Now write your first argument about running around. Why do students need more physical activity?

[3 minutes later]

Isla, you've written a full page already? Let me see... Wow, this is very detailed. "Furthermore, research conducted by universities proves that..." — Isla, this is excellent work. You've even included a research reference. Can I challenge you to also think about the other side? What might someone who disagrees say, and how would you respond to that?

Isla: Like a counter-argument?

Exactly. That's an advanced persuasive technique. If you can address what the other side thinks and explain why they're wrong, your argument becomes much stronger.

[Timer beeps for Noah's mini mission 1]

Noah, let me see your introduction. "Minecraft should be a school subject because it teaches you maths, planning, and teamwork." Short, clear, states your opinion. Well done. Mission two: write your firstly paragraph about maths in Minecraft. You've got 8 minutes. Go.

Chloe, I see you're writing about why students should be allowed to bring water bottles to every class. Practical and well-argued. Your point about concentration is really strong — nice work.

[5 minutes later]

Alright 3A, pens down. Great work today. I saw some really strong persuasive writing starting to take shape. Tomorrow we'll write arguments two and three, and then your conclusion. If you didn't finish today, that's completely OK — we'll keep going.

Can anyone tell me the three parts of a persuasive text? Hamish?

Hamish: Introduction, arguments, and conclusion!

Perfect. Pack up your writing books and planners. Maths is next so get your maths books out. Ava, maths in 3 minutes, OK?

Ava: I need to finish writing my sentence.

You've got one more minute to finish that sentence, then maths. I'll put it on the schedule.`

  const lesson1Review = JSON.stringify({
    overall_assessment: "A well-structured introduction to persuasive writing with good topic choice and clear scaffolding. Ms Liu demonstrates strong awareness of individual learners and provides differentiated entry points. The brainstorm planner and mini-mission approach are effective.",
    inclusivity_score: 0.68,
    strengths: [
      "Printed schedule provided for Ava with lesson steps",
      "Topic choice allows interest-based engagement (Ava-trains, Noah-Minecraft)",
      "Mini-mission approach for Noah breaks the writing task into manageable chunks",
      "Colour-coded brainstorm planner (green, blue, purple) provides visual structure",
      "Gentle approach with Phoebe — one-on-one check-in, scaffolded her reasons",
      "Extension challenge for Isla (counter-arguments) without making others feel inadequate",
      "Marcus given opportunity to share orally before writing",
      "Advance transition warning for Ava at end of lesson"
    ],
    per_student: [
      { student_name: "Noah", engagement_prediction: "medium", likely_experience: "Noah engaged well with the Minecraft topic — a strong interest hook. The mini-mission structure broke the task into manageable chunks. He produced an introduction within the first mission. The colour-coded planner gave visual structure. However, 12 minutes of continuous writing is at his limit.", evidence: "Chose Minecraft topic immediately, listed three arguments verbally. Used brainstorm planner. Completed mission 1 (introduction) in time.", what_worked: "Interest-based topic, mini missions with check-ins, colour-coded planner", potential_challenges: "12 minutes of continuous writing is long for his attention. No mention of focus card use.", suggestions: ["Check in with Noah during the 12-minute writing block — he may drift without a prompt"] },
      { student_name: "Ava", engagement_prediction: "high", likely_experience: "Ava had a strong, specific topic (train connection to Brisbane) that she's genuinely passionate about. The printed schedule, advance transition warning, and structured persuasive format all suit her profile. Persuasive writing is a growth area for her but the logical structure (state opinion, give reasons) aligns with how she thinks.", evidence: "Had printed schedule. Chose train topic immediately. Was still writing at end of lesson (engaged). Received transition warning.", what_worked: "Printed schedule, train-connected topic, structured format with clear rules, advance transition warning", potential_challenges: "Persuasive writing requires understanding another person's perspective — challenging for ASD", suggestions: [] },
      { student_name: "Marcus", engagement_prediction: "high", likely_experience: "Marcus had his introduction read aloud and praised, and chose an engaging topic (longer lunches). The oral component suits his strength. He previewed three reasons in his introduction, which was praised as sophisticated.", evidence: "Read introduction aloud, received specific praise for previewing arguments.", what_worked: "Oral sharing, topic choice, specific praise", potential_challenges: "Written output may not match his oral ability", suggestions: [] },
      { student_name: "Isla", engagement_prediction: "high", likely_experience: "Isla thrived — she had already written a full page and was given an extension challenge (counter-arguments). This pushes her thinking without overwhelming others.", evidence: "Full page written. Received counter-argument extension.", what_worked: "Extension challenge, recognition of advanced work", potential_challenges: "Monitor for perfectionism — she may want to rewrite if she makes mistakes", suggestions: [] },
      { student_name: "Kai", engagement_prediction: "medium", likely_experience: "Kai contributed to the discussion (identified author's opinion in the model text) and was engaged during the mat session. However, there's no mention of individual support during the writing phase. His written output may be limited compared to his oral ideas.", evidence: "Answered question about the model text.", what_worked: "Oral participation in discussion", potential_challenges: "Transition from oral ideas to written text. No individual check-in during writing.", suggestions: ["Check in with Kai during writing time — he may benefit from oral dictation of his first few sentences"] },
      { student_name: "Phoebe", engagement_prediction: "medium", likely_experience: "Phoebe had a gentle one-on-one check-in during brainstorming, which suits her temperament. She chose a topic she cares about (music). Ms Liu scaffolded her reasons effectively.", evidence: "Quiet one-on-one with Ms Liu. Chose music topic. Scaffolded to find reasons.", what_worked: "One-on-one check-in, scaffolded brainstorming, topic aligned with interest", potential_challenges: "May struggle with the assertive language required for persuasion — she's naturally quiet", suggestions: [] },
      { student_name: "Hamish", engagement_prediction: "high", likely_experience: "Hamish was engaged from the start (wanted to write about no homework) and correctly recalled persuasive text structure at the end. The humour in the lesson suits his personality.", evidence: "Contributed homework topic idea. Correctly stated three parts of persuasive text.", what_worked: "Humorous engagement, topic choice freedom", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Chloe", engagement_prediction: "high", likely_experience: "Chloe chose a practical topic (water bottles in class) and received positive feedback on her argument. She's settling into the class dynamics.", evidence: "Wrote about water bottles. Praised for strong argument about concentration.", what_worked: "Practical topic choice, specific praise", potential_challenges: "Still new — monitor social integration", suggestions: [] }
    ],
    suggestions: [
      { suggestion: "Check in with Kai during writing time to bridge the oral-written gap — consider offering oral dictation for his first draft", affected_students: ["Kai"], rationale: "Kai's oral storytelling is strong but his writing lags. Dictation could capture his ideas before the writing demand causes disengagement.", priority: "medium" },
      { suggestion: "Add a brief movement break in the middle of the 12-minute writing block", affected_students: ["Noah", "Hamish"], rationale: "Twelve minutes of continuous seated writing is at the limit for Noah's attention and Hamish's energy.", priority: "medium" },
      { suggestion: "Consider offering Ava a sentence starter for her persuasive paragraphs to model the assertive tone", affected_students: ["Ava"], rationale: "Persuasive writing requires taking a stance and imagining reader reactions — challenging for ASD. Sentence starters like 'It is clear that...' scaffold the voice without removing the content.", priority: "low" }
    ],
    invisible_students: ["Kai"]
  })

  const lesson1Result = insertLesson.run(
    emma.id,
    '2025-03-10',
    'Period 2 (9:30-10:15)',
    'English',
    3,
    '3A',
    transcript3A,
    "Ms Liu introduced persuasive writing to 3A. Students learned the structure (introduction, arguments, conclusion) through a model text ('Why Every Classroom Should Have a Pet'), identified techniques like linking words (firstly, secondly, finally), then chose their own topics and brainstormed arguments. Individual topics included Minecraft as a school subject (Noah), trains to Brisbane (Ava), longer lunches (Marcus), and music timetabling (Phoebe). Students wrote their introduction and first argument paragraph.",
    JSON.stringify(['persuasive writing', 'text structure', 'arguments', 'linking words', 'opinion writing', 'brainstorming']),
    JSON.stringify(['AC9E3LA03', 'AC9E3LA04', 'AC9E3LY05', 'AC9E3LY06']),
    "Printed schedule for Ava. Mini-mission approach for Noah with colour-coded planner. Extension challenge for Isla (counter-arguments). One-on-one brainstorm scaffolding for Phoebe. Topic choice aligned to interests (trains for Ava, Minecraft for Noah, music for Phoebe).",
    lesson1Review,
    0.68
  )
  const lesson1Id = lesson1Result.lastInsertRowid

  // Student entries for Lesson 1
  insertEntry.run(lesson1Id, studentIds['Noah'], 1,
    'Chose Minecraft as persuasive topic. Listed three arguments verbally (maths, planning, teamwork). Used colour-coded brainstorm planner. Completed mini mission 1 (introduction) within time limit.',
    "Engaged with Minecraft topic — interest hook worked well. Verbal brainstorm was strong (three arguments immediately). The mini-mission structure kept him focused through the introduction writing.",
    'Mini-mission approach (mission 1: introduction, mission 2: first argument). Colour-coded brainstorm planner (green/blue/purple). Interest-based topic choice.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LA03']),
    'Noah engaged well when interest-based hook was used. Mini missions prevented the overwhelm of a full piece.',
    'medium', 1)

  insertEntry.run(lesson1Id, studentIds['Ava'], 1,
    "Chose to write about why Beerwah needs a direct train to Brisbane. Stated highly specific opinion with genuine passion. Still writing at end of lesson (engaged). Received printed schedule and transition warning.",
    "Highly engaged with train topic. The structured persuasive format (state opinion, give reasons) suits her logical thinking. She was still writing when time was called, which is unusual — shows deep engagement.",
    'Printed lesson schedule on desk. Train-connected topic option. Structured persuasive format. Advance transition warning (3 min then 1 min).',
    JSON.stringify(['AC9E3LY05', 'AC9E3LA03', 'AC9E3LA04']),
    "Ava thrived with the structured format and interest-connected topic. Persuasive writing stretches her ASD profile in a positive way — it's logical persuasion, not emotional.",
    'high', 1)

  insertEntry.run(lesson1Id, studentIds['Marcus'], 1,
    'Chose longer lunch breaks as topic. Read introduction aloud to Ms Liu — previewed three arguments in the opening sentence. Praised for sophisticated technique.',
    'Confident and engaged. Oral presentation of introduction was strong. The ability to share verbally before continuing to write suits his learning profile.',
    'Oral sharing of work. Topic choice aligned to interests.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LA03']),
    'Marcus was engaged and produced a strong introduction orally. Written follow-through needs monitoring.',
    'high', 1)

  insertEntry.run(lesson1Id, studentIds['Isla'], 1,
    'Wrote a full page including a reference to university research. Received extension challenge to include counter-arguments.',
    'Highly engaged and productive. Already writing at an advanced level for Year 3. The counter-argument challenge was well-received.',
    'Extension challenge (counter-arguments). Recognition of advanced technique.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LA03', 'AC9E3LA04']),
    'Isla needs consistent extension to stay challenged.',
    'high', 1)

  insertEntry.run(lesson1Id, studentIds['Kai'], 1,
    'Contributed to class discussion — identified the author\'s opinion in the model text. Chose a topic during brainstorming.',
    'Participated in oral discussion on the mat. Writing output during independent time is uncertain — not checked during the lesson.',
    'Oral participation in discussion.',
    JSON.stringify(['AC9E3LY05']),
    'Kai contributed orally but there is no evidence of how his writing went. He may need oral-to-written bridging support.',
    'medium', 1)

  insertEntry.run(lesson1Id, studentIds['Phoebe'], 1,
    'Chose music timetabling as topic. Received gentle one-on-one brainstorm scaffolding from Ms Liu. Generated two reasons with support.',
    'Quiet but engaged. The one-on-one check-in was essential — she wouldn\'t have volunteered her ideas to the whole class.',
    'One-on-one scaffolding during brainstorming. Interest-aligned topic (music/violin).',
    JSON.stringify(['AC9E3LY05']),
    'Phoebe needs the quiet, private support to access her ideas. She has strong thoughts but needs a safe space to express them.',
    'medium', 1)

  insertEntry.run(lesson1Id, studentIds['Hamish'], 1,
    'Wanted to write about no homework. Correctly recalled persuasive text structure at end of lesson (introduction, arguments, conclusion).',
    'Engaged and enthusiastic. The humorous topic appeal worked for him.',
    'Humour and topic choice freedom.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LA03']),
    'Hamish was engaged throughout — the topic freedom and light-hearted tone suited him.',
    'high', 1)

  insertEntry.run(lesson1Id, studentIds['Chloe'], 1,
    'Wrote about why students should bring water bottles to class. Argument about concentration was specifically praised.',
    'Quiet and focused. Chose a practical, well-reasoned topic. Positive feedback helped her feel included.',
    'Specific praise. Practical topic aligned to logical thinking.',
    JSON.stringify(['AC9E3LY05', 'AC9E3LA03']),
    'Chloe is settling in well. The praise helped her feel part of the class.',
    'high', 1)

  // ────────────────────────────────────────────────────────────
  // LESSON 2: 3A — Mr Thompson — Science (Forces)
  // ────────────────────────────────────────────────────────────
  const lesson2Result = insertLesson.run(
    thompson.id,
    '2025-03-12',
    'Period 3 (11:00-11:45)',
    'Science',
    3,
    '3A',
    null,
    "Mr Thompson led a hands-on forces investigation with 3A. Students explored push and pull forces using ramps, toy cars, and spring scales. They investigated how the steepness of a ramp affects the distance a car travels, recording measurements and drawing conclusions. Noah drew detailed comic-style observation panels. Ava connected forces to train braking systems. Hamish and Marcus tested the highest ramp angles with great enthusiasm.",
    JSON.stringify(['forces', 'push and pull', 'ramp investigations', 'fair testing', 'measurement', 'recording observations']),
    JSON.stringify(['AC9S3U02', 'AC9S3I01', 'AC9S3I02', 'AC9S3I03', 'AC9S3I05']),
    "Hands-on investigation suited all learners. Visual schedule for Ava. Drawing-based observation recording option (Noah used this extensively). Ava connected to trains. Movement inherent in the practical task. Paired observations.",
    JSON.stringify({
      overall_assessment: "An excellent hands-on science investigation with strong engagement across the class. The practical nature of the task naturally differentiated — all students could access the core activity while extending in different ways.",
      inclusivity_score: 0.75,
      strengths: [
        "Hands-on investigation engages all learning styles",
        "Drawing-based recording option suits Noah and visual learners",
        "Ava connected forces to trains (teacher facilitated this connection)",
        "Movement built into the task — students physically changing ramp angles",
        "Paired work with thoughtful pairings"
      ],
      per_student: [
        { student_name: "Noah", engagement_prediction: "high", likely_experience: "Noah thrived with the hands-on investigation. His comic-style observation panels were among the most detailed in the class. The physical activity of adjusting ramps kept him engaged.", evidence: "Drew detailed comic-style observations. Physically engaged with ramp adjustments.", what_worked: "Hands-on task, drawing as recording, physical activity", potential_challenges: "None observed", suggestions: [] },
        { student_name: "Ava", engagement_prediction: "high", likely_experience: "Ava connected the forces investigation to train braking systems, which deepened her engagement. She recorded precise measurements and asked Mr Thompson about friction on rails.", evidence: "Connected to trains. Precise measurements. Asked about friction.", what_worked: "Train connection, structured measurement task, precise recording", potential_challenges: "None observed", suggestions: [] }
      ],
      suggestions: [],
      invisible_students: ["Phoebe", "Chloe"]
    }),
    0.75
  )
  const lesson2Id = lesson2Result.lastInsertRowid

  insertEntry.run(lesson2Id, studentIds['Noah'], 1,
    'Drew comic-style observation panels of the ramp investigation. Physically adjusted ramp angles with enthusiasm. Produced detailed visual recordings of force effects.',
    'Highly engaged throughout — the combination of hands-on activity and drawing-based recording was ideal for his profile.',
    'Drawing as observation recording. Hands-on investigation. Physical movement inherent in task.',
    JSON.stringify(['AC9S3U02', 'AC9S3I03']),
    'Noah thrives with hands-on science and visual recording. This is his strongest learning mode.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Ava'], 1,
    'Connected forces to train braking systems. Recorded precise measurements of car distances. Asked about friction on rails.',
    'Deeply engaged through the train connection. Her precise measurement recording was the most accurate in the class.',
    'Train connection facilitated by Mr Thompson. Structured measurement task. Paired observation.',
    JSON.stringify(['AC9S3U02', 'AC9S3I02', 'AC9S3I03']),
    'When Ava can connect content to trains, her engagement and output are exceptional.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Hamish'], 1,
    'Tested highest ramp angles with Marcus. Enthusiastic about making cars go furthest. Recorded results with partner.',
    'Very engaged — the competitive element of testing higher angles motivated him.',
    'Active investigation. Paired with Marcus (good energy match).',
    JSON.stringify(['AC9S3U02', 'AC9S3I02']),
    'Hamish is engaged when physical and slightly competitive.',
    'high', 1)

  insertEntry.run(lesson2Id, studentIds['Isla'], 1,
    'Carefully controlled variables in her investigation. Recorded neatly organised results table. Drew conclusions about steepness and distance.',
    'Methodical and thorough. Her results table was the most organised in the class.',
    'Structured investigation suits her preference for clear expectations.',
    JSON.stringify(['AC9S3U02', 'AC9S3I03', 'AC9S3I05']),
    'Isla excels with structured investigations where she can demonstrate precision.',
    'high', 1)

  // ────────────────────────────────────────────────────────────
  // LESSON 3: 3A — Ms Liu — Maths (Multiplication)
  // ────────────────────────────────────────────────────────────
  const lesson3Result = insertLesson.run(
    emma.id,
    '2025-03-14',
    'Period 4 (12:00-12:45)',
    'Mathematics',
    3,
    '3A',
    null,
    "Ms Liu taught multiplication strategies using arrays and repeated addition. Students built arrays with counters, drew array models, and solved real-world multiplication problems. Noah used Minecraft-themed word problems. Ava worked with train timetable data (trains per hour × hours). Kai excelled with the hands-on array building. Isla moved to extension work on the commutative property.",
    JSON.stringify(['multiplication', 'arrays', 'repeated addition', 'times tables', 'real-world problems']),
    JSON.stringify(['AC9M3N04', 'AC9M3A01']),
    "Interest-based word problems (Minecraft for Noah, trains for Ava). Hands-on counters for array building. Extension for Isla on commutative property. Visual models on board.",
    JSON.stringify({}),
    null
  )
  const lesson3Id = lesson3Result.lastInsertRowid

  insertEntry.run(lesson3Id, studentIds['Noah'], 1,
    'Solved Minecraft-themed multiplication problems (3 rows of 5 diamond blocks). Built arrays with counters before drawing them.',
    'Engaged with Minecraft problems. The concrete-to-visual progression (counters → drawings) worked well.',
    'Interest-based problems. Hands-on counters. Mini missions.',
    JSON.stringify(['AC9M3N04', 'AC9M3A01']),
    'Interest hooks in maths keep Noah focused. Concrete manipulatives first, then recording.',
    'high', 1)

  insertEntry.run(lesson3Id, studentIds['Ava'], 1,
    'Worked with train timetable data — calculated trains per hour × number of hours. Precise and methodical.',
    'Deeply engaged with the train-connected maths. Her accuracy was excellent.',
    'Train-connected problems. Structured calculation tasks.',
    JSON.stringify(['AC9M3N04', 'AC9M3A01']),
    'Train data makes maths meaningful for Ava.',
    'high', 1)

  insertEntry.run(lesson3Id, studentIds['Kai'], 1,
    'Excelled at building arrays with counters. Explained his grouping strategy to his partner using storytelling.',
    'The hands-on component brought out his confidence. His oral explanation was strong.',
    'Hands-on counters. Oral explanation of strategies.',
    JSON.stringify(['AC9M3N04']),
    'Kai shines with concrete maths and oral explanation.',
    'high', 1)

  // ────────────────────────────────────────────────────────────
  // LESSON 4: 3B — Mr O'Reilly — English (Information Reports)
  // ────────────────────────────────────────────────────────────
  const transcript3B = `[Lesson Recording — Mr O'Reilly's Year 3B English / Information Reports — Tuesday 11 March 2025, Period 2]

Morning everyone. Come and sit on the mat. Find your spot. Aiden, good to see you, mate. How was your morning?

Aiden: OK.

Good. Right, settle in. Today we're starting a new writing unit — information reports. Now, who knows what an information report is? It's different from a story. Oscar?

Oscar: Is it when you write facts about something? Like a non-fiction text?

Spot on, Oscar. An information report is a text that gives factual information about a topic. It's not a story — it doesn't have characters or a plot. It's organised information that teaches the reader about something. Scientists write them, journalists write them, researchers write them. And today, you're going to start writing one.

Let me put the plan on the board. Step one: we look at the structure of an information report together. Step two: I show you a model. Step three: you choose your topic. Step four: you research and plan using your organiser. Harry, I've put your laptop on your desk ready to go for the writing phase.

Harry: Thanks, Mr O'Reilly.

OK, the structure. An information report has: a title, an opening statement that introduces the topic, then paragraphs that each cover a different aspect of the topic with a subheading, and sometimes a closing statement. I'll write this up.

[Writes structure on board]

Now here's the model. This is an information report about wombats. Listen carefully — see if you can spot the structure.

[Reads model — approximately 3 minutes]

"Wombats are sturdy, burrowing marsupials native to Australia. They are found in forests, mountains, and grasslands across south-eastern Australia and Tasmania. Appearance: Wombats have a stocky build with short, powerful legs and strong claws designed for digging. They can grow up to one metre in length and weigh between 20 and 35 kilograms. Their fur is typically brown, grey, or black. Diet: Wombats are herbivores. They feed mainly on grasses, roots, and bark. They have rodent-like teeth that continuously grow, which helps them chew tough vegetation. Habitat: Wombats dig extensive burrow systems that can be up to 200 metres long. These burrows maintain a constant temperature, protecting wombats from extreme heat and cold..."

What did you notice about the structure? Ruby?

Ruby: It had subheadings. Like "Appearance" and "Diet" and "Habitat." Each section was about one thing.

Exactly. Each paragraph focuses on ONE aspect of the topic. That's the key to a good information report — it's organised. You don't just dump all the facts in a pile. You sort them under headings.

Aiden, did you notice anything else?

Aiden: The facts were actually interesting. Like, 200-metre burrows. That's insane.

It IS impressive, isn't it? And that's an important point — good information reports include interesting facts that grab the reader's attention. Not just boring definitions.

Now here's the exciting part. You get to choose YOUR topic. It needs to be something you know a lot about, or something you want to learn about. I've got some topic ideas on the board, but you can also choose your own.

[Writes: "An Australian animal / A sport / A country / A natural disaster / A historical event"]

Aiden, I already know what you're going to choose.

Aiden: Quokkas?

I was going to say quokkas. Go for it. You probably know more about quokkas than most adults.

Harry, what about you?

Harry: Can I do the Eureka Stockade?

Absolutely. That's a historical event — perfect for an information report. You'll be the expert in the room on that one.

Sienna, have you thought of a topic?

Sienna: [quietly] I'd like to write about red pandas.

Red pandas — lovely choice. They're fascinating animals. Have you got your research book handy?

Ruby: I want to do dolphins!

Great. Oscar?

Oscar: Volcanoes. Definitely volcanoes.

Perfect. Right, everyone should have a topic. Now I'm handing out your research organisers. Each section has a box — one for the introduction, one for each subheading, and one for interesting facts. Fill in what you already know first, then we'll do some research.

[Students move to desks — 15 minutes of planning and writing]

Aiden, how's the quokka report going?

Aiden: I've already filled in the whole organiser. Can I start writing?

Already? Let me see... Appearance, diet, habitat, behaviour, conservation status. Mate, this is detailed. You've got their weight, what they eat, where they live on Rottnest Island, and their conservation status. That's incredible. Yes, absolutely start writing. You know the structure — introduction first, then one paragraph per section.

Aiden: Can I add a section about why people think they're smiling?

Love it. "Unique features" or "Fun facts" — add a subheading for it. That's exactly the kind of interesting detail that makes an information report engaging.

[5 minutes later]

Harry, how's the Eureka Stockade research going? You're typing already?

Harry: I've done the introduction and the background section. I know a lot about this already from the documentary I watched with Grandpa.

I can see that. This is really detailed, Harry. "On 3 December 1854, a group of gold miners rebelled against the colonial government at the Eureka Stockade in Ballarat, Victoria." That's a strong opening. The historical accuracy is impressive. Keep going — you've clearly got a lot to say.

Matilda, I can see you're writing very neatly about Japan. What subheadings have you chosen?

Matilda: Geography, culture, food, and interesting facts.

Well organised. Your handwriting is always so neat, Matilda. I like your opening statement — "Japan is an island nation in East Asia made up of four main islands."

[5 minutes later]

Sienna, how are you going with your red pandas?

Sienna: [barely audible] OK.

Can I see? Oh, this is lovely writing, Sienna. "Red pandas are small, shy mammals that live in the mountains of Asia." That's a beautiful opening sentence — "small" and "shy," just like someone I know. You've described their appearance really clearly. Are you comfortable, or do you need anything?

Sienna: I'm OK. Ruby showed me a picture of one on her book.

Ruby, that was kind of you. Good teamwork.

[5 minutes later]

Will, I can see you've chosen rugby league. Good topic — you know a lot about that. Let me help you get your first paragraph started. Tell me out loud — what is rugby league?

Will: It's like... a sport. Where you tackle. And there's thirteen players.

Good. "Rugby league is a contact sport played by teams of thirteen players." Write that down. That's your opening. Now, what are your subheading topics? Maybe "rules," "positions," and "famous teams"?

Will: Yeah. And maybe "history"?

Great idea. Four sections is perfect. Get those subheadings down and then start filling in what you know.

Jasmine, I notice you've been talking quite a lot to Matilda. How much have you written?

Jasmine: I've done my introduction and my first section!

Let me see... "Fashion Through History." That's a creative topic. And you've started with ancient Egyptian fashion? That's unexpected and interesting. Good work. Now, less chatting and more writing for the next five minutes, yeah?

Jasmine: OK, Mr O'Reilly.

[Timer beeps]

Right 3B, pens down — or fingers off keyboards for you, Harry. Excellent first session. I'm really impressed with the knowledge in this room. Tomorrow we'll continue writing and start thinking about how to add diagrams or images to our reports.

Quick recap: what's the key difference between an information report and a story? Oscar?

Oscar: An information report has facts and subheadings. A story has characters and a plot.

Perfect. Aiden, name one thing that makes an information report engaging.

Aiden: Interesting facts. Like how quokka burrows —

Wait, I thought that was wombat burrows?

Aiden: Oh yeah. Quokkas don't really dig burrows, they sleep in dense vegetation. Wombats dig burrows.

See? You know your stuff. You corrected ME. That's the sign of an expert writer — you know your topic inside out. Great work, Aiden.

Pack up, everyone. Harry, save your document and close the laptop. Maths next.`

  const lesson4Review = JSON.stringify({
    overall_assessment: "A strong introduction to information reports with excellent topic choice and natural differentiation. Mr O'Reilly demonstrates a warm, relational approach that brings out the best in all students, particularly Aiden. The lesson allowed students to write from expertise, which increased confidence and output across the board.",
    inclusivity_score: 0.78,
    strengths: [
      "Laptop ready for Harry before the lesson started — normalised, not a fuss",
      "Aiden greeted individually at the start — relationship-building",
      "Animal topic for Aiden channels his passion and expertise",
      "Harry's history interest facilitated through topic choice",
      "Sienna checked in quietly, not put on the spot",
      "Ruby's natural kindness acknowledged and reinforced",
      "Will received oral-to-written scaffolding (tell me first, then write)",
      "Aiden given the 'expert' role at the end — powerful for his self-esteem",
      "Topics drawn from genuine student knowledge and interest"
    ],
    per_student: [
      { student_name: "Aiden", engagement_prediction: "high", likely_experience: "Aiden was one of the most engaged students in this lesson. His quokka expertise gave him genuine authority, and Mr O'Reilly positioned him as an expert. He filled in his entire research organiser before anyone else and started writing independently. The 'fun facts' addition was his own idea. Being corrected by Aiden at the end ('quokkas don't dig burrows') was a powerful moment of validation.", evidence: "Filled entire organiser first. Started writing independently. Added own subheading. Corrected teacher's animal fact. Praised as expert.", what_worked: "Animal topic, genuine expertise validation, autonomy, being positioned as class expert", potential_challenges: "None in this lesson — this is a best-case scenario for Aiden", suggestions: [] },
      { student_name: "Sienna", engagement_prediction: "medium", likely_experience: "Sienna chose red pandas and wrote a 'beautiful opening sentence.' Mr O'Reilly's check-in was gentle and non-intrusive. Ruby's support (showing a picture) was natural and helpful. Sienna is producing good work in her comfort zone.", evidence: "Wrote opening sentence. Quiet but working. Ruby provided peer support.", what_worked: "Gentle check-in, peer support from Ruby, quiet writing environment, topic choice", potential_challenges: "She whispered her topic choice — the whole-class sharing element at the start may have been stressful", suggestions: ["Consider allowing Sienna to share her topic choice privately or via a written note rather than verbally to the class"] },
      { student_name: "Harry", engagement_prediction: "high", likely_experience: "Harry had his laptop ready and chose a topic he's passionate about. His Eureka Stockade knowledge meant he could write from expertise, and his typed output was strong. Mr O'Reilly praised the historical accuracy specifically, which validates Harry's strength.", evidence: "Laptop ready. Wrote introduction and background section quickly. Historical accuracy praised.", what_worked: "Laptop available, history topic, expertise-based writing, specific praise for accuracy", potential_challenges: "None in this lesson", suggestions: [] },
      { student_name: "Ruby", engagement_prediction: "high", likely_experience: "Ruby chose dolphins, helped Sienna with a picture, and was acknowledged for her kindness. She's socially engaged and academically steady.", evidence: "Chose dolphins. Helped Sienna. Identified subheadings in model text.", what_worked: "Topic choice, acknowledgment of kindness, collaborative elements", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Oscar", engagement_prediction: "high", likely_experience: "Oscar was engaged from the start — identified information reports as non-fiction, chose volcanoes enthusiastically, and correctly contrasted reports with stories at the end.", evidence: "Defined information reports. Chose volcanoes. Answered recap question.", what_worked: "Inquiry-based learning, topic choice aligned to curiosity", potential_challenges: "None observed", suggestions: [] },
      { student_name: "Matilda", engagement_prediction: "high", likely_experience: "Matilda was writing neatly and had well-organised subheadings for her Japan report. Mr O'Reilly acknowledged her work specifically.", evidence: "Chose Japan. Neat presentation. Well-organised subheadings. Praised.", what_worked: "Clear structure, acknowledgment of quality work", potential_challenges: "Risk of being overlooked in a class with louder personalities", suggestions: ["Continue making conscious effort to acknowledge Matilda's consistent quality"] },
      { student_name: "Will", engagement_prediction: "medium", likely_experience: "Will needed scaffolding to get started — Mr O'Reilly used oral-to-written bridging (tell me first, then write). He chose a topic he knows well (rugby league) which helps. The scaffolding was brief and effective.", evidence: "Chose rugby league. Received oral scaffolding for opening sentence. Given subheading suggestions.", what_worked: "Oral-to-written scaffolding, familiar topic, brief teacher support", potential_challenges: "Written output may be limited without continued support", suggestions: ["Check in with Will again during the second writing session to ensure momentum continues"] },
      { student_name: "Jasmine", engagement_prediction: "medium", likely_experience: "Jasmine chose a creative topic (Fashion Through History) and had a good start, but was chatting with Matilda. Mr O'Reilly redirected gently. She responded well.", evidence: "Creative topic. Wrote introduction and first section. Redirected for chatting.", what_worked: "Creative topic choice, gentle redirection", potential_challenges: "Chatting may increase during longer writing sessions", suggestions: [] }
    ],
    suggestions: [
      { suggestion: "Allow Sienna to share her topic choice via a written note or just to Ruby, rather than to the whole class", affected_students: ["Sienna"], rationale: "Sienna whispered her choice — speaking up in the class group is anxiety-inducing for her. A private sharing option removes this barrier.", priority: "low" },
      { suggestion: "Check in with Will during the second writing session to maintain his writing momentum", affected_students: ["Will"], rationale: "Will needed scaffolding to start. Without a follow-up check, he may stall after the initial paragraph.", priority: "medium" }
    ],
    invisible_students: []
  })

  const lesson4Result = insertLesson.run(
    tom.id,
    '2025-03-11',
    'Period 2 (9:30-10:15)',
    'English',
    3,
    '3B',
    transcript3B,
    "Mr O'Reilly introduced information reports to 3B. Students learned the structure (title, opening statement, paragraphs with subheadings, closing) through a wombat model text, then chose their own topics based on personal expertise. Topics included quokkas (Aiden), Eureka Stockade (Harry), red pandas (Sienna), dolphins (Ruby), volcanoes (Oscar), Japan (Matilda), rugby league (Will), and fashion history (Jasmine). Students completed research organisers and began writing.",
    JSON.stringify(['information reports', 'non-fiction writing', 'text structure', 'subheadings', 'factual writing', 'research skills']),
    JSON.stringify(['AC9E3LA04', 'AC9E3LY05', 'AC9E3LY06']),
    "Laptop for Harry ready before lesson. Aiden's animal interest channelled through topic choice. Gentle check-in for Sienna. Oral-to-written scaffolding for Will. Topic choice based on genuine student knowledge and interests.",
    lesson4Review,
    0.78
  )
  const lesson4Id = lesson4Result.lastInsertRowid

  // Student entries for Lesson 4
  insertEntry.run(lesson4Id, studentIds['Aiden'], 1,
    'Chose quokkas as topic. Filled entire research organiser before any other student. Started writing independently. Added own "fun facts" subheading. Corrected teacher on quokka vs wombat burrows.',
    "Best engagement level observed this term. His animal expertise gave him genuine authority. He was the first to complete the organiser and start writing — unprecedented initiative from Aiden. The 'expert' moment at the end was powerful for his self-esteem.",
    "Animal topic choice. Genuine expertise validation. Autonomy to add own subheadings. Positioned as class expert. Relationship-first greeting at start.",
    JSON.stringify(['AC9E3LA04', 'AC9E3LY05']),
    "This lesson shows what Aiden can do when content meets his interests. His quokka knowledge is genuinely impressive. Information report writing suits him better than narrative because it's factual, not imagined.",
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Sienna'], 1,
    'Chose red pandas. Wrote a strong opening sentence ("Red pandas are small, shy mammals that live in the mountains of Asia"). Received gentle, private check-in.',
    'Working steadily in her comfort zone. The gentle check-in from Mr O\'Reilly was well-pitched — not too much attention, just enough to show he cares.',
    "Quiet, private check-in. Peer support from Ruby. Familiar topic choice.",
    JSON.stringify(['AC9E3LY05']),
    "Sienna produces good work when she feels safe. The private check-in and Ruby's support were key.",
    'medium', 1)

  insertEntry.run(lesson4Id, studentIds['Harry'], 1,
    'Typed introduction and background section on the Eureka Stockade. Historical accuracy praised. Drew on documentary knowledge from grandfather.',
    'Highly engaged. Typing allowed his knowledge to flow without motor barriers. His historical detail was at a Year 5 level.',
    "Laptop available from start. History topic. Specific praise for accuracy. Verbal expertise acknowledged.",
    JSON.stringify(['AC9E3LA04', 'AC9E3LY05']),
    "When the motor barrier is removed (laptop) and the topic connects to his passion (history), Harry produces exceptional work.",
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Ruby'], 1,
    'Chose dolphins. Identified subheadings in the model text. Helped Sienna by showing her a red panda picture. Kindness acknowledged.',
    'Engaged socially and academically. Her natural empathy was visible in how she supported Sienna without being asked.',
    "Peer support role acknowledged. Topic choice.",
    JSON.stringify(['AC9E3LY05']),
    "Ruby is a social anchor for Sienna and a positive influence on the whole class.",
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Oscar'], 1,
    'Identified information reports as non-fiction text type. Chose volcanoes. Contrasted information reports with stories in the recap.',
    'Enthusiastic and engaged. His natural curiosity suits the research-based task perfectly.',
    "Inquiry-based task aligned to curiosity.",
    JSON.stringify(['AC9E3LA04', 'AC9E3LY05']),
    "Information report writing channels Oscar's love of facts and research.",
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Matilda'], 1,
    'Wrote neatly organised report on Japan with four subheadings: geography, culture, food, interesting facts. Opening statement praised.',
    'Quietly productive. Well-organised from the start. Mr O\'Reilly made a point of acknowledging her work.',
    "Acknowledgment of consistent quality. Structured task.",
    JSON.stringify(['AC9E3LA04', 'AC9E3LY05']),
    "Matilda is consistently strong. The explicit acknowledgment matters — she could easily be invisible.",
    'high', 1)

  insertEntry.run(lesson4Id, studentIds['Will'], 1,
    'Chose rugby league. Received oral-to-written scaffolding (told Mr O\'Reilly about rugby league verbally, then wrote the opening sentence). Given subheading suggestions.',
    'Needed support to get started but responded well to the oral scaffolding. His verbal knowledge of rugby league is strong.',
    "Oral-to-written scaffolding. Familiar topic. Subheading suggestions provided.",
    JSON.stringify(['AC9E3LY05']),
    "Will needs the oral bridge to get started. Once he has the first sentence, he can continue with some momentum.",
    'medium', 1)

  insertEntry.run(lesson4Id, studentIds['Jasmine'], 1,
    'Chose "Fashion Through History" — creative topic. Wrote introduction and first section on ancient Egyptian fashion. Redirected once for chatting.',
    'Engaged with creative topic but needed reminding to stay on task. The redirection was gentle and she responded immediately.',
    "Creative topic choice. Gentle redirection.",
    JSON.stringify(['AC9E3LY05']),
    "Jasmine engages deeply with creative topics but needs occasional focus reminders.",
    'medium', 1)

  // ────────────────────────────────────────────────────────────
  // LESSON 5: 3B — Mr Thompson — HASS (Local Community)
  // ────────────────────────────────────────────────────────────
  const lesson5Result = insertLesson.run(
    thompson.id,
    '2025-03-13',
    'Period 3 (11:00-11:45)',
    'HASS',
    3,
    '3B',
    null,
    "Mr Thompson led a HASS lesson on local community with 3B. Students explored how their local community has changed over time by examining old photographs and maps of the area. They identified key buildings, landmarks, and services. Harry connected the historical images to broader Australian colonial history. Aiden was engaged when discussing changes to natural areas and wildlife habitat. Oscar asked probing questions about why buildings were demolished.",
    JSON.stringify(['local community', 'change over time', 'historical photographs', 'maps', 'landmarks', 'community services']),
    JSON.stringify(['AC9HS3K01', 'AC9HS3K02', 'AC9HS3K03', 'AC9HS3S01']),
    "Visual sources (photographs, maps) suit all learners. Harry connected to broader history interests. Aiden engaged through environmental change angle. Paired discussion before whole-class sharing suited Sienna.",
    JSON.stringify({
      overall_assessment: "A visually engaging HASS lesson using primary sources. Students examined old vs new photographs of their local area and discussed community change. Strong engagement from students with historical and environmental interests.",
      inclusivity_score: 0.71,
      strengths: [
        "Visual primary sources accessible to all learners",
        "Paired discussion before whole-class sharing",
        "Harry's historical knowledge celebrated",
        "Environmental angle engaged Aiden",
        "Oscar's questioning nature channelled productively"
      ],
      per_student: [],
      suggestions: [
        { suggestion: "Offer a written response option alongside verbal sharing for students like Sienna", affected_students: ["Sienna"], rationale: "Paired discussion is good but even sharing with a partner may be anxiety-inducing for Sienna on some days.", priority: "low" }
      ],
      invisible_students: ["Will", "Jasmine"]
    }),
    0.71
  )
  const lesson5Id = lesson5Result.lastInsertRowid

  insertEntry.run(lesson5Id, studentIds['Harry'], 1,
    'Connected old photographs to broader Australian colonial history. Identified architectural styles and explained their historical context. Shared knowledge about early Queensland settlement.',
    'In his element. His historical knowledge added genuine depth to the class discussion.',
    "History connection. Verbal contribution encouraged.",
    JSON.stringify(['AC9HS3K01', 'AC9HS3K02']),
    "Harry enriches HASS lessons with his deep historical knowledge.",
    'high', 1)

  insertEntry.run(lesson5Id, studentIds['Aiden'], 1,
    'Engaged when discussing changes to natural areas — asked about what happened to the wildlife when buildings were constructed.',
    'The environmental/wildlife angle gave him a meaningful connection to the topic.',
    "Environmental angle connection. Question asked was validated.",
    JSON.stringify(['AC9HS3K02', 'AC9HS3S01']),
    "Aiden engages with HASS when there is an environmental or animal connection.",
    'medium', 1)

  insertEntry.run(lesson5Id, studentIds['Oscar'], 1,
    'Asked multiple probing questions about why certain buildings were demolished and what decision-making process was involved.',
    'Curious and engaged. His questions pushed the class thinking deeper.',
    "Inquiry encouraged and validated.",
    JSON.stringify(['AC9HS3K02', 'AC9HS3S01']),
    "Oscar's questioning drives richer class discussions.",
    'high', 1)

  // ────────────────────────────────────────────────────────────
  // LESSON 6: 3B — Ms Adams — HPE (Cooperative Games)
  // ────────────────────────────────────────────────────────────
  const lesson6Result = insertLesson.run(
    adams.id,
    '2025-03-14',
    'Period 5 (1:30-2:15)',
    'HPE',
    3,
    '3B',
    null,
    "Ms Adams led a cooperative games lesson focused on teamwork and communication. Students participated in activities requiring group problem-solving without competition. Aiden responded well to cooperative (non-competitive) format. Harry participated in gross motor activities successfully. Will showed strong physical skills. Ruby naturally facilitated her group.",
    JSON.stringify(['cooperative games', 'teamwork', 'communication', 'problem-solving', 'movement']),
    JSON.stringify(['AC9HP3P01', 'AC9HP3P02', 'AC9HP3P03']),
    "Cooperative format avoids Aiden's competitive triggers. Gross motor focus suits Harry (avoids fine motor difficulty). Sienna placed in a group with Ruby.",
    JSON.stringify({}),
    null
  )
  const lesson6Id = lesson6Result.lastInsertRowid

  insertEntry.run(lesson6Id, studentIds['Aiden'], 1,
    'Participated fully in cooperative games. No competitive triggers. Worked with his group to solve a movement challenge.',
    'Engaged and positive throughout. The cooperative format eliminated the competitive triggers that usually cause issues in HPE.',
    "Cooperative not competitive format. Group problem-solving.",
    JSON.stringify(['AC9HP3P02', 'AC9HP3P03']),
    "Aiden is a different student in cooperative HPE vs competitive HPE. The format matters enormously.",
    'high', 1)

  insertEntry.run(lesson6Id, studentIds['Harry'], 1,
    'Participated in gross motor activities — throwing, catching, group movement challenges. Contributed strategy ideas to his team.',
    'Engaged and confident with gross motor tasks. His verbal contributions to team strategy were valued.',
    "Gross motor focus (not fine motor). Strategy/verbal contribution role.",
    JSON.stringify(['AC9HP3P01', 'AC9HP3P03']),
    "Harry is capable in gross motor HPE. The team strategy role uses his verbal strength.",
    'high', 1)

  insertEntry.run(lesson6Id, studentIds['Will'], 1,
    'Strong physical performance in all activities. Naturally athletic. Helped teammates who were struggling.',
    'In his element. HPE is where Will is most confident.',
    "Physical activity. Helping role.",
    JSON.stringify(['AC9HP3P01', 'AC9HP3P02']),
    "HPE is Will's strongest area. His physical confidence carries over into positive social interactions.",
    'high', 1)

  console.log('Seeded 6 lessons with student entries')

  // ============================================================
  // REPORTS (4)
  // ============================================================
  const insertReport = db.prepare(`
    INSERT INTO reports (student_id, teacher_id, term, year, report_type, generated_content, teacher_edited_content, edit_diff, edit_distance_score, prompt_version_used, status, curriculum_summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // Report 1: Aiden McCarthy — Progress (draft)
  const aidenProgress = `Aiden has shown significant growth in Term 1, particularly in his ability to engage with learning tasks and manage his responses to challenging situations. His teachers have noticed a positive shift in his willingness to attempt work and his capacity to self-regulate.

In English, Aiden's information report on quokkas was a standout piece of work. He demonstrated deep subject knowledge, well-organised paragraphs with clear subheadings, and engaging writing that included specific factual details. This piece showed what Aiden is capable of when he is writing about a topic that genuinely interests him. He is developing his skills in structuring texts and is beginning to use topic sentences effectively. Aiden's reading comprehension is strongest with non-fiction texts about animals and the natural world.

In Mathematics, Aiden shows solid understanding of number concepts and mental computation strategies. He works best with hands-on mathematical tasks using manipulatives and benefits from real-world problem contexts. He is developing his skills in recording his mathematical thinking and showing his working.

In Science, Aiden's knowledge of Australian wildlife is genuinely impressive and often exceeds the expectations for his year level. He contributes enthusiastically to class discussions about living things and their habitats. His curiosity about the natural world is a wonderful strength that we continue to nurture.

Aiden benefits from a relationship-based approach, opportunities to make choices about his learning, and tasks that connect to his passion for animals. He has responded very positively to his role in the school wildlife garden, which has provided him with a sense of responsibility and a calm space. We are continuing to work with Aiden on developing strategies for managing frustration and building positive relationships with his peers.`

  insertReport.run(
    studentIds['Aiden'], tom.id, 1, 2025, 'progress',
    aidenProgress, null, '{}', 0, 1, 'draft',
    JSON.stringify({ English: ['AC9E3LA04', 'AC9E3LY05'], Mathematics: ['AC9M3N04'], Science: ['AC9S3U03', 'AC9S3U04'] })
  )

  // Report 2: Ava Petrova — Progress (reviewed, teacher-edited)
  const avaGenerated = `Ava has had a positive start to the year and is making steady progress across the curriculum. She approaches her learning with focus and determination, and her academic skills continue to develop well.

In English, Ava demonstrates strong skills in reading and comprehension, particularly with non-fiction texts. She reads fluently and can extract key information from factual texts with accuracy. Her writing is developing well — she has shown particular strength in information reports and procedural writing where the structured format suits her thinking style. Ava wrote a persuasive text this term about train infrastructure which showed clear logical reasoning and the use of specific factual data to support her arguments.

In Mathematics, Ava is working above year level. She shows excellent understanding of number patterns, data interpretation, and measurement. She works methodically and with great precision, and her accuracy in calculations is consistently high.

In Science, Ava is a strong contributor, particularly during investigation tasks where her methodical approach and attention to detail produce excellent results. She asks precise, technical questions that demonstrate deep thinking about scientific concepts.

Ava thrives with clear, structured tasks and predictable routines. She benefits from visual schedules, step-by-step instructions, and advance notice of changes. She has formed a positive friendship with Phoebe Grant, and we are continuing to support her development of social communication skills in a gentle, scaffolded way.`

  const avaEdited = `Ava has had a wonderful start to the year and is making excellent progress across all learning areas. She approaches her work with impressive focus and a determination to understand things deeply and precisely.

In English, Ava's reading skills are a real strength — she reads fluently and can extract and analyse information from factual texts with remarkable accuracy. Her writing continues to develop beautifully, particularly in information reports and procedural writing where the structured format aligns perfectly with how she organises her thinking. A particular highlight this term was her persuasive text, "Why Beerwah Should Have a Direct Train to Brisbane," which showed clear logical reasoning, factual evidence (she independently researched actual distance and travel time data), and a growing ability to consider another person's perspective. This piece represents genuine growth for Ava.

In Mathematics, Ava is working confidently above year level. Her understanding of number patterns, data interpretation, and measurement is excellent. She is incredibly precise and methodical — her train timetable calculations during our multiplication unit were a perfect example of how she connects learning to her interests in meaningful ways.

In Science, Ava shines during investigation tasks. Her methodical approach and extraordinary attention to detail produce consistently excellent results. Mr Thompson regularly comments on the quality of her questions — she asks the kind of precise, technical questions that push everyone's thinking further.

Ava flourishes with clear routines, visual schedules, and explicit instructions. Her friendship with Phoebe Grant has been a lovely development — they share a quiet, respectful bond and have started a "Lunch Library" together, which shows real social initiative. We continue to gently support Ava's social communication development, celebrating the many ways she connects with others in her own style.`

  const avaEditDiff = JSON.stringify({
    edit_rate: 0.28,
    additions: [
      'Added specific persuasive writing example with title and research details',
      'Added train timetable maths connection',
      'Added Mr Thompson comment about question quality',
      'Added Lunch Library friendship detail',
      'Warmer, more celebratory tone throughout',
      'Noted persuasive text as growth area (perspective-taking)',
    ],
    deletions: [
      'Removed generic "steady progress" phrasing',
      'Softened language around social communication development',
    ],
    structural_changes: false,
    word_count_change: 78,
  })

  insertReport.run(
    studentIds['Ava'], emma.id, 1, 2025, 'progress',
    avaGenerated, avaEdited, avaEditDiff, 0.28, 1, 'reviewed',
    JSON.stringify({ English: ['AC9E3LA03', 'AC9E3LA04', 'AC9E3LY05'], Mathematics: ['AC9M3N04', 'AC9M3A01'], Science: ['AC9S3U02', 'AC9S3I01'] })
  )

  // Report 3: Noah Harrison — Progress (draft)
  const noahProgress = `Noah is a creative and imaginative student who is making good progress this term. His teachers are seeing increasing periods of focused work, and his enthusiasm for creative projects continues to be a classroom highlight.

In English, Noah's writing shows strong creative ideas and a distinctive voice. His persuasive text about Minecraft as a school subject was well-structured with three clear arguments supported by genuine reasoning. He is developing his skills in sustaining focus during longer writing tasks, and the "mini mission" approach we use — where writing is broken into short, achievable blocks — has been very effective. Noah's reading engagement is strongest with graphic novels and visual texts, and his comprehension when reading high-interest material is solid.

In Mathematics, Noah demonstrates good number sense and spatial thinking. He particularly enjoys mathematical puzzles and problems with a visual or building component. He benefits from hands-on manipulatives and concrete-to-visual progression when learning new concepts.

In Science, Noah contributed detailed comic-style observation drawings during our forces investigation that were among the most informative in the class. His visual approach to recording scientific observations is a genuine strength.

Noah works best with clear visual instructions, tasks broken into manageable chunks, and opportunities to connect learning to his interests in comics, Minecraft, and building. He is a well-liked member of 3A whose creativity and humour make him a valued contributor to our class community.`

  insertReport.run(
    studentIds['Noah'], emma.id, 1, 2025, 'progress',
    noahProgress, null, '{}', 0, 1, 'draft',
    JSON.stringify({ English: ['AC9E3LA03', 'AC9E3LY05'], Mathematics: ['AC9M3N04'], Science: ['AC9S3U02', 'AC9S3I03'] })
  )

  // Report 4: Harry Donovan — Progress (draft)
  const harryProgress = `Harry continues to impress with his intellectual curiosity, strong verbal communication, and deep subject knowledge. He is making excellent progress across the curriculum, particularly when he can demonstrate his learning through talk and technology.

In English, Harry's writing has been transformed by his use of the school laptop. His information report on the Eureka Stockade was an outstanding piece — 487 words of detailed, well-structured historical writing that demonstrated accuracy, clear paragraphing, and engaging factual detail well above his year level. His reading is a significant strength, particularly non-fiction and historical texts. Harry's vocabulary and comprehension are advanced for his age.

In HASS, Harry is a standout contributor. His knowledge of Australian and world history enriches class discussions, and Mr Thompson has noted the quality of his questions and connections. Harry's ability to link historical events to broader themes shows sophisticated thinking.

In Mathematics, Harry demonstrates solid conceptual understanding. He benefits from enlarged worksheets with extra space and from explaining his mathematical reasoning verbally, which is always clear and logical.

Harry benefits from his laptop for extended writing, opportunities to present and discuss rather than write by hand, and tasks that connect to his passion for history. He has developed an excellent friendship with Oscar Fitzgerald, and his confidence in sharing his knowledge with the class continues to grow. His self-awareness about his learning needs is remarkable for his age — he is developing genuine self-advocacy skills.`

  insertReport.run(
    studentIds['Harry'], tom.id, 1, 2025, 'progress',
    harryProgress, null, '{}', 0, 1, 'draft',
    JSON.stringify({ English: ['AC9E3LA04', 'AC9E3LY05'], HASS: ['AC9HS3K01', 'AC9HS3K02'], Mathematics: ['AC9M3N04'] })
  )

  console.log('Seeded 4 reports')

  // ============================================================
  // NEW STRATEGIES
  // ============================================================
  const insertStrategy = db.prepare(`
    INSERT INTO strategies (category, strategy, evidence_count, source_teachers, source_students, example_context, teacher_confirmations, first_observed, last_observed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const newStrategies = [
    {
      category: JSON.stringify(['ADHD']),
      strategy: 'Focus card on desk for silent redirection (inattentive type)',
      evidence: 8,
      teachers: ['Ms Liu', 'Mr Thompson'],
      students: ['Noah'],
      context: "A small card with a visual cue (binoculars image) that the teacher taps gently when the student drifts. No verbal redirection needed — no public attention drawn. Works because it's private and doesn't disrupt the student's dignity.",
      confirmations: 5,
    },
    {
      category: JSON.stringify(['ADHD']),
      strategy: 'Mini missions — break tasks into 8-10 minute blocks with check-ins',
      evidence: 10,
      teachers: ['Ms Liu', 'Mr Thompson', 'Ms Patel'],
      students: ['Noah'],
      context: "Instead of 'write a full piece,' give mission 1 (introduction), check in, then mission 2 (first paragraph). Each mini mission feels achievable. A progress tracker where the student colours in a square after each mission adds momentum. Noah completed a full persuasive text using this approach.",
      confirmations: 7,
    },
    {
      category: JSON.stringify(['ADHD']),
      strategy: 'Drawing as processing — let them draw during instruction (they ARE listening)',
      evidence: 6,
      teachers: ['Ms Liu', 'Mr Walker'],
      students: ['Noah'],
      context: "For inattentive ADHD students who draw during lessons, this is often their way of maintaining focus, not disengaging. Test by asking them to repeat what was just said — they usually can. Stopping the drawing may actually reduce their attention.",
      confirmations: 4,
    },
    {
      category: JSON.stringify(['ASD']),
      strategy: 'Explicit labelling of figurative language in texts',
      evidence: 5,
      teachers: ['Ms Liu'],
      students: ['Ava'],
      context: "When using metaphors, idioms, or sarcasm, explicitly flag it: 'This is a metaphor — the author doesn't really mean the sky was crying.' Ava processes language literally and needs the social/figurative layer explained, not assumed.",
      confirmations: 3,
    },
    {
      category: JSON.stringify(['ASD']),
      strategy: 'Special interest as cross-curricular engagement anchor',
      evidence: 8,
      teachers: ['Ms Liu', 'Mr Thompson'],
      students: ['Ava'],
      context: "Ava's train interest connects to almost every subject: maths (timetables, distances), English (information reports on rail), science (forces, friction), HASS (transport history). Offering a special-interest option alongside the standard task is engagement strategy, not accommodation.",
      confirmations: 5,
    },
    {
      category: JSON.stringify(['ADHD', 'ODD']),
      strategy: 'Connection before correction — greet individually, check in before expectations',
      evidence: 12,
      teachers: ["Mr O'Reilly", 'Ms Patel'],
      students: ['Aiden'],
      context: "Always start with relationship: 'Hey mate, how was your morning?' This disarms defences before any learning expectations are placed. For ODD profiles, the relationship IS the intervention. Aiden told his mum 'Mr O'Reilly actually gets me' — that's the foundation.",
      confirmations: 8,
    },
    {
      category: JSON.stringify(['ODD']),
      strategy: 'Choices not commands — offer two limited options instead of directives',
      evidence: 9,
      teachers: ["Mr O'Reilly", 'Ms Patel'],
      students: ['Aiden'],
      context: "'Would you like to start with reading or writing?' instead of 'Open your book.' Even small choices ('Blue pen or black?') give a sense of agency that reduces oppositional responses. Too many choices overwhelm — stick to two.",
      confirmations: 6,
    },
    {
      category: JSON.stringify(['DCD']),
      strategy: 'Laptop as default for extended writing (not a special request)',
      evidence: 9,
      teachers: ["Mr O'Reilly", 'Ms Patel'],
      students: ['Harry'],
      context: "For DCD/dyspraxia, the laptop should be ready on the desk before the lesson starts — not something the student has to ask for. Normalise it: 'Harry uses a laptop like some people use glasses.' His typed output tripled after switching. Touch-typing programme in Term 1 made this functional.",
      confirmations: 6,
    },
    {
      category: JSON.stringify(['DCD']),
      strategy: 'Verbal demonstration of learning as assessment alternative',
      evidence: 6,
      teachers: ["Mr O'Reilly", 'Mr Thompson'],
      students: ['Harry'],
      context: "Offer the option to present verbally, record an audio explanation, or discuss with the teacher instead of writing. Harry's oral language is well above year level — his written output doesn't reflect his understanding. Don't let the motor barrier become a learning barrier.",
      confirmations: 4,
    },
    {
      category: JSON.stringify(['Anxiety']),
      strategy: 'Gradual social exposure — individual → pair → small group',
      evidence: 5,
      teachers: ["Mr O'Reilly", 'Ms Patel'],
      students: ['Sienna'],
      context: "For social anxiety, expand the comfort zone gradually: start with individual work, add a trusted peer (Ruby), then slowly introduce one more student. Never jump straight to whole-class participation. Sienna's writing quality stays high when she's working alone or with Ruby; it drops in larger groups.",
      confirmations: 3,
    },
  ]

  for (const s of newStrategies) {
    insertStrategy.run(
      s.category,
      s.strategy,
      s.evidence,
      JSON.stringify(s.teachers),
      JSON.stringify(s.students),
      s.context,
      s.confirmations,
      '2025-02-10',
      '2025-03-14'
    )
  }

  console.log(`Seeded ${newStrategies.length} new strategies`)

  // ============================================================
  // SUMMARY
  // ============================================================
  console.log('\n✓ Phase 4 seed complete!')
  console.log('  Teachers: +2 (Ms Emma Liu → 3A, Mr Tom O\'Reilly → 3B)')
  console.log('  Students: +16 (8 × 3A, 8 × 3B)')
  console.log('  Lessons: +6 (2 with full transcripts, 4 summary-only)')
  console.log('  Reports: +4 (Aiden, Ava, Noah, Harry)')
  console.log(`  Strategies: +${newStrategies.length}`)
  console.log('  Memory files: 4 (noah_harrison, ava_petrova, aiden_mccarthy, harry_donovan)')
  console.log('\n  Classes with data: 3A, 3B, 3C')

  closeDb()
}

seedPhase4()
