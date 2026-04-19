import axios from 'axios'

const OPENAI_BASE = 'https://api.openai.com/v1'

/**
 * Call OpenAI Chat Completions API.
 */
async function callOpenAI(messages, apiKey) {
  const response = await axios.post(
    `${OPENAI_BASE}/chat/completions`,
    {
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 1000,
      temperature: 0.7,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      timeout: 30000,
    }
  )
  return response.data.choices[0].message.content
}

export async function generateSummary(topic, apiKey) {
  const messages = [
    {
      role: 'system',
      content: 'You are a helpful study assistant. Provide clear, concise, well-structured summaries for students. Use plain text with clear section headings using dashes or asterisks.',
    },
    {
      role: 'user',
      content: `Generate a comprehensive study summary for the topic: "${topic}". Include key concepts, important points, and any formulas or algorithms if applicable. Format with clear sections.`,
    },
  ]
  return callOpenAI(messages, apiKey)
}

export async function generateQuestions(topic, count = 5, apiKey) {
  const messages = [
    {
      role: 'system',
      content: 'You are a helpful study assistant. Generate numbered practice questions to help students test their knowledge.',
    },
    {
      role: 'user',
      content: `Generate ${count} practice questions for the topic: "${topic}". Include a mix of conceptual, application, and problem-solving questions. Number each question (1., 2., etc.) and provide a brief hint or answer after each.`,
    },
  ]
  return callOpenAI(messages, apiKey)
}

export async function generateFlashcards(topic, count = 6, apiKey) {
  const messages = [
    {
      role: 'system',
      content: 'You are a helpful study assistant. Generate flashcards in a strict structured format.',
    },
    {
      role: 'user',
      content: `Generate exactly ${count} flashcards for the topic: "${topic}".

Use EXACTLY this format for each card (no deviations):

CARD 1:
Front: [question or term here]
Back: [answer or definition here]

CARD 2:
Front: [question or term here]
Back: [answer or definition here]

Continue for all ${count} cards. Keep each front/back on a single line.`,
    },
  ]
  return callOpenAI(messages, apiKey)
}

export async function generateStudyPlan(subject, topics, days, apiKey) {
  const messages = [
    {
      role: 'system',
      content: 'You are a helpful study planner. Create structured, realistic study plans with daily schedules.',
    },
    {
      role: 'user',
      content: `Create a ${days}-day study plan for the subject "${subject}" covering these topics: ${topics.join(', ')}.

Format the plan as:
- Day X: [Topic] - [Activity] (X hours)

Include revision days and suggest daily time allocations. Make it practical and achievable.`,
    },
  ]
  return callOpenAI(messages, apiKey)
}

// Motivational quotes — fallback list used when API is unavailable
const FALLBACK_QUOTES = [
  { content: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { content: 'It always seems impossible until it\'s done.', author: 'Nelson Mandela' },
  { content: 'Don\'t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { content: 'The expert in anything was once a beginner.', author: 'Helen Hayes' },
  { content: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
  { content: 'Believe you can and you\'re halfway there.', author: 'Theodore Roosevelt' },
  { content: 'Education is the most powerful weapon which you can use to change the world.', author: 'Nelson Mandela' },
  { content: 'The more that you read, the more things you will know.', author: 'Dr. Seuss' },
  { content: 'An investment in knowledge pays the best interest.', author: 'Benjamin Franklin' },
  { content: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi' },
]

let quoteIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length)

export async function fetchMotivationalQuote() {
  try {
    // Try quotable.io
    const response = await axios.get('https://api.quotable.io/quotes/random?tags=inspirational', {
      timeout: 4000,
    })
    const data = Array.isArray(response.data) ? response.data[0] : response.data
    if (data?.content) {
      return { content: data.content, author: data.author }
    }
    throw new Error('No content')
  } catch {
    // Rotate through fallback quotes
    quoteIndex = (quoteIndex + 1) % FALLBACK_QUOTES.length
    return FALLBACK_QUOTES[quoteIndex]
  }
}
