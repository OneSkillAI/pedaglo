import { getDb, closeDb } from './database.js'

function seedPhase3() {
  const db = getDb()

  // Create strategies table if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS strategies (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      strategy TEXT NOT NULL,
      evidence_count INTEGER DEFAULT 1,
      source_teachers TEXT DEFAULT '[]',
      source_students TEXT DEFAULT '[]',
      example_context TEXT,
      teacher_confirmations INTEGER DEFAULT 0,
      first_observed DATE,
      last_observed DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.exec('DELETE FROM strategies')
  console.log('Cleared existing strategies')

  const insertStrategy = db.prepare(`
    INSERT INTO strategies (category, strategy, evidence_count, source_teachers, source_students, example_context, teacher_confirmations, first_observed, last_observed)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const strategies = [
    // ── ADHD: Focus & Attention ──
    { category: 'ADHD', strategy: 'Visual timers for task focus', evidence: 12, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel', 'Ms Adams'], students: ['Cooper', 'Zara'], context: 'Set a visible timer (5-10 min blocks) so the student can see how long they need to sustain attention. Cooper responds particularly well to the visual countdown.', confirmations: 8 },
    { category: 'ADHD', strategy: 'Chunked instructions, max 2 steps at a time', evidence: 9, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Cooper', 'Zara'], context: 'Give one or two steps, wait for completion, then give the next. Avoids cognitive overload. Essential for Zara who has dual ASD+ADHD profile.', confirmations: 6 },
    { category: 'ADHD', strategy: 'Movement breaks every 15-20 minutes', evidence: 8, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel', 'Ms Adams'], students: ['Cooper', 'Zara'], context: 'Brief physical activity (stretch, walk to water fountain, stand and wiggle) resets attention. Cooper uses his "materials manager" role for purposeful movement.', confirmations: 7 },
    { category: 'ADHD', strategy: 'Fidget tools at desk', evidence: 5, teachers: ['Ms Chen', 'Ms Patel'], students: ['Cooper', 'Zara'], context: 'Quiet fidget bands on chair legs or tactile tools help channel physical energy without disrupting others. Zara prefers tangle toy and stress ball.', confirmations: 4 },
    { category: 'ADHD', strategy: 'Preferential seating near teacher', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Cooper', 'Zara'], context: 'Reduces distractions and allows for quiet, private redirection. Both Cooper and Zara are seated away from windows.', confirmations: 5 },

    // ── ADHD: Engagement ──
    { category: 'ADHD', strategy: 'Leadership roles in group work', evidence: 7, teachers: ['Ms Chen', 'Mr Thompson', 'Mr Walker'], students: ['Cooper'], context: 'Giving a specific role (table captain, materials manager) channels energy productively. Cooper thrives as materials manager.', confirmations: 5 },
    { category: 'ADHD', strategy: 'Interest-based entry points', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson'], students: ['Cooper', 'Zara'], context: 'Connecting lesson content to passions (dinosaurs for Cooper, space for Zara) dramatically increases engagement.', confirmations: 4 },
    { category: 'ADHD', strategy: 'Active response methods (whiteboards, movement)', evidence: 4, teachers: ['Ms Chen', 'Mr Thompson'], students: ['Cooper'], context: 'Mini whiteboards, thumbs up/down, movement-based answers instead of passive listening.', confirmations: 3 },

    // ── ADHD: Transitions ──
    { category: 'ADHD', strategy: 'Advance warning before transitions', evidence: 5, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Cooper', 'Zara'], context: '"In 2 minutes, we\'ll be packing up." Prevents the shock of sudden change.', confirmations: 4 },
    { category: 'ADHD', strategy: 'Transition routines with physical component', evidence: 3, teachers: ['Ms Chen', 'Ms Adams'], students: ['Cooper'], context: '"Stand up, push in your chair, walk to the mat" gives a clear physical sequence.', confirmations: 2 },

    // ── ASD: Routine & Predictability ──
    { category: 'ASD', strategy: 'Written schedule of lesson steps provided upfront', evidence: 9, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Sophie', 'Zara'], context: 'A simple list on the board or printed mini-schedule on desk. Zara\'s laminated visual schedule with velcro items is essential.', confirmations: 7 },
    { category: 'ASD', strategy: 'Advance warning before transitions (5 min minimum)', evidence: 7, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel', 'Ms Adams'], students: ['Sophie', 'Zara'], context: 'Critical for students who struggle with unexpected change. Zara needs minimum 5 minutes, ideally 24 hours for significant changes.', confirmations: 6 },
    { category: 'ASD', strategy: 'Consistent classroom routines', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Sophie', 'Zara'], context: 'Same opening routine each lesson reduces cognitive load of figuring out what\'s expected.', confirmations: 5 },

    // ── ASD: Social & Communication ──
    { category: 'ASD', strategy: 'Explicit invitation to participate', evidence: 5, teachers: ['Ms Chen', 'Ms Patel'], students: ['Sophie'], context: '"Sophie, what do you think about this?" is easier than "Who has an idea?" Direct invitation reduces the social ambiguity.', confirmations: 3 },
    { category: 'ASD', strategy: 'Small group work over whole-class discussion', evidence: 4, teachers: ['Ms Chen', 'Ms Patel'], students: ['Sophie', 'Zara'], context: 'Reduces social overwhelm. Pair with a trusted peer where possible.', confirmations: 3 },

    // ── ASD: Sensory ──
    { category: 'ASD', strategy: 'Quiet private redirection (never public correction)', evidence: 8, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel', 'Ms Adams'], students: ['Sophie', 'Zara'], context: 'Walk over, crouch to eye level, speak quietly. Public correction can trigger shutdown. This is the single most important accommodation for Zara.', confirmations: 7 },
    { category: 'ASD', strategy: 'Noise-cancelling headphones during independent work', evidence: 3, teachers: ['Ms Chen', 'Ms Patel'], students: ['Zara'], context: 'Zara now puts them on independently, which is great progress.', confirmations: 2 },

    // ── Dyslexia: Reading ──
    { category: 'Dyslexia', strategy: 'Visual word cards for key vocabulary', evidence: 7, teachers: ['Ms Chen', 'Ms Patel'], students: ['Liam'], context: 'Pre-teach vocabulary before the lesson with picture-word cards. Liam\'s word recognition is improving steadily with this approach.', confirmations: 5 },
    { category: 'Dyslexia', strategy: 'One-on-one reading conferences', evidence: 6, teachers: ['Ms Chen', 'Ms Patel'], students: ['Liam'], context: 'Brief (5 min) individual reading time where teacher and student read together. Liam recently read a chapter book independently for the first time.', confirmations: 4 },
    { category: 'Dyslexia', strategy: 'Text-to-speech for longer passages', evidence: 4, teachers: ['Ms Chen'], students: ['Liam'], context: 'Allows the student to access content without the reading barrier.', confirmations: 3 },

    // ── Dyslexia: Writing ──
    { category: 'Dyslexia', strategy: 'Word banks and sentence starters', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Liam'], context: 'Reduces the spelling/vocabulary barrier so the student can focus on ideas.', confirmations: 4 },
    { category: 'Dyslexia', strategy: 'Multi-sensory spelling practice', evidence: 3, teachers: ['Ms Patel'], students: ['Liam'], context: 'Writing words in sand trays, magnetic letters, body spelling. Liam responds brilliantly to kinaesthetic letter-formation.', confirmations: 2 },
    { category: 'Dyslexia', strategy: 'Speech-to-text tools for extended writing', evidence: 4, teachers: ['Ms Chen'], students: ['Liam'], context: 'Allows strong ideas and voice to come through without the physical writing barrier.', confirmations: 3 },

    // ── Anxiety ──
    { category: 'Anxiety', strategy: 'Clear, specific instructions (reduce ambiguity)', evidence: 8, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Riley', 'Ethan'], context: '"Write three sentences about your favourite animal" is better than "Write about something you like." Ambiguity increases anxiety.', confirmations: 6 },
    { category: 'Anxiety', strategy: 'Exemplars provided upfront', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Riley'], context: 'Showing what a finished product looks like reduces the fear of "doing it wrong."', confirmations: 5 },
    { category: 'Anxiety', strategy: 'Think-pair-share before whole-class discussion', evidence: 7, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Riley', 'Ethan'], context: 'Rehearsing an answer with a partner first reduces the fear of speaking up.', confirmations: 5 },
    { category: 'Anxiety', strategy: 'No cold-calling — advance notice for sharing', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel', 'Ms Adams'], students: ['Riley', 'Ethan'], context: 'Never put an anxious student on the spot. Always give advance notice or a choice about when to share.', confirmations: 5 },
    { category: 'Anxiety', strategy: 'Specific praise for effort and process', evidence: 5, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: ['Riley'], context: '"I can see you thought really carefully about your word choice" rather than generic "Good job."', confirmations: 4 },
    { category: 'Anxiety', strategy: 'Private check-ins', evidence: 5, teachers: ['Ms Chen', 'Ms Patel'], students: ['Riley', 'Ethan'], context: 'Quick, quiet "How are you going?" without drawing attention.', confirmations: 3 },

    // ── Gifted ──
    { category: 'Gifted', strategy: 'Open-ended extension tasks', evidence: 6, teachers: ['Ms Chen', 'Mr Thompson'], students: ['Mia'], context: 'After completing the core task, a challenge question that requires deeper thinking. Mia thrives with these.', confirmations: 4 },
    { category: 'Gifted', strategy: 'Independent research projects', evidence: 4, teachers: ['Ms Chen', 'Mr Thompson'], students: ['Mia'], context: 'Self-directed investigation on a topic of interest. Mia independently designed her own science experiment.', confirmations: 3 },
    { category: 'Gifted', strategy: 'Choice and autonomy in demonstrating learning', evidence: 5, teachers: ['Ms Chen', 'Mr Thompson'], students: ['Mia'], context: 'Letting the student choose HOW to demonstrate learning (write, draw, present, build) increases investment.', confirmations: 3 },

    // ── Selective Mutism ──
    { category: 'Selective Mutism', strategy: 'Non-verbal response options', evidence: 5, teachers: ['Ms Chen', 'Ms Patel'], students: ['Ethan'], context: 'Pointing, thumbs up/down, written answers, nodding. Never pressure verbal responses.', confirmations: 4 },
    { category: 'Selective Mutism', strategy: 'Communication through a trusted peer', evidence: 3, teachers: ['Ms Chen'], students: ['Ethan'], context: 'Ethan will sometimes whisper to a friend who then shares with the class. This is progress, not avoidance.', confirmations: 2 },
    { category: 'Selective Mutism', strategy: 'Gradual exposure in safe settings', evidence: 2, teachers: ['Ms Patel'], students: ['Ethan'], context: 'Start with one-on-one with teacher, then small group, then potentially larger group over time.', confirmations: 1 },

    // ── General ──
    { category: 'General', strategy: 'Strengths-based language in all feedback', evidence: 10, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel', 'Mr Walker', 'Ms Adams'], students: [], context: 'School-wide commitment to framing observations through what students CAN do, not deficits.', confirmations: 9 },
    { category: 'General', strategy: 'Visual supports for all instructions', evidence: 8, teachers: ['Ms Chen', 'Mr Thompson', 'Ms Patel'], students: [], context: 'Benefits ALL students, not just those with diagnoses. Written + visual + verbal for every key instruction.', confirmations: 6 },
  ]

  for (const s of strategies) {
    insertStrategy.run(
      s.category,
      s.strategy,
      s.evidence,
      JSON.stringify(s.teachers),
      JSON.stringify(s.students),
      s.context,
      s.confirmations,
      '2025-02-03',
      '2025-03-21'
    )
  }

  console.log(`Seeded ${strategies.length} strategies`)
  closeDb()
  console.log('Phase 3 seed complete!')
}

seedPhase3()
