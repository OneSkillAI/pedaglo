# Prompt Changelog — Pedaglo Auto-Research System

---

## 2025-02-15 — Transcript Processing: v0 → v1

**Eval score:** 0.62 → 0.78

**What changed:**
- Added school context injection so the AI understands the school's strengths-based language preferences
- Added student profile injection so the AI considers each student's diagnosed conditions, learning preferences, and known effective strategies when analysing the transcript
- Expanded the output structure from 4 fields to a comprehensive JSON including per-student analysis, curriculum mapping, strategy extraction, and lesson review
- Added the lesson_review section with per-student engagement predictions, inclusivity scoring, and actionable suggestions
- Added explicit rules about supportive framing and Australian English
- Added the "invisible students" detection — identifying enrolled students who weren't mentioned in the transcript

**Why:**
- v0 was too generic — it treated all students the same and didn't leverage any of the institutional knowledge we have about each child
- Teachers were manually adding student-specific context to every generated summary, increasing edit distance significantly
- Curriculum mapping in v0 was unreliable without the full AC9 context
- The lesson review feature was identified as a high-value addition that would differentiate the system

**Teacher feedback patterns that drove this change:**
- 8/10 teachers added student-specific observations that the AI missed
- 6/10 teachers rewrote curriculum outcome mappings (v0 was using outdated codes)
- 9/10 teachers softened the language in engagement observations (v0 was too clinical)

---

*Next auto-research cycle scheduled after 10 more teacher edits are captured.*


## 2026-03-27 — transcript processing: v1 → v2

**Eval score:** 0.78 → 0.86

**Patterns addressed:**
- Adding Specific Examples and Details (3 out of 3 edits)
- Softening Language and Enhancing Positive Framing (2 out of 3 edits)
- Personalizing Teacher Voice and Removing Clinical Phrasing (2 out of 3 edits)
- Addressing Specific Needs and Accommodations (1 out of 3 edits)

**Changes made:**
- The prompt should be enhanced to explicitly request the inclusion of concrete examples for academic progress (e.g., specific pieces of work, units of study) and extracurricular achievements (e.g., displayed artwork, roles). This could involve adding parameters like 'Provide 1-2 specific examples of student work demonstrating progress in [subject]' or 'Include details of student involvement in school activities, with specific examples.'
- The prompt needs to be modified to prioritize positive and encouraging language, especially when addressing areas for growth. Instead of allowing for generic or potentially negative phrasing, the prompt could include instructions such as 'Frame all areas of development with encouraging language and actionable next steps' or 'Prioritize positive reinforcement and growth mindset language throughout the report.'
- The prompt should be adjusted to encourage a warmer, more personal, and less clinical tone. This can be achieved by adding explicit instructions for the AI to adopt a teacher's voice, using phrases like 'Write in a warm, personal, and professional teacher's voice' or 'Avoid overly formal or clinical language, aiming for relatable and supportive communication.'
- The prompt should be updated to ensure that crucial information regarding student needs and accommodations is consistently and prominently included. This could involve a specific parameter or instruction like 'For students with identified needs, clearly state and emphasize non-negotiable accommodations' or 'Detail progress and strategies related to specific learning support plans.'


## 2026-03-27 — report generation: v1 → v2

**Eval score:** 0.74 → 0.82

**Patterns addressed:**
- Adding Specificity and Examples (3 out of 3 edits)
- Softening and Personalizing Language (3 out of 3 edits)
- Enhancing Actionability and Detail for Transitions/Recommendations (1 out of 3 edits)
- Removing Generic or Hedging Language (2 out of 3 edits)

