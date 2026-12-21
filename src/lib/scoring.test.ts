import assert from 'node:assert/strict'
import test from 'node:test'
import { QUESTIONS, RANKS } from '../data/questions.ts'
import {
  commentForAnswer,
  estimatedTopPercent,
  isQ1Trap,
  maxPossibleScore,
  rankForScore,
  scoreQuestion,
  scoreSpeed,
  tierForPoints,
  totalScore,
} from './scoring.ts'
import { buildShareCard } from './share.ts'

test('question copy is lowercase and uses the requested prompts', () => {
  assert.equal(QUESTIONS[0].prompt, "what's your fav thing about your office?")
  assert.equal(QUESTIONS[1].prompt, "what's the hardest part of your job?")
  assert.equal(QUESTIONS[2].prompt, "what's your best accomplishment at work?")
  assert.equal(QUESTIONS[3].prompt, 'quick! tap your sf neighborhood')
  assert.equal(QUESTIONS[3].kind, 'map')
  assert.equal(QUESTIONS[4].prompt, 'how many hungry humans are you keeping alive in the office?')
  assert.equal(QUESTIONS[4].kind, 'number')
  assert.equal(QUESTIONS[5].prompt, 'how many days a week is the office actually packed?')
  assert.equal(QUESTIONS[5].kind, 'number')
  assert.equal(QUESTIONS[6].prompt, "what's your fav meal to order to the office?")
  assert.equal(
    QUESTIONS[7].prompt,
    'be honest — how much do you enjoy chasing food vendors & late drivers?',
  )
  assert.deepEqual(QUESTIONS[7].chips, ['love it', 'tolerate it', 'rather eat a dry salad', 'make it stop'])
  assert.equal(
    QUESTIONS[8].prompt,
    "last one: if your ceo gave you a surprise friday off and $500 to treat yourself, what's the first thing you'd do?",
  )
  for (const question of QUESTIONS) {
    assert.equal(question.prompt, question.prompt.toLowerCase())
    if (question.id !== 8) assert.equal(question.chips, undefined)
    for (const chip of question.chips ?? []) {
      assert.equal(chip, chip.toLowerCase())
    }
  }
})

test('q1 cliches trigger the toast trap and uncommon answers score higher', () => {
  assert.equal(isQ1Trap('snacks'), true)
  assert.equal(isQ1Trap('the people'), false)
  assert.equal(scoreQuestion(1, 'coffee', 20, false), 15)
  assert.equal(scoreQuestion(1, 'the people', 20, false), 10)
  assert.equal(scoreQuestion(1, 'the quiet hour before standup when the floor is empty', 20, false), 100)
  assert.equal(scoreQuestion(2, 'the budget', 20, false), 10)
  assert.equal(scoreQuestion(3, 'ok', 20, false), 60)
  assert.equal(scoreQuestion(3, 'saved the lunch rush for 80 people', 20, false), 100)
  assert.equal(tierForPoints(15), 'trap')
  assert.match(commentForAnswer(1, 'snacks', 'trap'), /too clever/)
})

test('speed scoring matches the brief bands', () => {
  assert.equal(scoreSpeed(7.1, false), 100)
  assert.equal(scoreSpeed(7, false), 85)
  assert.equal(scoreSpeed(5, false), 85)
  assert.equal(scoreSpeed(4.9, false), 60)
  assert.equal(scoreSpeed(3, false), 60)
  assert.equal(scoreSpeed(2.9, false), 30)
  assert.equal(scoreSpeed(0, true), 0)
  assert.equal(scoreQuestion(5, '75', 8, false), 100)
  assert.equal(scoreQuestion(6, '3 days', 4, false), 60)
})

test('max score stays 900 and golden blanket title is Logistics Legend', () => {
  assert.equal(maxPossibleScore(), 900)
  const answers = QUESTIONS.map((question) => ({
    questionId: question.id,
    value: 'rare thoughtful answer',
    points: 100,
    tier: 'golden' as const,
    secondsLeft: 9,
  }))
  assert.equal(totalScore(answers), 900)
  assert.equal(rankForScore(700).title, 'Logistics Legend')
  assert.equal(RANKS[1].title, 'Logistics Legend')
  const card = buildShareCard(answers, 700)
  assert.match(card, /^picnillion #\d+\nmy score: 700 pts · top \d+% in sf\n/)
  assert.match(card, /awarded title: logistics legend/)
  assert.match(card, /\nbeat that:\nhttps:\/\/shaatir\.github\.io\/picnillion\/$/)
  assert.doesNotMatch(card, /localhost|127\.0\.0\.1/)
  assert.doesNotMatch(card, /SoMa Logistics Legend/)
  assert.doesNotMatch(card, /Can you beat/)
  assert.equal(estimatedTopPercent(900), 1)
})
