export const handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) }
  }

  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  }

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers }
  }

  try {
    const { mood, filter } = JSON.parse(event.body)

    if (!mood || mood.trim().length === 0) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: 'Mood is required' }) }
    }

    const filterClause =
      filter === 'movies'
        ? 'Only recommend movies, no TV series or shows.'
        : filter === 'series'
        ? 'Only recommend TV series or shows, no movies.'
        : 'You can recommend both movies and TV series.'

    const prompt = `The user wants something to watch and expressed this mood or preference: "${mood}"

${filterClause}

Recommend exactly 5 titles available on Netflix, Prime Video, or Apple TV+. Return ONLY a valid JSON array, no markdown, no explanation, no backticks. Each object must have exactly these fields:
- title: string (exact title as it appears on the platform)
- year: number (original release year)
- genre: string (2-3 word genre label, e.g. "Psychological Thriller")
- type: string (either "Movie" or "Series")
- platform: string (exactly one of: "Netflix", "Prime Video", "Apple TV+")
- reason: string (1-2 sentences explaining why this matches their mood, written conversationally in second person)
- cast: string (2-3 lead actors, comma separated)

Return the JSON array only. No preamble.`

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }],
      }),
    })

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error?.message || 'Anthropic API error')
    }

    const data = await response.json()
    const raw = data.content?.[0]?.text || ''

    let picks
    try {
      picks = JSON.parse(raw.replace(/```json|```/g, '').trim())
    } catch {
      throw new Error('Failed to parse recommendations')
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ picks }),
    }
  } catch (err) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: err.message || 'Internal server error' }),
    }
  }
}
