const MIMO_API_URL = process.env.MIMO_API_URL || 'https://token-plan-cn.xiaomimimo.com/v1'
const MIMO_API_KEY = process.env.MIMO_API_KEY || ''
const MIMO_MODEL = process.env.MIMO_MODEL || 'mimo-v2.5'

async function chat(systemPrompt, userPrompt, opts) {
  opts = opts || {}
  const body = {
    model: opts.model || MIMO_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: opts.temperature != null ? opts.temperature : 0.85,
    max_tokens: opts.max_tokens || 4096,
    stream: false
  }
  const resp = await fetch(MIMO_API_URL + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + MIMO_API_KEY
    },
    body: JSON.stringify(body)
  })
  if (!resp.ok) {
    const errText = await resp.text()
    throw new Error('MiMo API error ' + resp.status + ': ' + errText)
  }
  const data = await resp.json()
  return data.choices && data.choices[0] && data.choices[0].message ? data.choices[0].message.content : ''
}

async function* chatStream(systemPrompt, userPrompt, opts) {
  opts = opts || {}
  const body = {
    model: opts.model || MIMO_MODEL,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    temperature: opts.temperature != null ? opts.temperature : 0.85,
    max_tokens: opts.max_tokens || 4096,
    stream: true
  }
  const resp = await fetch(MIMO_API_URL + '/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + MIMO_API_KEY
    },
    body: JSON.stringify(body)
  })
  if (!resp.ok) throw new Error('MiMo API error ' + resp.status)
  const reader = resp.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const parts = buffer.split(String.fromCharCode(10))
    buffer = parts.pop()
    for (const line of parts) {
      const trimmed = line.trim()
      if (!trimmed || !trimmed.startsWith('data:')) continue
      const payload = trimmed.slice(5).trim()
      if (payload === '[DONE]') return
      try {
        const chunk = JSON.parse(payload)
        const delta = chunk.choices && chunk.choices[0] && chunk.choices[0].delta ? chunk.choices[0].delta.content || '' : ''
        if (delta) yield delta
      } catch (e) {}
    }
  }
}

module.exports = { chat, chatStream }