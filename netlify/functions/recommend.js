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

  const VERIFIED_SOURCES = [
    'Variety',
    'The Hollywood Reporter',
    'Deadline',
    'IMDb',
    'Rotten Tomatoes',
    'Metacritic',
    'Vulture',
    'IndieWire',
    'Screen Rant',
    'Collider',
  ]

  const VERIFIED_DOMAINS = [
    'variety.com',
    'hollywoodreporter.com',
    'deadline.com',
    'imdb.com',
    'rottentomatoes.com',
    'metacritic.com',
    'vulture.com',
    'indiewire.com',
    'screenrant.com',
    'collider.com',
  ]

  const GOOGLE_SEARCH_API_ENDPOINT = 'https://www.googleapis.com/customsearch/v1'
  const BING_SEARCH_API_ENDPOINT = 'https://api.bing.microsoft.com/v7.0/search'

  function buildSearchQuery(mood, filter) {
    const typeQuery =
      filter === 'movies'
        ? 'movies'
        : filter === 'series'
        ? 'TV series'
        : 'movies and series'

    const sourceQuery = VERIFIED_DOMAINS.map((domain) => `site:${domain}`).join(' OR ')
    return `${mood} ${typeQuery} recommendations ${sourceQuery}`
  }

  async function fetchVerifiedSearchResults(query) {
    const googleApiKey = process.env.GOOGLE_SEARCH_API_KEY
    const googleEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID

    if (googleApiKey && googleEngineId) {
      try {
        const googleUrl = `${GOOGLE_SEARCH_API_ENDPOINT}?${new URLSearchParams({
          key: googleApiKey,
          cx: googleEngineId,
          q: query,
          num: '10',
        })}`

        const response = await fetch(googleUrl)
        if (response.ok) {
          const data = await response.json()
          const hits = data.items || []
          return hits
            .filter((hit) => VERIFIED_DOMAINS.some((domain) => hit.link.includes(domain)))
            .slice(0, 5)
            .map((hit) => ({
              title: hit.title,
              url: hit.link,
              snippet: hit.snippet,
            }))
        }
        console.warn('Google search failed:', response.status)
      } catch (e) {
        console.warn('Google search exception:', e.message)
      }
    }

    const bingApiKey = process.env.BING_SEARCH_API_KEY
    if (!bingApiKey) return null

    try {
      const bingUrl = `${BING_SEARCH_API_ENDPOINT}?${new URLSearchParams({ q: query, count: '10', mkt: 'en-US' })}`
      const response = await fetch(bingUrl, {
        headers: {
          'Ocp-Apim-Subscription-Key': bingApiKey,
        },
      })

      if (!response.ok) {
        console.warn('Bing search failed:', response.status)
        return null
      }

      const data = await response.json()
      const hits = data.webPages?.value || []
      return hits
        .filter((hit) => VERIFIED_DOMAINS.some((domain) => hit.url.includes(domain)))
        .slice(0, 5)
        .map((hit) => ({
          title: hit.name,
          url: hit.url,
          snippet: hit.snippet,
        }))
    } catch (e) {
      console.warn('Bing search exception:', e.message)
      return null
    }
  }

  function formatSearchEvidence(results) {
    if (!results || results.length === 0) {
      return 'No verified search results were available; rely on trusted source knowledge instead.'
    }

    return results
      .map(
        (result, index) =>
          `${index + 1}. ${result.title} - ${result.url}\n   ${result.snippet}`
      )
      .join('\n\n')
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

    const searchQuery = buildSearchQuery(mood, filter)
    const searchResults = await fetchVerifiedSearchResults(searchQuery)
    const searchEvidence = formatSearchEvidence(searchResults)

    const prompt = `The user wants something to watch and expressed this mood or preference: "${mood}"

${filterClause}

Use only trusted entertainment sources when curating recommendations. The verified sources are: ${VERIFIED_SOURCES.join(', ')}.

The most relevant verified source evidence is below. Use these results to inform your recommendations and favor titles supported by this evidence.

${searchEvidence}

Recommend exactly 5 titles available on Netflix, Prime Video, or Apple TV+. For this request, each returned item must match the requested type exactly: if filter is movies, every item must be a Movie; if filter is series, every item must be a Series. Return ONLY a valid JSON array, no markdown, no explanation, no backticks. Each object must have exactly these fields:
- title: string (exact title as it appears on the platform)
- year: number (original release year)
- genre: string (2-3 word genre label, e.g. "Psychological Thriller")
- type: string (either "Movie" or "Series")
- platform: string (exactly one of: "Netflix", "Prime Video", "Apple TV+")
- reason: string (1-2 sentences explaining why this matches their mood, written conversationally in second person)
- cast: string (2-3 lead actors, comma separated)

Return the JSON array only. No preamble.`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'models/gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.2,
            maxOutputTokens: 4096,
            candidateCount: 1,
            responseJsonSchema: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  year: { type: 'integer' },
                  genre: { type: 'string' },
                  type: { type: 'string' },
                  platform: { type: 'string' },
                  reason: { type: 'string' },
                  cast: { type: 'string' },
                },
                required: ['title', 'year', 'genre', 'type', 'platform', 'reason', 'cast'],
                additionalProperties: false,
              },
            },
          },
        }),
      }
    )

    const bodyText = await response.text()
    if (!response.ok) {
      let errorMessage = `Gemini API error: ${response.status}`
      try {
        const err = JSON.parse(bodyText)
        errorMessage = err.error?.message || errorMessage
      } catch {
        if (bodyText) errorMessage = `${errorMessage} - ${bodyText}`
      }
      throw new Error(errorMessage)
    }

    let data
    try {
      data = JSON.parse(bodyText)
    } catch (parseError) {
      throw new Error(`Failed to parse Gemini response: ${bodyText}`)
    }

    console.log('Gemini response:', JSON.stringify(data, null, 2))
    const raw = data.candidates?.[0]?.content?.parts?.map((part) => part.text || '').join('') || ''

    if (!raw) {
      throw new Error('No response from Gemini API')
    }

    let picks
    try {
      picks = JSON.parse(raw.replace(/```json|```/g, '').trim())
    } catch (e) {
      console.error('JSON parse error:', e, 'Raw:', raw)
      throw new Error(`Failed to parse recommendations: ${e.message}`)
    }

    if (filter === 'movies') {
      picks = picks.filter((item) => item.type === 'Movie')
    } else if (filter === 'series') {
      picks = picks.filter((item) => item.type === 'Series')
    }

    if ((filter === 'movies' || filter === 'series') && picks.length !== 5) {
      throw new Error(`Expected 5 ${filter} recommendations, but received ${picks.length}. Please try again.`)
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
