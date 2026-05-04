require('dotenv').config()
const express = require('express')
const cors = require('cors')
const aiRoutes = require('./routes/ai')

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'AI Novel Generator API' })
})

app.use('/api/ai', aiRoutes)

// ===== Novel CRUD =====
let novels = []
let chapters = []
let nextNovelId = 1
let nextChapterId = 1

// Get novel list
app.get('/api/novels', (req, res) => {
  res.json({ success: true, data: novels })
})

// Create novel
app.post('/api/novels', (req, res) => {
  const novel = { id: String(nextNovelId++), ...req.body, createdAt: Date.now(), updatedAt: Date.now() }
  novels.unshift(novel)
  res.json({ success: true, data: novel })
})

// Get novel detail
app.get('/api/novels/:id', (req, res) => {
  const novel = novels.find(n => n.id === req.params.id)
  if (!novel) return res.status(404).json({ success: false, message: 'Novel not found' })
  res.json({ success: true, data: novel })
})

// Update novel
app.put('/api/novels/:id', (req, res) => {
  const idx = novels.findIndex(n => n.id === req.params.id)
  if (idx === -1) return res.status(404).json({ success: false, message: 'Novel not found' })
  novels[idx] = { ...novels[idx], ...req.body, updatedAt: Date.now() }
  res.json({ success: true, data: novels[idx] })
})

// Delete novel
app.delete('/api/novels/:id', (req, res) => {
  novels = novels.filter(n => n.id !== req.params.id)
  chapters = chapters.filter(c => c.novelId !== req.params.id)
  res.json({ success: true })
})

// Get chapters for a novel
app.get('/api/novels/:novelId/chapters', (req, res) => {
  const list = chapters.filter(c => c.novelId === req.params.novelId)
  res.json({ success: true, data: list })
})

// Create chapter
app.post('/api/novels/:novelId/chapters', (req, res) => {
  const chapter = { id: String(nextChapterId++), novelId: req.params.novelId, ...req.body, createdAt: Date.now(), updatedAt: Date.now() }
  chapters.push(chapter)
  res.json({ success: true, data: chapter })
})

// Get chapter detail
app.get('/api/chapters/:id', (req, res) => {
  const chapter = chapters.find(c => c.id === req.params.id)
  if (!chapter) return res.status(404).json({ success: false, message: 'Chapter not found' })
  res.json({ success: true, data: chapter })
})

// Update chapter
app.put('/api/chapters/:id', (req, res) => {
  const idx = chapters.findIndex(c => c.id === req.params.id)
  if (idx === -1) return res.status(404).json({ success: false, message: 'Chapter not found' })
  chapters[idx] = { ...chapters[idx], ...req.body, updatedAt: Date.now() }
  res.json({ success: true, data: chapters[idx] })
})

// Delete chapter
app.delete('/api/chapters/:id', (req, res) => {
  chapters = chapters.filter(c => c.id !== req.params.id)
  res.json({ success: true })
})

app.use((err, req, res, next) => {
  console.error('[Error]', err.message)
  res.status(500).json({ success: false, message: err.message || 'Internal Error' })
})

app.listen(PORT, () => {
  console.log('AI Novel Server running on port ' + PORT)
})