**Changes made:**
- The prompt should be enhanced to prioritize the inclusion of concrete examples and specific details gleaned from student memory files and lesson data. This could involve adding explicit instructions to: 'For academic progress, cite specific assignments or projects (e.g., 'enchanted forest piece' for writing, 'capacity and volume' unit for maths). For behavioral observations, provide specific instances or achievements (e.g., 'first chapter book' for reading milestones, 'maths explainer' role). For artistic contributions, mention where they were displayed (e.g., 'science room').'
- The prompt needs to instruct the AI to adopt a warmer, more encouraging, and less clinical tone. This can be achieved by adding directives such as: 'Employ positive and encouraging language, especially when discussing areas for growth. Avoid overly generic or hedging phrases. Infuse a personal and human touch into the report, reflecting a genuine understanding of the student.' Consider adding examples of 'softened' phrasing the AI should emulate.
- For handover or transition reports, the prompt should specifically request actionable, step-by-step recommendations. This could be implemented by adding a section to the prompt like: 'For transition recommendations, provide a numbered, step-by-step plan for the receiving teacher, including any specific references or resources (e.g., 'Pedaglo reference for new teacher'). Emphasize non-negotiable accommodations and self-regulation progress notes.'
- The prompt should be refined to eliminate vague or cautious phrasing. Instructions could include: 'Avoid generic statements like 'productive start' or hedging language such as 'rather than solely written.' Instead, aim for direct and precise observations. Focus on definitive progress and achievements.'


## 2026-03-27 — transcript processing: v2 → v3

**Eval score:** 0.86 → 0.94

**Patterns addressed:**
- Adding Specificity and Concrete Examples (3 out of 3 edits)
- Softening Language Around Areas for Development (2 out of 3 edits)
- Enhancing Personalization and Teacher Voice (2 out of 3 edits)
- Removing Hedging and Overly General Phrasing (1 out of 3 edits)

**Changes made:**
- The prompt should be modified to more strongly emphasize the inclusion of specific, concrete examples of student work, contributions, and milestones across all sections of the report. Instead of general instructions like 'Provide 1-2 specific examples,' the prompt could be more directive, such as: 'For each academic subject and extracurricular activity, include at least one specific example of student work, a notable contribution, or a clearly defined achievement. For example, instead of 'improved in reading,' state 'demonstrated progress by completing their first chapter book independently.' For academic progress, request examples like 'mention a specific piece of writing, a completed math unit, or a creative project.' For extracurriculars, ask for 'specific roles held or particular contributions made to school events.'
- The prompt should be updated to explicitly instruct the AI to frame all 'areas for development' with consistently positive and growth-oriented language. While the current prompt mentions 'encouraging language and actionable next steps' and 'positive reinforcement and growth mindset language,' this needs to be more deeply embedded and prescriptive. For example, the prompt could include a directive like: 'When discussing areas for development, always use a 'strengths-based' approach. Instead of stating a deficit directly, reframe it as a 'further opportunity for growth' or an 'area where continued focus will yield significant progress.' Avoid any language that could be perceived as critical or overly challenging. For instance, instead of 'struggles with problem-solving,' use phrasing like 'is developing strategies for tackling complex problems, and with continued practice in [specific skill], will see further improvement.'
- The prompt needs to encourage a warmer, more personal, and less generic tone. While the prompt asks for a 'personalized' report, it doesn't explicitly guide the AI on *how* to achieve this. The fix would involve adding instructions to adopt a more conversational and engaging tone, reflecting a teacher's genuine observation. For example, the prompt could be modified to include: 'Adopt a warm and personal tone, as if you are speaking directly to the student and their family. Inject personality and a sense of individual observation into the report. Avoid overly clinical or standardized phrasing. For instance, instead of 'The student demonstrated engagement,' consider phrasing like 'It was wonderful to see [student name]'s enthusiasm for...' or 'We have particularly noted [student name]'s keen interest in...' Similarly, for handover reports, explicitly request 'a warmer, more personal teacher voice throughout, incorporating specific details that would be invaluable for the next educator.'
- The prompt should be more assertive in instructing the AI to avoid vague or hedging language. While the prompt aims for a 'comprehensive' report, it needs to actively discourage ambiguity. The suggested modification would be to add a specific negative constraint: 'Avoid hedging language or phrases that suggest uncertainty or limited scope, such as 'rather than solely,' 'in some instances,' or 'tends to.' Aim for direct and confident statements supported by evidence.'
