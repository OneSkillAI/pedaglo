import { getDb, closeDb } from './database.js'

function seedPhase2() {
  const db = getDb()

  // Get existing student and teacher IDs
  const students = db.prepare('SELECT id, first_name, last_name FROM students').all()
  const teachers = db.prepare('SELECT id, name FROM teachers').all()

  if (students.length === 0 || teachers.length === 0) {
    console.error('Run the main seed.js first — no students/teachers found.')
    process.exit(1)
  }

  const findStudent = (first) => students.find(s => s.first_name === first)
  const findTeacher = (name) => teachers.find(t => t.name.includes(name))

  const sarah = findTeacher('Sarah Chen')
  const david = findTeacher('David Thompson')

  // Clear existing reports (but keep everything else)
  db.exec('DELETE FROM reports')
  console.log('Cleared existing reports')

  // ============================================================
  // SAMPLE REPORTS
  // ============================================================
  const insertReport = db.prepare(`
    INSERT INTO reports (student_id, teacher_id, term, year, report_type, generated_content, teacher_edited_content, edit_diff, edit_distance_score, prompt_version_used, status, curriculum_summary)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  // ────────────────────────────────────────────────────────────
  // Report 1: Cooper Mitchell — Progress Report (draft, unedited)
  // ────────────────────────────────────────────────────────────
  const cooperProgress = `Cooper continues to develop his skills across all areas of the curriculum with characteristic enthusiasm. His natural curiosity and energy are genuine strengths in the classroom.

In English, Cooper has shown solid growth in his narrative writing this term. He is now consistently including a clear beginning, middle, and end in his stories, and his use of descriptive language is developing well — his recent story about a "volcano-breathing dragon" showed wonderful creative flair. Cooper benefits from visual story planners and the chunked writing approach we've been using, where he plans one paragraph at a time before writing. His reading comprehension continues to strengthen, particularly when he can engage with texts connected to his interests in dinosaurs and natural disasters.

In Mathematics, Cooper demonstrates strong number sense and is confident with addition and subtraction strategies. He particularly enjoys hands-on mathematical tasks and has shown leadership when working with manipulatives in small groups. Cooper sometimes rushes through written tasks, and we continue to encourage him to use his visual checklist to double-check his work before moving on.

Cooper works best with clear, structured expectations and responds well to leadership roles. His role as "materials manager" this term has given him purposeful movement opportunities while building responsibility. He continues to benefit from visual timers and movement breaks, and these accommodations are making a visible difference to his sustained focus during longer tasks.

Areas for continued growth include developing his stamina for extended independent writing tasks and consistently showing his working in mathematics. Cooper is a valued member of our class who brings energy and creativity to everything he does.`

  const cooper = findStudent('Cooper')
  insertReport.run(
    cooper.id, sarah.id, 1, 2025, 'progress',
    cooperProgress, null, '{}', 0, 1, 'draft', '{}'
  )

  // ────────────────────────────────────────────────────────────
  // Report 2: Sophie Williams — Progress Report (edited by teacher)
  // ────────────────────────────────────────────────────────────
  const sophieGenerated = `Sophie has had a productive start to the year and is making steady progress across all areas of the curriculum. She brings a quiet determination to her learning and produces consistently high-quality work.

In English, Sophie's writing is a real strength. Her narrative pieces are well-structured with thoughtful vocabulary choices, and she demonstrates an excellent understanding of punctuation conventions for her year level. Sophie benefits from having advance notice of writing topics so she can mentally prepare her ideas. Her reading fluency is developing well, and she engages most deeply with texts that connect to her interests in art and animals.

In Mathematics, Sophie works carefully and methodically. She shows strong understanding of number patterns and has been particularly successful with our measurement unit this term. Sophie prefers to work independently and produces her best work when she has a clear, predictable routine. She sometimes finds open-ended problem-solving tasks challenging, and we have been supporting her with structured problem-solving frameworks.

Sophie's artistic talents continue to shine across all areas of the curriculum. Her detailed illustrations in our science observation journals have been exceptional, and she often uses drawing as a way to process and demonstrate her understanding.

Sophie thrives with predictable routines, advance warnings of transitions, and clear visual schedules. She has formed a positive working partnership with Lily and continues to develop her confidence in small-group settings. Areas for growth include contributing to class discussions and developing flexibility when plans change unexpectedly.`

  const sophieEdited = `Sophie has had a wonderful start to the year and is making steady progress across all learning areas. She brings a quiet determination and impressive attention to detail to everything she does.

In English, Sophie's writing continues to be a real highlight. Her narrative pieces are beautifully structured with thoughtful vocabulary choices — her recent piece about an enchanted forest was genuinely lovely to read. Sophie demonstrates an excellent understanding of punctuation and grammar conventions well above her year level. She benefits from having advance notice of writing topics, which allows her to organise her thoughts beforehand. Her reading fluency is developing nicely, and she engages most deeply with texts connected to her passions for art and animals.

In Mathematics, Sophie works carefully and methodically, always taking the time to present her work neatly. She shows strong understanding of number patterns and measurement, and was particularly successful during our capacity and volume unit this term. Sophie produces her best work when she has a clear routine and knows what to expect. We have been supporting her with structured frameworks for open-ended problem-solving tasks, and she is gradually building her confidence in these areas.

Sophie's extraordinary artistic ability enriches our whole class. Her detailed scientific illustrations in our observation journals have been exceptional — several are now displayed in the science room. She naturally uses drawing as a way to process and communicate her understanding, which is a real strength.

Sophie thrives with predictable routines, advance notice of transitions, and clear visual schedules. She has formed a lovely working partnership with Lily and is steadily growing in confidence in small-group settings. We are gently encouraging her to share her ideas more in class discussions, where her thoughtful observations always add value when she feels comfortable contributing.`

  const sophieEditDiff = JSON.stringify({
    edit_rate: 0.24,
    additions: [
      'Added specific writing example (enchanted forest piece)',
      'Noted grammar skills above year level',
      'Added specific maths unit (capacity and volume)',
      'Expanded on artistic contributions (displayed in science room)',
      'Softened growth areas with encouraging framing',
    ],
    deletions: [
      'Removed generic "productive start" phrasing',
      'Removed "challenging" language around problem-solving',
    ],
    structural_changes: false,
    word_count_change: 42,
  })

  const sophie = findStudent('Sophie')
  insertReport.run(
    sophie.id, sarah.id, 1, 2025, 'progress',
    sophieGenerated, sophieEdited, sophieEditDiff, 0.24, 1, 'reviewed',
    JSON.stringify({ English: ['AC9E3LE01', 'AC9E3LY02'], Mathematics: ['AC9M3N01', 'AC9M3M01'] })
  )

  // ────────────────────────────────────────────────────────────
  // Report 3: Liam O'Brien — End of Term (finalised)
  // ────────────────────────────────────────────────────────────
  const liamGenerated = `Liam has had an excellent term and continues to impress with his enthusiasm and strong verbal skills. His positive attitude towards learning is a joy to see.

In English, Liam's oral language skills are a significant strength. He contributes thoughtfully to class discussions and can articulate his ideas with clarity and confidence well beyond his years. His reading comprehension is developing well with the support of his word cards and colour overlays. Liam has made particularly pleasing progress in his spelling this term through the multisensory programme we have been using — he responds brilliantly to the kinaesthetic letter-formation activities. His writing shows strong ideas and voice, and we continue to support him with scribing options and speech-to-text tools for longer pieces.

In Science with Mr Thompson, Liam has been a standout contributor during our unit on living things. His curiosity is boundless, and he asks insightful questions that often extend the thinking of the whole class. He demonstrated excellent understanding in our plant growth investigation and presented his findings confidently to the class.

In Mathematics, Liam shows strong conceptual understanding, particularly in geometry and measurement. He benefits from verbal explanations of his mathematical thinking rather than solely written methods, and we encourage him to explain his strategies to peers — which also builds his already strong communication skills.

Liam benefits from one-on-one reading support, multisensory spelling approaches, and the option to demonstrate understanding verbally. His word recognition is improving steadily, and his confidence as a reader continues to grow. Liam is a valued class member whose verbal contributions enrich our discussions every day.`

  const liamEdited = `Liam has had an outstanding term and continues to impress everyone with his enthusiasm, curiosity, and strong verbal communication. His positive attitude towards learning makes him a pleasure to teach.

In English, Liam's oral language skills are truly exceptional. He contributes thoughtfully to class discussions and articulates his ideas with a clarity and confidence remarkable for his age. His reading is progressing well with the support of his word cards and colour overlays — he recently read an entire chapter book independently for the first time, which was a wonderful milestone. Liam has made particularly pleasing progress in spelling this term through our multisensory programme. He responds brilliantly to the kinaesthetic letter-formation activities, and his weekly spelling results have improved significantly. His writing shows strong ideas and a distinctive voice, and he makes excellent use of the speech-to-text tools now available to him.

In Science with Mr Thompson, Liam has been an absolute standout during our Living Things unit. His curiosity is boundless — he asks the kind of insightful questions that extend everyone's thinking. He demonstrated excellent understanding in our plant growth investigation and presented his findings to the class with genuine confidence and enthusiasm.

In Mathematics, Liam shows strong conceptual understanding, particularly in geometry and measurement. He thinks about maths in creative ways and benefits from explaining his strategies verbally. We often use him as a "maths explainer" for peers, which plays to his communication strengths beautifully.

Liam benefits from his one-on-one reading sessions, multisensory spelling approaches, and opportunities to demonstrate understanding through talk. His word recognition has improved markedly this term, and his confidence as a reader is growing every week. Liam is a truly valued member of 3C whose contributions make our classroom discussions richer and more interesting every day.`

  const liamEditDiff = JSON.stringify({
    edit_rate: 0.19,
    additions: [
      'Added specific reading milestone (first chapter book)',
      'Added "maths explainer" role detail',
      'Strengthened positive language throughout',
      'Added specific spelling improvement note',
    ],
    deletions: [
      'Removed hedging language ("rather than solely written")',
    ],
    structural_changes: false,
    word_count_change: 31,
  })

  const liam = findStudent('Liam')
  insertReport.run(
    liam.id, sarah.id, 1, 2025, 'end_of_term',
    liamGenerated, liamEdited, liamEditDiff, 0.19, 1, 'finalised',
    JSON.stringify({ English: ['AC9E3LE01', 'AC9E3LY03'], Science: ['AC9S3U01', 'AC9S3H01'], Mathematics: ['AC9M3SP01'] })
  )

  // ────────────────────────────────────────────────────────────
  // Report 4: Zara Ahmed — Handover Report (finalised)
  // ────────────────────────────────────────────────────────────
  const zaraGenerated = `HANDOVER NOTES — Zara Ahmed (Year 3 → Year 4)

DIAGNOSES: ASD Level 1 + ADHD (Combined Type)
IEP: Yes — updated Term 2, 2025

WHAT WORKS:
Zara has a complex profile requiring a combination of strategies that address both her ASD and ADHD needs. The following have been most effective this year:

- Visual schedule on desk (laminated, with velcro removable items) — essential for transitions
- Movement breaks every 12-15 minutes (shorter than typical ADHD recommendations due to combined profile)
- Advance warnings: minimum 5 minutes before any transition, 24 hours for significant changes
- Fidget tools: her preferred items are the tangle toy and stress ball (kept in desk pouch)
- Social stories for new situations — Priya Patel has a bank of these for Zara
- Noise-cancelling headphones available during independent work
- Chunked instructions: maximum 2 steps at a time, written AND verbal
- Seated near teacher desk, away from high-traffic areas and windows
- Interests: space, planets, coding — use these for engagement anchors

ACADEMIC OVERVIEW:
Zara is academically capable — her understanding often exceeds what she demonstrates in standard assessment conditions. She performs best when she can:
- Work in a quiet corner during tests
- Have extra processing time (typically 25% additional)
- Use her laptop for extended writing
- Demonstrate understanding verbally or through drawings

Her strongest areas are mathematics (particularly patterns and spatial reasoning) and science. Her reading comprehension is solid when she can read at her own pace. Writing remains an area of development — she has strong ideas but finds the physical act of writing and the organisational demands challenging.

SOCIAL-EMOTIONAL:
- Zara has one close friendship (with Mia Chen) and is developing skills for working in small groups
- She can become overwhelmed in loud, unstructured environments — PE and assemblies need careful management
- Private, quiet redirection only — she becomes very distressed with public correction
- She is learning to identify her own emotional state using the Zones of Regulation framework
- When escalated, she needs access to her calm-down space (beanbag corner in the learning support room)

KEY CONTACTS:
- Ms Priya Patel (Learning Support) — meets with Zara twice weekly
- Parents: very engaged, prefer communication via email (mother: fatima.ahmed@email.com)
- External: OT (monthly), Paediatrician (Dr Sarah Lim, quarterly review)

TRANSITION RECOMMENDATIONS:
- Visit new classroom multiple times before Term 1 next year
- Meet new teacher individually (not in a group welcome session)
- Provide photos of new classroom, teacher, and daily schedule before holidays
- Maintain current seating and sensory accommodations
- Continue visual schedule system — do not assume she'll "grow out of it"
- Brief all specialist teachers on her profile before first lessons`

  const zaraEdited = `HANDOVER NOTES — Zara Ahmed (Year 3 → Year 4)

DIAGNOSES: ASD Level 1 + ADHD (Combined Type)
IEP: Yes — updated Term 2, 2025. Copy in student file and on Pedaglo.

WHAT WORKS:
Zara has a complex but well-understood profile. She's made remarkable progress this year, and the following strategies have been carefully refined through trial and observation:

- Visual schedule on desk (laminated, velcro removable items) — this is NON-NEGOTIABLE, do not remove even if she seems to be coping without it
- Movement breaks every 12-15 minutes — she will self-regulate these if given permission to stand/stretch without asking
- Advance warnings: minimum 5 minutes before any transition, ideally 24 hours for significant changes. She handles change MUCH better now than at the start of the year, but still needs preparation
- Fidget tools: tangle toy and stress ball in desk pouch. She also responds well to drawing during listening tasks — this IS her paying attention, not being off-task
- Social stories: Priya has a comprehensive bank. The space-themed ones work best
- Noise-cancelling headphones during independent work — she now puts them on independently, which is great progress
- Chunked instructions: 2 steps max, written AND verbal. She often photographs the whiteboard instructions on her iPad
- Seating: near teacher, away from windows and high-traffic areas. She chose her current spot and it works well

INTERESTS & ENGAGEMENT ANCHORS:
Space, planets, coding, Minecraft, and recently LEGO Technic. These are your way in. If Zara is disengaged, connecting the task to one of these interests almost always works. She built a working Mars rover model in science that was genuinely impressive.

ACADEMIC OVERVIEW:
Zara is academically very capable — often more capable than standard assessments suggest. She performs best when she can:
- Work in a quiet, familiar space during tests
- Have 25% additional processing time
- Use her laptop for extended writing (her typing is now faster than handwriting)
- Demonstrate understanding verbally, through drawings, or through building/making

Strongest areas: mathematics (exceptional with patterns and spatial reasoning — she regularly works at Year 4/5 level), science, and coding/digital technologies. Reading comprehension is solid at her own pace. Writing remains an area of development — brilliant ideas, but the physical and organisational demands are still challenging. Continue with speech-to-text and graphic organisers.

SOCIAL-EMOTIONAL:
- Close friendship with Mia Chen — they work brilliantly together. Also developing a positive connection with Lily Fraser
- Can become overwhelmed in loud, unstructured environments. PE needs careful management (Rachel Adams has a good system now). Assemblies: she sits at the end of the row near the exit
- PRIVATE, QUIET redirection ONLY. She becomes deeply distressed with any public correction. This is the single most important thing to remember
- Using Zones of Regulation framework — she can now identify yellow and red zones independently, which is huge progress
- Calm-down space: beanbag corner in learning support room. She rarely needs it now but knowing it's available matters

KEY CONTACTS:
- Ms Priya Patel (Learning Support) — twice weekly sessions, Priya is the key person for Zara's support
- Parents: exceptionally engaged and supportive. Email preferred (mother: fatima.ahmed@email.com). They're wonderful advocates who will work with you
- External: OT (monthly), Paediatrician Dr Sarah Lim (quarterly review)

TRANSITION RECOMMENDATIONS FOR YEAR 4 TEACHER:
1. Multiple visits to new classroom before end of this year
2. Individual meeting with new teacher (NOT the group welcome session)
3. Photos of new classroom, teacher, timetable, and route to specialist rooms BEFORE holidays
4. Maintain ALL current seating and sensory accommodations — do not start fresh
5. Continue visual schedule system without question
6. Brief ALL specialist teachers on her profile before their first lesson with her
7. Read her Pedaglo memory file — there's a wealth of observation data there
8. Speak with Priya before the first week. She knows Zara's nuances better than anyone`

  const zaraEditDiff = JSON.stringify({
    edit_rate: 0.38,
    additions: [
      'Added emphasis on non-negotiable accommodations',
      'Added self-regulation progress notes',
      'Expanded interests section with recent additions',
      'Added specific academic level details (Year 4/5 maths)',
      'Added assembly seating detail',
      'Added progress notes for Zones of Regulation',
      'Expanded transition recommendations with numbered steps',
      'Added Pedaglo reference for new teacher',
      'Warmer, more personal teacher voice throughout',
    ],
    deletions: [
      'Removed overly clinical phrasing',
    ],
    structural_changes: true,
    word_count_change: 298,
  })

  const zara = findStudent('Zara')
  insertReport.run(
    zara.id, sarah.id, 4, 2025, 'handover',
    zaraGenerated, zaraEdited, zaraEditDiff, 0.38, 1, 'finalised',
    JSON.stringify({
      Mathematics: ['AC9M3N01', 'AC9M3A01', 'AC9M3SP01'],
      Science: ['AC9S3U01', 'AC9S3H01'],
      English: ['AC9E3LE01']
    })
  )

  // ────────────────────────────────────────────────────────────
  // Report 5: Mia Chen — Progress Report (draft)
  // ────────────────────────────────────────────────────────────
  const miaProgress = `Mia continues to be one of our most academically advanced students, and we are working to ensure she is consistently challenged and engaged across all areas of the curriculum.

In English, Mia's creative writing is exceptional. She writes with a sophistication and voice that is well beyond her year level, and her recent narrative "The Library That Remembered Everything" was selected for the school's writing anthology. She reads voraciously and can discuss texts with a critical eye that impresses her teachers. We are extending Mia through the Year 4 reading programme and author study projects that allow her to explore literary techniques in greater depth.

In Mathematics, Mia grasps new concepts quickly and often finishes tasks well ahead of her peers. This term we have introduced extension challenges and open-ended investigations to keep her engaged. She has shown particular aptitude for algebraic thinking and pattern work. We are mindful of ensuring Mia experiences productive struggle and doesn't associate learning only with ease.

In Science, Mia's curiosity and research skills are outstanding. She independently extended our class investigation by designing her own experiment at home, complete with a hypothesis, method, and results table. She is being encouraged to enter the regional science fair next term.

Mia benefits from extension tasks, opportunities for independent research, and connections with like-minded peers. She has developed a positive mentoring relationship with some classmates, which builds her social skills while reinforcing her learning. Areas for growth include developing resilience when tasks don't come easily and accepting that first drafts don't need to be perfect.`

  const mia = findStudent('Mia')
  insertReport.run(
    mia.id, sarah.id, 1, 2025, 'progress',
    miaProgress, null, '{}', 0, 1, 'draft',
    JSON.stringify({ English: ['AC9E3LE01', 'AC9E3LY02', 'AC9E3LY05'], Mathematics: ['AC9M3A01', 'AC9M3N01'], Science: ['AC9S3U01', 'AC9S3H01'] })
  )

  // ────────────────────────────────────────────────────────────
  // Report 6: Riley Nguyen — Progress Report (draft)
  // ────────────────────────────────────────────────────────────
  const rileyProgress = `Riley has made pleasing progress this term, particularly in building her confidence and willingness to attempt new tasks. She is a kind and thoughtful student who puts genuine care into her work.

In English, Riley's writing shows strong attention to detail and careful sentence construction. She has been working on developing her paragraph structure, and her recent information report on koalas was well-organised and clearly written. Riley benefits from having a clear writing framework and knowing exactly what is expected before she begins. Her reading is progressing well, and she particularly enjoys our class novel studies where she can predict and discuss events with a partner before sharing with the wider group.

In Mathematics, Riley works methodically and carefully. She has shown solid understanding of addition and subtraction strategies, and her accuracy is consistently high when she takes her time. Riley is most confident with routine, familiar task types and we are gently building her comfort with unfamiliar problem formats through structured scaffolding.

Riley thrives in a calm, predictable classroom environment with clear expectations. She responds well to private encouragement and specific praise for effort rather than outcome. She has made excellent progress in her willingness to attempt challenging tasks, particularly when she knows it's safe to make mistakes. We continue to use her "brave learning" chart which celebrates times she tries something difficult, regardless of the result.

Areas for continued growth include building independence in selecting strategies when she is unsure, and contributing her ideas in whole-class settings where she often has excellent thoughts to share.`

  const riley = findStudent('Riley')
  insertReport.run(
    riley.id, sarah.id, 1, 2025, 'progress',
    rileyProgress, null, '{}', 0, 1, 'draft',
    JSON.stringify({ English: ['AC9E3LE01', 'AC9E3LY02'], Mathematics: ['AC9M3N01'] })
  )

  console.log('Seeded 6 sample reports')
  console.log('  - Cooper Mitchell: Progress (draft)')
  console.log('  - Sophie Williams: Progress (review, teacher-edited)')
  console.log('  - Liam O\'Brien: End of Term (finalised, teacher-edited)')
  console.log('  - Zara Ahmed: Handover (finalised, teacher-edited)')
  console.log('  - Mia Chen: Progress (draft)')
  console.log('  - Riley Nguyen: Progress (draft)')

  closeDb()
  console.log('\nPhase 2 seed complete!')
}

seedPhase2()
