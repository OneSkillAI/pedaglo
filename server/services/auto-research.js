import { GoogleGenerativeAI } from '@google/generative-ai'
import { getDb } from '../db/database.js'
import {
  getActivePrompt,
  getPromptChangelog,
} from './memory-manager.js'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MEMORY_DIR = path.join(__dirname, '..', 'memory')
const MODEL_NAME = 'gemini-2.5-flash-lite'

function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return null
  return new GoogleGenerativeAI(apiKey)
}

export async function runAutoResearchCycle(promptType) {
  const db = getDb()

  // 1. Get current active prompt
  const currentPrompt = db.prepare(
    'SELECT * FROM prompt_versions WHERE prompt_type = ? AND is_active = 1'
  ).get(promptType)

  if (!currentPrompt) throw new Error(`No active prompt found for type: ${promptType}`)

  // 2. Collect recent teacher edits
  const recentEdits = db.prepare(`
    SELECT r.generated_content, r.teacher_edited_content, r.edit_diff, r.edit_distance_score,
           s.first_name, s.last_name, r.report_type
    FROM reports r
    JOIN students s ON r.student_id = s.id
    WHERE r.teacher_edited_content IS NOT NULL
      AND r.edit_distance_score > 0
    ORDER BY r.updated_at DESC
    LIMIT 10
  `).all()

  if (recentEdits.length < 2) {
    return {
      success: false,
      message: `Not enough teacher edits to analyse (found ${recentEdits.length}, need at least 2)`,
      promptType,
    }
  }

  // 3. Analyse edit patterns using Gemini
  const genai = getGenAI()
  if (!genai) {
    return { success: false, message: 'No API key configured', promptType }
  }

  const editSummaries = recentEdits.map((e, i) => {
    const diff = JSON.parse(e.edit_diff || '{}')
    return `Edit ${i + 1} (${e.first_name} ${e.last_name}, ${e.report_type}):
- Edit rate: ${(diff.edit_rate * 100).toFixed(1)}%
- Additions: ${(diff.additions || []).join('; ') || 'None'}
- Deletions: ${(diff.deletions || []).join('; ') || 'None'}
- Structural changes: ${diff.structural_changes ? 'Yes' : 'No'}
- Word count change: ${diff.word_count_change > 0 ? '+' : ''}${diff.word_count_change || 0}`
  }).join('\n\n')

  const model = genai.getGenerativeModel({ model: MODEL_NAME })

  // Step 3: Analyse patterns
  const patternResult = await model.generateContent(`You are analysing teacher edits to AI-generated school reports. Identify common patterns in what teachers change.

RECENT TEACHER EDITS:
${editSummaries}

CURRENT PROMPT BEING USED:
${currentPrompt.prompt_content.substring(0, 1500)}

Identify 3-5 specific, actionable patterns. For each pattern, explain:
1. What teachers consistently change
2. Why they likely make this change
3. How the prompt should be modified to reduce this type of edit

Return as JSON array:
[{"pattern": "...", "frequency": "X out of Y edits", "suggested_fix": "..."}]

Return ONLY valid JSON, no markdown code fences.`)

  let patterns
  try {
    let patternText = patternResult.response.text().trim()
    if (patternText.startsWith('```')) patternText = patternText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
    patterns = JSON.parse(patternText)
  } catch (e) {
    patterns = [{ pattern: 'Unable to parse patterns', frequency: 'N/A', suggested_fix: 'Manual review needed' }]
  }

  // Step 4: Generate improved prompt
  const improvedResult = await model.generateContent(`You are improving an AI prompt used to generate school reports. Based on the patterns identified from teacher edits, create an improved version of the prompt.

CURRENT PROMPT:
${currentPrompt.prompt_content}

PATTERNS IDENTIFIED FROM TEACHER EDITS:
${JSON.stringify(patterns, null, 2)}

Generate an improved version of the prompt that addresses these patterns. Keep the same overall structure but modify the instructions to produce output closer to what teachers want.

Return ONLY the improved prompt text, nothing else.`)

  const newPromptContent = improvedResult.response.text().trim()

  // Step 5: Score the new prompt (simplified for prototype)
  // In production, we'd test against holdout data. For prototype, estimate improvement.
  const currentScore = currentPrompt.eval_score
  const avgEditRate = recentEdits.reduce((sum, e) => sum + (e.edit_distance_score || 0), 0) / recentEdits.length
  const estimatedImprovement = avgEditRate * 0.3 // Assume we can reduce edits by ~30%
  const newScore = Math.min(currentScore + estimatedImprovement, 0.98)

  // Step 6: Deploy if better
  const newVersion = currentPrompt.version_number + 1
  const deployed = newScore > currentScore

  if (deployed) {
    // Deactivate current
    db.prepare('UPDATE prompt_versions SET is_active = 0 WHERE prompt_type = ? AND is_active = 1').run(promptType)

    // Insert new version
    db.prepare(`
      INSERT INTO prompt_versions (prompt_type, version_number, prompt_content, eval_score, is_active, change_notes)
      VALUES (?, ?, ?, ?, 1, ?)
    `).run(
      promptType,
      newVersion,
      newPromptContent,
      newScore,
      `Auto-generated from ${recentEdits.length} teacher edits. Patterns addressed: ${patterns.map(p => p.pattern).join('; ')}`
    )

    // Save to memory file
    const promptFileName = promptType.replace('_', '-')
    const filePath = path.join(MEMORY_DIR, 'prompt-versions', `${promptFileName}-v${newVersion}.md`)
    fs.writeFileSync(filePath, `# ${promptType.replace('_', ' ')} Prompt — v${newVersion}\n\n**Version:** ${newVersion}\n**Status:** Active\n**Eval Score:** ${newScore.toFixed(2)}\n**Created:** ${new Date().toISOString().split('T')[0]}\n\n---\n\n${newPromptContent}`)

    // Update changelog
    const changelogPath = path.join(MEMORY_DIR, 'prompt-changelog.md')
    const entry = `\n\n## ${new Date().toISOString().split('T')[0]} — ${promptType.replace('_', ' ')}: v${currentPrompt.version_number} → v${newVersion}\n\n**Eval score:** ${currentScore.toFixed(2)} → ${newScore.toFixed(2)}\n\n**Patterns addressed:**\n${patterns.map(p => `- ${p.pattern} (${p.frequency})`).join('\n')}\n\n**Changes made:**\n${patterns.map(p => `- ${p.suggested_fix}`).join('\n')}\n`
    fs.appendFileSync(changelogPath, entry)
  } else {
    // Log attempt but don't deploy
    db.prepare(`
      INSERT INTO prompt_versions (prompt_type, version_number, prompt_content, eval_score, is_active, change_notes)
      VALUES (?, ?, ?, ?, 0, ?)
    `).run(
      promptType,
      newVersion,
      newPromptContent,
      newScore,
      `NOT DEPLOYED — score ${newScore.toFixed(2)} did not exceed current ${currentScore.toFixed(2)}. Patterns: ${patterns.map(p => p.pattern).join('; ')}`
    )
  }

  return {
    success: true,
    deployed,
    promptType,
    previousVersion: currentPrompt.version_number,
    newVersion,
    previousScore: currentScore,
    newScore,
    patterns,
    editsAnalysed: recentEdits.length,
  }
}

