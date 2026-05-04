const express = require('express')
const router = express.Router()
const { chat, chatStream } = require('../services/mimo')

router.post('/outline', async (req, res, next) => {
  try {
    const { genre, theme, length, style } = req.body
    const system = 'You are a professional novel outline planner. Output a detailed outline with at least 10 chapters, including chapter titles and brief summaries. Output in Chinese.'
    const user = ['Genre: ' + (genre || 'novel'), 'Theme: ' + (theme || 'default'), 'Target: ' + (length || '30') + ' words', 'Style: ' + (style || 'default'), '', 'Please generate a complete novel outline.'].join('\n')
    const text = await chat(system, user, { temperature: 0.9 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/character', async (req, res, next) => {
  try {
    const { name, role, personality, special, genre, outline } = req.body
    const system = 'You are a professional novel character designer. Output detailed character profile in Chinese.'
    const user = ['Name: ' + (name || 'unnamed'), 'Role: ' + (role || 'protagonist'), 'Personality: ' + (personality || ''), 'Special: ' + (special || ''), 'Genre: ' + (genre || ''), 'Outline: ' + (outline || ''), '', 'Generate a detailed character profile.'].join('\n')
    const text = await chat(system, user, { temperature: 0.85 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/chapter', async (req, res, next) => {
  try {
    const { title, outline, characters, genre, wordCount, prevContent } = req.body
    const system = 'You are a professional novel writer. Write vivid chapter content in Chinese. Aim for ' + (wordCount || 2000) + ' characters.'
    const user = ['Chapter title: ' + (title || ''), 'Outline: ' + (outline || ''), 'Characters: ' + (characters || ''), 'Genre: ' + (genre || ''), 'Previous: ' + (prevContent || 'First chapter'), '', 'Write the full chapter content.'].join('\n')
    const text = await chat(system, user, { temperature: 0.9, max_tokens: 8192 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/continue', async (req, res, next) => {
  try {
    const { content, style, direction } = req.body
    const system = 'You are a professional novel writer. Continue the story naturally in the same tone and style. Write in Chinese.'
    const user = ['Existing content:', content || '', '', 'Direction: ' + (direction || 'Continue naturally'), 'Style: ' + (style || 'Maintain current style'), '', 'Please continue writing.'].join('\n')
    const text = await chat(system, user, { temperature: 0.9, max_tokens: 8192 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/title', async (req, res, next) => {
  try {
    const { genre, theme, outline } = req.body
    const system = 'You are a creative title generator. Generate 5 novel title options in Chinese.'
    const user = ['Genre: ' + (genre || ''), 'Theme: ' + (theme || ''), 'Outline: ' + (outline || ''), '', 'Generate 5 title options.'].join('\n')
    const text = await chat(system, user, { temperature: 1.0 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/synopsis', async (req, res, next) => {
  try {
    const { title, genre, theme, characters } = req.body
    const system = 'You are a novel synopsis writer. Write a compelling synopsis in Chinese.'
    const user = ['Title: ' + (title || ''), 'Genre: ' + (genre || ''), 'Theme: ' + (theme || ''), 'Characters: ' + (characters || ''), '', 'Write a 200-word synopsis.'].join('\n')
    const text = await chat(system, user, { temperature: 0.85 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/polish', async (req, res, next) => {
  try {
    const { content, instruction } = req.body
    const system = 'You are a professional novel editor. Polish and improve the text while maintaining the original meaning. Output in Chinese.'
    const user = ['Original text:', content || '', '', 'Instruction: ' + (instruction || 'Improve writing quality'), '', 'Output the polished version.'].join('\n')
    const text = await chat(system, user, { temperature: 0.7 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/batch', async (req, res, next) => {
  try {
    const { chapters, outline, characters, genre } = req.body
    const system = 'You are a professional novel writer. Generate multiple chapter contents in Chinese.'
    const user = ['Outline: ' + (outline || ''), 'Characters: ' + (characters || ''), 'Genre: ' + (genre || ''), 'Chapters: ' + JSON.stringify(chapters || []), '', 'Generate content for each chapter.'].join('\n')
    const text = await chat(system, user, { temperature: 0.9, max_tokens: 8192 })
    res.json({ success: true, data: text })
  } catch (e) { next(e) }
})

router.post('/stream', async (req, res) => {
  try {
    const { systemPrompt, userPrompt, temperature, max_tokens } = req.body
    res.setHeader('Content-Type', 'text/event-stream')
    res.setHeader('Cache-Control', 'no-cache')
    res.setHeader('Connection', 'keep-alive')
    for await (const chunk of chatStream(systemPrompt || '', userPrompt || '', { temperature, max_tokens })) {
      res.write('data: ' + JSON.stringify({ content: chunk }) + '\n\n')
    }
    res.write('data: [DONE]\n\n')
    res.end()
  } catch (e) {
    res.write('data: ' + JSON.stringify({ error: e.message }) + '\n\n')
    res.end()
  }
})

module.exports = router
