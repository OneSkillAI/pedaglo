# Pedaglo — Prototype Web App

## Project Overview

Build a prototype web application for an international private school in Queensland, Australia. The app helps teachers by automatically processing lesson transcripts (from streamed/recorded lessons on Zoom/Teams) and generating curriculum-aligned reports, student profiles, and teaching insights — with minimal teacher effort.

**Core philosophy: Teachers do ZERO extra work. The app observes what's already happening and produces all the paperwork.**

The school has a significant neurodiverse student population. Teachers stream all lessons. The app ingests lesson transcripts and does the rest.

This project uses several key methodologies:
- **Superpowers skill** (https://github.com/obra/superpowers) — for high-quality Claude Code development practices
- **Taste skill** (https://github.com/Leonxlnx/taste-skill) — for ensuring the UI and code quality meets a high standard
- **Auto-research methodology** (https://github.com/karpathy/autoresearch) — for self-improving AI prompts based on teacher feedback

Please read and install all three of these before beginning development. Use their principles throughout the build.

---

## Tech Stack

- **Frontend:** React (Vite) with Tailwind CSS for styling
- **Backend:** Node.js with Express
- **Database:** SQLite (via better-sqlite3) for the prototype — simple, no setup required
- **AI:** Google Gemini API (gemini-2.5-flash-lite) for transcript processing and report generation
- **No authentication required** — this is a prototype/demo

---

## Memory Management System

The app should use a markdown-based memory system for persistent context that improves over time. This is separate from the database — it's the AI's "institutional knowledge" that gets refined.

### Memory Files (stored in `/server/memory/`)

**`/server/memory/school-context.md`**
- School-wide context: teaching philosophy, values, terminology preferences, reporting conventions
- Updated by admin, referenced by AI when generating reports or suggestions
- Example content: "This school uses strengths-based language in all parent communications. Avoid deficit framing. Instead of 'Riley struggles with focus', say 'Riley is developing his concentration skills and responds well to structured breaks.'"

**`/server/memory/student-insights/{student_id}.md`**
- Per-student accumulated knowledge that goes beyond structured database fields
- Free-form observations, patterns noticed across terms, nuanced context
- Auto-updated when transcripts are processed — AI appends new insights
- Teachers can also add manual notes here
- Example: "Cooper (Year 3): Over Terms 1-2, three different teachers have independently noted that Cooper engages much better when given a leadership role. Ms Chen found that making him 'table captain' during group maths transformed his participation. He tends to shut down when corrected publicly but responds well to quiet, private redirection. His interest in dinosaurs can be leveraged across subjects — Mr Thompson used dinosaur extinction as an entry point for a science lesson on ecosystems and Cooper was the most engaged student in the class."

**`/server/memory/prompt-versions/`**
- Stores versioned copies of all AI prompts (transcript processing, report generation, lesson review)
- Each version is timestamped with its eval score
- The auto-research system reads and writes these files
- Example: `transcript-processing-v1.md`, `transcript-processing-v2.md`, etc.

**`/server/memory/prompt-changelog.md`**
- Running log of all prompt changes, what was changed, why, and the eval score before/after
- Human-readable history of how the AI's "skills" have improved

**`/server/memory/teaching-strategies.md`**
- School-wide accumulated knowledge of what teaching strategies work
- Auto-populated from transcript analysis across all teachers and students
- Organised by diagnosis/learning style, then by strategy with evidence count
- Example:
  ```
  ## ADHD
  - Visual timers for task focus (noted effective 12 times across 4 teachers)
  - Movement breaks every 20 mins (noted effective 8 times)
  - Chunked instructions, max 2 steps at a time (noted effective 6 times)
  
  ## ASD (Level 1)
  - Written schedule of lesson steps provided upfront (noted effective 9 times)
  - Advance warning before transitions (noted effective 7 times)
  - Quiet private redirection rather than public correction (noted effective 5 times)
  ```

### How Memory Gets Updated

- **After transcript processing:** AI reads relevant student memory files, processes the transcript, then appends any new insights back to the memory files. Also updates `teaching-strategies.md` if new effective strategies were observed.
- **After report editing:** When a teacher edits an AI-generated report, the diff is captured and fed into the auto-research system as eval data (more on this below).
- **Manual updates:** Teachers and admin can edit any memory file directly through the UI.

---

## Auto-Research: Self-Improving AI Prompts

This is based on Andrej Karpathy's auto-research methodology. The core idea: the AI prompts used for transcript processing, report generation, and lesson review should get better over time based on measurable feedback.

### How It Works

**The thing being improved:** The AI prompt templates (stored as markdown in `/server/memory/prompt-versions/`)

**The eval metric:** Teacher edit distance on generated reports. When the AI generates a report and a teacher edits it, we measure:
1. **Edit rate** — what percentage of the generated text did the teacher change? (lower is better)
2. **Structural changes** — did the teacher reorganise sections, or just tweak wording? (structural changes = bigger prompt issue)
3. **Addition rate** — how much did the teacher ADD that the AI missed? (indicates gaps in what the prompt asks for)
4. **Deletion rate** — how much did the teacher DELETE? (indicates the AI is generating fluff or wrong content)
5. **Sentiment preservation** — did the teacher change the tone? (indicates the prompt's tone guidance needs work)

**The feedback loop:**
1. AI generates a report using the current prompt version
2. Teacher reviews and edits the report
3. System captures the diff between generated and edited versions
4. Every N reports (configurable, default 10), the system runs an auto-research cycle:
   a. Collects all recent diffs and teacher edits
   b. Analyses patterns: "Teachers consistently delete the opening sentence", "Teachers always add more specific activity references", "Teachers soften language around behavioural observations"
   c. Generates a new prompt version that addresses these patterns
   d. Scores the new version against the eval metrics from a holdout set of previous reports
   e. If the new version scores better, it becomes the active prompt. If not, it's logged but not deployed.
5. All of this is logged in `prompt-changelog.md`

### Implementation

Create an `/server/services/auto-research.js` service that:

```javascript
// Pseudocode for the auto-research cycle
async function runAutoResearchCycle(promptType) {
  // 1. Get current prompt version
  const currentPrompt = await getActivePrompt(promptType);
  
  // 2. Collect recent teacher edits (diffs)
  const recentEdits = await getRecentEdits(promptType, limit=10);
  
  // 3. Analyse edit patterns using Gemini
  const patterns = await analyseEditPatterns(recentEdits);
  
  // 4. Generate improved prompt
  const newPrompt = await generateImprovedPrompt(currentPrompt, patterns);
  
  // 5. Test new prompt against holdout set
  const evalScore = await evaluatePrompt(newPrompt, holdoutSet);
  const currentScore = await evaluatePrompt(currentPrompt, holdoutSet);
  
  // 6. If better, deploy. If not, log and keep current.
  if (evalScore > currentScore) {
    await deployNewPrompt(promptType, newPrompt, evalScore);
    await logChange(promptType, currentPrompt, newPrompt, evalScore, patterns);
  } else {
    await logAttempt(promptType, newPrompt, evalScore, 'not_deployed');
  }
}
```

### Auto-Research Dashboard Page

Add a page in the app (accessible to admin) that shows:
- Current active prompt version for each prompt type
- Eval score history over time (line chart)
- Recent teacher edit patterns detected
- Prompt changelog
- Manual trigger to run an auto-research cycle
- Ability to roll back to a previous prompt version

---

## Lesson Review & Struggle Detection (New Feature)

After a transcript is processed, the app should generate a **Lesson Review** that analyses the lesson from each student's perspective based on their profile.

### What the Lesson Review Does

For each student in the class, the AI considers:
- Their diagnosed conditions and known challenges
- Their learning preferences (visual/auditory/kinesthetic/reading-writing)
- Their known engagement patterns and triggers
- Their effective strategies from memory files

Then it produces:

**Per-student assessment:**
- **Likely experience:** "Based on Riley's ADHD profile and preference for movement-based learning, the 25-minute seated writing task may have been challenging. The transcript shows the teacher redirected Riley twice during this segment."
- **Engagement prediction:** High / Medium / Low / Concern — based on how well the lesson format matched this student's needs
- **Evidence from transcript:** Direct references to moments where the student was mentioned, redirected, praised, or struggled

**Lesson-wide suggestions:**
- "3 students with attention difficulties may have struggled during the extended independent writing block (minutes 15-40). Consider breaking this into 2x12-minute blocks with a movement break."
- "The hands-on fraction activity (minutes 5-15) aligned well with the learning preferences of 6 out of 8 students. This format could be extended to other maths concepts."
- "Sophie (ASD) was not mentioned in the transcript during the group discussion segment. She typically needs explicit invitation to participate rather than open-floor discussion."

**Differentiation scorecard:**
- How many students' learning preferences were addressed in this lesson?
- Were accommodations for diagnosed conditions reflected in the teaching?
- Which students may have been "invisible" (not mentioned, not engaged)?

### UI for Lesson Review

This should appear as a tab or section on the processed lesson page. Use a card layout:
- Traffic light indicators per student (green = lesson suited them well, amber = some challenges likely, red = significant mismatch with their needs)
- Expandable cards with the detailed assessment and suggestions
- An overall "Lesson Inclusivity Score" that gives the teacher quick feedback
- Actionable suggestions that are specific and practical, not generic

**CRITICAL: Frame this supportively, not critically.** The tone should be "here's how to make a great lesson even better for specific students" not "here's what you did wrong." Teachers will reject the tool immediately if it feels like surveillance or judgment. Use language like "Consider..." and "Sophie typically responds well to..." rather than "You should have..." or "This lesson failed to..."

---

## Data Model

### School
- id, name, state (default: "QLD"), curriculum_framework

### Teachers
- id, name, email, role (e.g. "Classroom Teacher", "Specialist - Music", "Learning Support"), year_levels (JSON array), subjects (JSON array)

### Students
- id, first_name, last_name, year_level, class_group
- diagnoses (JSON array — e.g. ["ADHD", "ASD", "Dyslexia", "Anxiety"])
- accommodations (text — formal accommodations from IEPs/medical)
- learning_preferences (JSON — auto-built over time from transcript analysis, e.g. {"visual": true, "needs_movement_breaks": true, "responds_to": ["visual timers", "chunked instructions"]})
- engagement_patterns (JSON — auto-built, e.g. {"best_time": "morning", "struggles_with": "transitions", "motivators": ["dinosaurs", "building"]})
- effective_strategies (JSON array — auto-extracted from transcripts, e.g. ["one-on-one reading works well", "number line helps with multiplication"])
- notes (text — any additional context)
- created_at, updated_at

### Lessons
- id, teacher_id, date, period_or_time, subject, year_level, class_group
- raw_transcript (text — the full lesson transcript)
- ai_summary (text — AI-generated summary of what was taught)
- topics_covered (JSON array)
- curriculum_outcomes_addressed (JSON array of outcome codes)
- differentiation_notes (text — AI-extracted notes on how teaching was adapted)
- lesson_review (JSON — the per-student struggle detection and suggestions)
- inclusivity_score (float — 0 to 1)
- created_at

### StudentLessonEntries
- id, lesson_id, student_id
- was_mentioned (boolean — was this student specifically mentioned in transcript)
- activities (text — what this student specifically did, if mentioned)
- engagement_notes (text — any engagement observations AI extracted)
- strategies_used (text — any specific strategies mentioned for this student)
- curriculum_outcomes (JSON array — outcomes relevant to this student's activities)
- predicted_experience (text — from lesson review analysis)
- engagement_prediction (enum: "high", "medium", "low", "concern")
- ai_extracted (boolean — true if this was auto-generated from transcript)

### CurriculumOutcomes
- id, kla (Key Learning Area — e.g. "English", "Mathematics", "Science")
- year_level
- outcome_code (e.g. "AC9E3LA01")
- outcome_description (text)
- strand (text — sub-area within the KLA)

### Reports
- id, student_id, teacher_id, term, year, report_type ("progress" | "end_of_term" | "handover")
- generated_content (text — AI-generated draft)
- teacher_edited_content (text — after teacher review/edits)
- edit_diff (JSON — structured diff between generated and edited, used by auto-research)
- edit_distance_score (float — how much was changed, 0 = no changes, 1 = completely rewritten)
- prompt_version_used (string — which prompt version generated this report)
- status ("draft" | "reviewed" | "finalised")
- curriculum_summary (JSON — summary of outcomes achieved)
- created_at, updated_at

### PromptVersions
- id, prompt_type ("transcript_processing" | "report_generation" | "lesson_review")
- version_number (int)
- prompt_content (text)
- eval_score (float)
- is_active (boolean)
- created_at
- change_notes (text — what was changed and why)

---

## QLD Curriculum

For the prototype, seed the database with Australian Curriculum v9 outcomes for QLD across the main KLAs (English, Mathematics, Science, HASS, The Arts, HPE, Technologies) for Years 1-6. You can use representative sample outcomes — doesn't need to be exhaustive for the prototype but should have enough to demonstrate meaningful mapping (at least 10-15 outcomes per KLA per year level for the core subjects of English, Maths, and Science).

---

## Key Features & Pages

### 1. Dashboard (Home)
- Overview cards: total students, total teachers, lessons processed this week/term, reports pending review
- Recent activity feed showing latest processed transcripts
- Alerts: "5 students have no lesson data this week", "Term reports due in 2 weeks", "3 reports ready for review"
- Quick actions: Process Transcript, Generate Reports, View Students
- Auto-research status indicator: current prompt versions and eval scores

### 2. Student Profiles
- **List view:** Searchable/filterable list of all students. Filter by year level, class group, diagnosis, or teacher.
- **Profile view:** Single student page showing:
  - Basic info and diagnoses at the top
  - **"What Works" panel** — auto-populated strategies extracted from transcripts and memory files. e.g. "Visual timers help with focus (noted 4 times)", "Responds well to one-on-one reading (Ms Chen, Term 2)". This is the killer feature — institutional knowledge that builds itself.
  - **Learning preferences** — auto-built from patterns. Visual/auditory/kinesthetic indicators, best times of day, triggers, motivators.
  - **Curriculum progress** — visual representation of which outcomes have been addressed, how frequently, across all subjects. Show gaps clearly.
  - **Engagement timeline** — simple chart showing engagement predictions over time across lessons.
  - **Activity history** — chronological list of all logged activities across all teachers/lessons.
  - **Teacher observations** — compiled from all teachers, not just the class teacher.
  - **Memory file viewer** — show the student's markdown memory file, editable by teachers.
  - Everything on this page is auto-generated from transcript processing. The teacher can add manual notes if they want but never has to.

### 3. Teacher Profiles
- List of teachers with their classes and subjects
- Per-teacher view showing: their classes, recent lessons processed, curriculum coverage across their classes, any flagged students

### 4. Transcript Processing (Core Feature)
- **Input:** Large text area to paste a lesson transcript. Also fields for: teacher (dropdown), date, period/time, subject (dropdown), year level, class group.
- **Process button** that sends the transcript to Gemini AI.
- **AI Processing Pipeline** (the prompt for this is stored in `/server/memory/prompt-versions/` and improves over time via auto-research):
  1. **Summarise** the lesson — what was taught, key activities, how long things took
  2. **Extract student mentions** — find every instance where a student is mentioned by name, what was said about them or to them, infer what they were doing
  3. **Map to curriculum** — identify which QLD curriculum outcomes were addressed in this lesson
  4. **Per-student mapping** — where students were doing different things (differentiation), map each student's activities to specific outcomes
  5. **Extract teaching strategies** — identify any adaptations, accommodations, or strategies the teacher used for specific students
  6. **Extract engagement observations** — any comments about student behaviour, focus, participation
  7. **Identify effective strategies** — when the teacher notes something worked well for a student, flag it
  8. **Lesson review & struggle detection** — for each student in the class, assess how well the lesson matched their learning profile
- **Output:** Show the processed results in a clean tabbed UI:
  - **Summary tab:** Lesson summary card, curriculum outcomes addressed, differentiation notes
  - **Students tab:** Per-student breakdown (only for students specifically mentioned) with activities, engagement, strategies
  - **Lesson Review tab:** The struggle detection analysis — traffic light indicators per student, suggestions for improvement, inclusivity score
  - **Raw data tab:** Full JSON output for debugging
- Teacher can review, edit, approve, or reject any of the AI-extracted data before it saves
- **On approve:** Data saves to database, student memory files auto-update, teaching strategies memory file updates

### 5. Report Generation
- Select: student(s), report type (progress / end-of-term / handover), term, year
- **Batch generate** — select an entire class and generate all reports at once
- AI generates report drafts based on ALL lesson data for that student across the selected period, from ALL teachers. AI also reads the student's memory file for additional context.
- **Report content should include:**
  - Overall progress summary
  - Per-KLA breakdown with specific activities and outcomes
  - Social and engagement observations
  - Effective strategies and recommendations for continued support
  - For neurodiverse students: specific notes on what accommodations worked, how the student engaged, personalised observations
  - For handover reports: comprehensive "here's what the next teacher needs to know" including strategies, triggers, strengths, areas for growth
- **Report editing UI:** Show the generated draft in an editable rich text area. Teacher can tweak wording, add personal comments, adjust tone.
- **On save:** System captures the diff between generated and edited versions. This diff is stored and used by the auto-research system to improve future report generation.
- **Status workflow:** Draft → Reviewed → Finalised
- **Export:** Generate a downloadable PDF of finalised reports
- Show which prompt version was used to generate each report

### 6. Curriculum Coverage View
- **Whole school view:** Heatmap or grid showing curriculum outcome coverage by year level and KLA. Green = well covered, yellow = some coverage, red = gaps.
- **Per-class view:** Which outcomes have been addressed in this class this term?
- **Per-student view:** Which outcomes has this individual student been exposed to? Where are the gaps?
- This gives leadership and curriculum coordinators instant visibility without anyone doing any extra data entry.

### 7. Class Insights
- Per-class view showing:
  - All students in the class with quick engagement indicators
  - Which students haven't been individually mentioned in transcripts recently (might be "invisible" kids who need attention)
  - Common strategies being used across the class
  - Curriculum gaps for the class as a whole
  - Differentiation summary — which students are working above/below/at year level

### 8. Auto-Research Dashboard (Admin)
- Current active prompt version for each prompt type (transcript processing, report generation, lesson review)
- Eval score history over time (line chart showing improvement)
- Recent teacher edit patterns detected by the system
- Full prompt changelog with before/after diffs
- Manual trigger button to run an auto-research cycle
- Ability to roll back to any previous prompt version
- Stats: total reports generated, total teacher edits captured, average edit distance over time

### 9. Teaching Strategies Library
- Auto-populated from the `teaching-strategies.md` memory file
- Browseable by diagnosis type, learning style, or subject area
- Shows evidence count for each strategy (how many times it's been observed as effective)
- Teachers can upvote/confirm strategies or add their own
- This becomes a living, evidence-based resource for the whole school

### 10. Admin / School Settings
- Manage teachers and students (CRUD)
- Import students via CSV
- Configure term dates
- Configure subjects and year levels offered
- Edit school-wide memory file (school context, values, terminology preferences)
- Manage prompt versions and auto-research settings

---

## AI Prompt Design

### Transcript Processing Prompt

The initial version of this prompt is stored in `/server/memory/prompt-versions/transcript-processing-v1.md`. It will be improved over time by the auto-research system. Here's the starting version:

```
You are an expert Australian educator analysing a lesson transcript from a Queensland international school.

CONTEXT:
- Teacher: {teacher_name} ({subject}, Year {year_level}, {class_group})
- Date: {date}
- Students in this class: {student_list_with_names}

SCHOOL CONTEXT:
{contents of school-context.md memory file}

KNOWN STUDENT PROFILES:
{For each student, include: name, diagnoses, known learning preferences, known effective strategies, plus relevant excerpts from their memory file}

TRANSCRIPT:
{raw_transcript}

TASK: Analyse this transcript and return a JSON response with the following structure:

{
  "lesson_summary": "2-3 sentence summary of what was taught and key activities",
  "topics_covered": ["topic1", "topic2"],
  "estimated_duration_minutes": 45,
  "curriculum_outcomes": [
    {"code": "AC9E3LA01", "description": "...", "confidence": "high|medium|low"}
  ],
  "differentiation_notes": "Description of how teaching was adapted for different learners",
  "student_mentions": [
    {
      "student_name": "...",
      "activities": "What this student was specifically doing",
      "engagement": "Any observations about their engagement/behaviour",
      "strategies_used": "Any specific strategies used for this student",
      "effective_strategy_flag": true/false,
      "strategy_detail": "If flagged, what worked and why",
      "individual_outcomes": [{"code": "...", "description": "..."}],
      "sentiment": "positive|neutral|concern"
    }
  ],
  "class_engagement": "Overall class engagement observations",
  "suggested_profile_updates": [
    {
      "student_name": "...",
      "update_type": "strategy|preference|engagement_pattern",
      "detail": "..."
    }
  ],
  "lesson_review": {
    "per_student": [
      {
        "student_name": "...",
        "predicted_experience": "Based on this student's profile, how they likely experienced this lesson",
        "engagement_prediction": "high|medium|low|concern",
        "evidence": "References from the transcript supporting this assessment",
        "was_mentioned": true/false,
        "accessibility_match": "How well the lesson format matched their learning needs"
      }
    ],
    "suggestions": [
      {
        "suggestion": "Specific, actionable suggestion for improving inclusivity",
        "affected_students": ["name1", "name2"],
        "rationale": "Why this would help these specific students",
        "priority": "high|medium|low"
      }
    ],
    "inclusivity_score": 0.75,
    "strengths": ["What the teacher did well for diverse learners"],
    "invisible_students": ["Students not mentioned who may need more direct engagement"]
  }
}

IMPORTANT RULES:
- Only include students who were specifically mentioned or addressed in the transcript under student_mentions
- Include ALL enrolled students under lesson_review.per_student, even those not mentioned
- Map to Australian Curriculum v9 (QLD) outcome codes
- Be conservative with curriculum mapping — only map outcomes you're confident were addressed
- When extracting strategies, focus on what WORKED, not just what was attempted
- Flag any concerns (disengagement, distress, behavioural issues) sensitively
- Use Australian English spelling and terminology
- Frame all lesson review suggestions supportively — "Consider..." not "You should..."
- Reference student memory file insights where relevant
- NEVER fabricate transcript content — only reference what's actually in the transcript
```

### Report Generation Prompt

Stored in `/server/memory/prompt-versions/report-generation-v1.md`:

```
You are an expert Australian educator writing a {report_type} report for a student at a Queensland international school.

SCHOOL CONTEXT:
{contents of school-context.md memory file}

STUDENT PROFILE:
- Name: {first_name} {last_name}
- Year Level: {year_level}
- Diagnoses: {diagnoses}
- Known Learning Preferences: {learning_preferences}
- Known Effective Strategies: {effective_strategies}

STUDENT MEMORY FILE:
{contents of student's memory .md file}

PERIOD: Term {term}, {year}

LESSON DATA FOR THIS STUDENT:
{All StudentLessonEntries for this period, grouped by subject, including activities, engagement notes, strategies used, curriculum outcomes}

CURRICULUM OUTCOMES ADDRESSED:
{Summary of all outcomes this student has been exposed to, with frequency}

CURRICULUM GAPS:
{Outcomes for this year level that have NOT been addressed}

TASK: Write a {report_type} report following these guidelines:

For PROGRESS reports:
- Warm, encouraging tone suitable for parents
- Organised by KLA (subject area)
- Reference specific activities and achievements from the lesson data
- Note areas of growth and areas for continued development
- Include personalised observations that show the teacher knows this child
- For neurodiverse students, frame accommodations positively (what's working, how they're thriving)
- Draw on the student memory file for deeper personalisation
- 300-500 words total

For END OF TERM reports:
- More comprehensive than progress reports
- Include social and emotional development alongside academics
- Reference specific moments from lessons that demonstrate growth
- 500-800 words total

For HANDOVER reports:
- Written for the receiving teacher, not parents
- Direct and practical — what does the next teacher NEED to know
- Include: effective strategies, triggers to avoid, learning strengths, academic level, social dynamics, what motivates this student
- Be specific — "Riley responds well to being given a leadership role in group work" not "Riley works well with others sometimes"
- Draw heavily on the student memory file
- 400-600 words total

IMPORTANT:
- Use Australian English
- Reference actual activities from the lesson data, not generic statements
- Never fabricate activities or achievements that aren't in the data
- If data is limited, say so honestly rather than padding
- Preserve exact KLA names and curriculum terminology
- Follow the school context guidelines for tone and language
```

### Lesson Review Prompt

Stored in `/server/memory/prompt-versions/lesson-review-v1.md`:

```
You are a supportive, expert educational consultant reviewing a lesson for inclusivity and engagement across diverse learners at a Queensland international school.

SCHOOL CONTEXT:
{contents of school-context.md memory file}

LESSON SUMMARY:
{ai_summary from transcript processing}

FULL TRANSCRIPT:
{raw_transcript}

CLASS LIST WITH PROFILES:
{For each student: name, diagnoses, learning preferences, effective strategies, engagement patterns, relevant memory file excerpts}

KNOWN TEACHING STRATEGIES:
{relevant sections from teaching-strategies.md}

TASK: For each student in the class, assess how well this lesson suited their individual needs. Return JSON:

{
  "overall_assessment": "Brief overall impression of the lesson's inclusivity",
  "inclusivity_score": 0.75,
  "strengths": [
    "Specific things the teacher did that worked well for diverse learners"
  ],
  "per_student": [
    {
      "student_name": "...",
      "engagement_prediction": "high|medium|low|concern",
      "likely_experience": "2-3 sentences on how this student probably experienced the lesson, based on their profile",
      "evidence": "Specific moments from the transcript that support this assessment",
      "what_worked": "Aspects of the lesson that suited this student",
      "potential_challenges": "Aspects that may have been difficult for this student",
      "suggestions": ["Specific, actionable ideas for this student"]
    }
  ],
  "lesson_suggestions": [
    {
      "suggestion": "A specific, practical change that could improve this lesson for multiple students",
      "affected_students": ["name1", "name2"],
      "rationale": "Why this would help",
      "priority": "high|medium|low",
      "example": "A concrete example of how to implement this"
    }
  ],
  "invisible_students": {
    "students": ["Students who were never individually addressed"],
    "note": "Supportive framing of why this matters and gentle suggestions"
  }
}

CRITICAL TONE GUIDANCE:
- You are a supportive colleague, not an inspector
- Frame everything as "building on strengths" not "fixing problems"
- Use "Consider..." and "You might try..." not "You should..." or "You failed to..."
- Acknowledge that teaching a diverse class is genuinely difficult
- Be specific and practical — vague suggestions are useless
- If the lesson was great for most students, say so! Don't manufacture concerns
- Reference evidence from the transcript, not assumptions
```

---

## Sample Data for Demo

Seed the database with realistic demo data so the app looks populated when shown:

### Teachers (4-5)
- Ms Sarah Chen — Year 3 classroom teacher, also teaches English and Maths
- Mr David Thompson — Year 3/4 Science and HASS specialist
- Ms Priya Patel — Learning Support / Special Education
- Mr James Walker — Music and Arts specialist
- Ms Rachel Adams — HPE teacher

### Students (8-10 in a Year 3 class)
Create a diverse class including:
- 2-3 neurotypical students
- 1 student with ADHD
- 1 student with ASD (Level 1)
- 1 student with dyslexia
- 1 student with anxiety
- 1 student who is gifted
- 1 student with ASD + ADHD (dual diagnosis)
Give them realistic Australian first names. Include pre-populated learning preferences and effective strategies for several students. Create memory files for at least 3-4 students with rich, realistic accumulated observations.

### Sample Transcript
Include 1-2 pre-loaded sample transcripts that demonstrate the concept well. The transcript should:
- Be realistic — how a teacher actually talks during a lesson (casual, with student names, redirections, praise, instructions)
- Mention several students by name in different contexts
- Show differentiation happening naturally (e.g. "OK everyone, keep working on your paragraphs. Liam, come sit with me and we'll work on your sentences together with the word cards.")
- Include at least one moment where a strategy is noted as working (e.g. "Sophie, the timer's on — you've got 5 minutes. [later] Great focus Sophie, see what you can do when you break it into chunks?")
- Include moments where some students aren't mentioned at all (to demonstrate invisible student detection)
- Be about 1500-2000 words (roughly a 20-minute lesson segment)

### Sample Reports
Pre-generate 2-3 sample reports so the output quality can be seen immediately.

### Sample Prompt Versions
Seed with v1 of each prompt type. Create a fake v0 with a slightly lower eval score so the auto-research dashboard has something to show.

---

## UI/UX Guidelines

- **Clean, professional, modern.** This needs to look like a real product, not a hackathon project. Think: clean whites, subtle greys, a calm blue accent colour. Education software should feel calm, not busy.
- **Minimal clicks.** Every interaction should be as few steps as possible.
- **Cards and panels over tables** where possible — more visual, easier to scan.
- **The student profile page is the showpiece.** Make it beautiful and information-rich without feeling cluttered. Use progressive disclosure — show the summary, let people drill into detail.
- **The "What Works" panel on student profiles** should be visually prominent and feel like the most valuable thing on the page. Use a distinct background colour or card style.
- **The Lesson Review** should use traffic light colours (green/amber/red) for per-student indicators but never feel punitive. The overall vibe should be helpful, not judgmental.
- **Mobile responsive** — teachers will check this on their phones.
- **Loading states matter** — transcript processing and report generation will take time. Show clear progress indicators with friendly messaging ("Analysing lesson transcript...", "Mapping to QLD curriculum...", "Building student insights...", "Reviewing lesson for your students...").
- **Use a sidebar navigation** with clear icons and labels.
- **The auto-research dashboard** can be more technical/data-heavy — it's for admin, not teachers.

---

## Environment Variables Needed

```
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
```

---

## Project Structure

```
/pedaglo
├── /client                     (React frontend via Vite)
│   ├── /src
│   │   ├── /components
│   │   ├── /pages
│   │   ├── /hooks
│   │   ├── /utils
│   │   └── App.jsx
│   └── package.json
├── /server                     (Node.js/Express backend)
│   ├── /routes
│   ├── /services
│   │   ├── transcript-processor.js
│   │   ├── report-generator.js
│   │   ├── lesson-reviewer.js
│   │   ├── auto-research.js
│   │   └── memory-manager.js
│   ├── /db
│   │   ├── schema.sql
│   │   ├── seed.js
│   │   └── database.js
│   ├── /memory                 (markdown-based memory system)
│   │   ├── school-context.md
│   │   ├── teaching-strategies.md
│   │   ├── prompt-changelog.md
│   │   ├── /student-insights
│   │   │   ├── student_1.md
│   │   │   ├── student_2.md
│   │   │   └── ...
│   │   └── /prompt-versions
│   │       ├── transcript-processing-v1.md
│   │       ├── report-generation-v1.md
│   │       └── lesson-review-v1.md
│   ├── /prompts               (fallback/initial prompt templates)
│   └── package.json
├── .env
└── README.md
```

---

## What Success Looks Like

When Linda opens this prototype, she should:
1. See a populated school with realistic students and teachers
2. Click on a student and see a rich, auto-built profile with a "What Works" panel and accumulated memory
3. Paste a lesson transcript and watch the AI process it in real-time
4. See the processed results with curriculum mapping AND the lesson review with per-student engagement predictions
5. Read the lesson review suggestions and think "yes, that's exactly what I'd tell a new teacher"
6. Click "Generate Reports" for a class and get realistic, personalised draft reports
7. Edit a report and understand that her edits are making the system smarter for next time
8. Look at curriculum coverage and instantly see gaps
9. Browse the teaching strategies library and see evidence-based approaches accumulated from real lessons
10. Think: "This would save my teachers hours every week, help them teach neurodiverse kids better, and the system gets smarter the more we use it"

---

## Important Notes

- This is a PROTOTYPE for demonstration purposes. Don't over-engineer — prioritise the happy path and visual impact.
- The Gemini API calls should work with real transcripts but the app should also work with the pre-seeded demo data without needing an API key (show cached/sample results).
- The auto-research system should be functional but doesn't need to run autonomously for the prototype — a manual trigger button is fine.
- Error handling should be basic but graceful — don't let the app crash, show friendly error messages.
- Include a README with setup instructions.
- Use the superpowers and taste skills throughout development to ensure code quality and UI polish.
