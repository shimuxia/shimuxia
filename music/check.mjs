import { strict as assert } from 'node:assert'
import weights from './data/weights.json' with { type: 'json' }
const questions = weights.map(row => ({ options: row.map(weights => ({ weights })) }))
import { resolveQuizResult } from './lib/quiz.ts'

const notes = [...'CDEFGAB']
const profiles = Object.fromEntries(notes.map(note => [note, { note }]))
const wins = Object.fromEntries(notes.map(n => [n, 0]))
let ties = 0, total = 0
const chosen = []
function walk(index) {
  if (index < questions.length) {
    for (const option of questions[index].options) {
      chosen.push(option)
      walk(index + 1)
      chosen.pop()
    }
    return
  }
  const scores = notes.map(n => chosen.reduce((sum, o) => sum + (o.weights[n] ?? 0), 0))
  const max = Math.max(...scores)
  const winner = resolveQuizResult(chosen, profiles).note
  assert.equal(winner, notes[scores.indexOf(max)])
  if (scores.filter(score => score === max).length > 1) ties++
  wins[winner]++
  total++
}
assert.equal(questions.length, 10)
for (const q of questions) {
  assert.equal(q.options.length, 4)
  for (const o of q.options) for (const [note, value] of Object.entries(o.weights)) {
    assert(notes.includes(note) && Number.isFinite(value))
  }
}
walk(0)
assert.equal(total, 4 ** questions.length)
assert(Object.values(wins).every(n => n > 0))
console.log({ total, ties, wins })