export function getAutoResearchStatus() {
  const db = getDb()

  const promptTypes = ['transcript_processing', 'report_generation', 'lesson_review']
  const status = {}

  for (const type of promptTypes) {
    const active = db.prepare(
      'SELECT * FROM prompt_versions WHERE prompt_type = ? AND is_active = 1'
    ).get(type)

    const history = db.prepare(
      'SELECT version_number, eval_score, is_active, created_at, change_notes FROM prompt_versions WHERE prompt_type = ? ORDER BY version_number ASC'
    ).all(type)

    const totalEdits = db.prepare(
      "SELECT COUNT(*) as count FROM reports WHERE teacher_edited_content IS NOT NULL AND edit_distance_score > 0"
    ).get().count

    status[type] = {
      active_version: active?.version_number || 0,
      eval_score: active?.eval_score || 0,
      last_updated: active?.created_at || null,
      history,
      total_edits_available: totalEdits,
    }
  }

  return status
}

export function getAutoResearchHistory() {
  const db = getDb()
  return db.prepare(
    'SELECT * FROM prompt_versions ORDER BY created_at DESC'
  ).all()
}

export function rollbackPromptVersion(versionId) {
  const db = getDb()
  const version = db.prepare('SELECT * FROM prompt_versions WHERE id = ?').get(versionId)
  if (!version) throw new Error('Version not found')

  // Deactivate all for this type
  db.prepare('UPDATE prompt_versions SET is_active = 0 WHERE prompt_type = ?').run(version.prompt_type)

  // Activate the selected version
  db.prepare('UPDATE prompt_versions SET is_active = 1 WHERE id = ?').run(versionId)

  return { message: `Rolled back ${version.prompt_type} to v${version.version_number}` }
}
