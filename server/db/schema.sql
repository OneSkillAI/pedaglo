-- Pedaglo Database Schema

CREATE TABLE IF NOT EXISTS school (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  state TEXT DEFAULT 'QLD',
  curriculum_framework TEXT DEFAULT 'Australian Curriculum v9'
);

CREATE TABLE IF NOT EXISTS teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT,
  role TEXT NOT NULL,
  year_levels TEXT DEFAULT '[]',  -- JSON array
  subjects TEXT DEFAULT '[]',     -- JSON array
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  year_level INTEGER NOT NULL,
  class_group TEXT NOT NULL,
  diagnoses TEXT DEFAULT '[]',            -- JSON array e.g. ["ADHD", "ASD"]
  accommodations TEXT DEFAULT '',          -- formal accommodations text
  learning_preferences TEXT DEFAULT '{}',  -- JSON object
  engagement_patterns TEXT DEFAULT '{}',   -- JSON object
  effective_strategies TEXT DEFAULT '[]',  -- JSON array
  notes TEXT DEFAULT '',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS lessons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL,
  date TEXT NOT NULL,
  period_or_time TEXT,
  subject TEXT NOT NULL,
  year_level INTEGER NOT NULL,
  class_group TEXT NOT NULL,
  raw_transcript TEXT,
  ai_summary TEXT,
  topics_covered TEXT DEFAULT '[]',                -- JSON array
  curriculum_outcomes_addressed TEXT DEFAULT '[]',  -- JSON array of outcome codes
  differentiation_notes TEXT,
  lesson_review TEXT DEFAULT '{}',                  -- JSON object (per-student review)
  inclusivity_score REAL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (teacher_id) REFERENCES teachers(id)
);

CREATE TABLE IF NOT EXISTS student_lesson_entries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  lesson_id INTEGER NOT NULL,
  student_id INTEGER NOT NULL,
  was_mentioned INTEGER DEFAULT 0,     -- boolean
  activities TEXT,
  engagement_notes TEXT,
  strategies_used TEXT,
  curriculum_outcomes TEXT DEFAULT '[]', -- JSON array
  predicted_experience TEXT,
  engagement_prediction TEXT CHECK(engagement_prediction IN ('high', 'medium', 'low', 'concern')),
  ai_extracted INTEGER DEFAULT 1,       -- boolean
  FOREIGN KEY (lesson_id) REFERENCES lessons(id),
  FOREIGN KEY (student_id) REFERENCES students(id)
);

CREATE TABLE IF NOT EXISTS curriculum_outcomes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kla TEXT NOT NULL,               -- Key Learning Area
  year_level INTEGER NOT NULL,
  outcome_code TEXT NOT NULL UNIQUE,
  outcome_description TEXT NOT NULL,
  strand TEXT
);

CREATE TABLE IF NOT EXISTS reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  teacher_id INTEGER NOT NULL,
  term INTEGER NOT NULL,
  year INTEGER NOT NULL,
  report_type TEXT NOT NULL CHECK(report_type IN ('progress', 'end_of_term', 'handover')),
  generated_content TEXT,
  teacher_edited_content TEXT,
  edit_diff TEXT DEFAULT '{}',         -- JSON
  edit_distance_score REAL DEFAULT 0,
  prompt_version_used TEXT,
  status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'reviewed', 'finalised')),
  curriculum_summary TEXT DEFAULT '{}', -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES students(id),
  FOREIGN KEY (teacher_id) REFERENCES teachers(id)
);

CREATE TABLE IF NOT EXISTS prompt_versions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  prompt_type TEXT NOT NULL CHECK(prompt_type IN ('transcript_processing', 'report_generation', 'lesson_review')),
  version_number INTEGER NOT NULL,
  prompt_content TEXT NOT NULL,
  eval_score REAL DEFAULT 0,
  is_active INTEGER DEFAULT 0,  -- boolean
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  change_notes TEXT
);

CREATE TABLE IF NOT EXISTS strategies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL,
  strategy TEXT NOT NULL,
  evidence_count INTEGER DEFAULT 1,
  source_teachers TEXT DEFAULT '[]',  -- JSON array
  source_students TEXT DEFAULT '[]',  -- JSON array
  example_context TEXT,
  teacher_confirmations INTEGER DEFAULT 0,
  first_observed DATE,
  last_observed DATE,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_students_class ON students(year_level, class_group);
CREATE INDEX IF NOT EXISTS idx_lessons_teacher ON lessons(teacher_id);
CREATE INDEX IF NOT EXISTS idx_lessons_class ON lessons(year_level, class_group);
CREATE INDEX IF NOT EXISTS idx_sle_lesson ON student_lesson_entries(lesson_id);
CREATE INDEX IF NOT EXISTS idx_sle_student ON student_lesson_entries(student_id);
CREATE INDEX IF NOT EXISTS idx_curriculum_kla_year ON curriculum_outcomes(kla, year_level);
CREATE INDEX IF NOT EXISTS idx_reports_student ON reports(student_id);
CREATE INDEX IF NOT EXISTS idx_prompt_versions_type ON prompt_versions(prompt_type, is_active);
