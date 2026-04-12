export async function getRecommendations(mood, filter) {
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

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta1/models/text-bison-001:generate?key=${import.meta.env.VITE_GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: {
            text: prompt,
          },
          temperature: 0.2,
          maxOutputTokens: 1024,
        }),
      }
    )

    if (!response.ok) {
      const err = await response.json()
      throw new Error(err.error?.message || 'Gemini API error')
    }

    const data = await response.json()
    const raw = data.candidates?.[0]?.output || data.candidates?.[0]?.content || ''

    if (!raw) {
      throw new Error('No response from Gemini API')
    }

    const picks = JSON.parse(raw.replace(/```json|```/g, '').trim())
    return picks
  } catch (err) {
    throw new Error(err.message || 'Failed to get recommendations')
  }
}
