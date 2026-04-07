const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY

export async function fetchTrailerUrl(title, year) {
  if (!API_KEY) return null

  try {
    const query = encodeURIComponent(`${title} ${year} official trailer`)
    const res = await fetch(
      `https://www.googleapis.com/youtube/v3/search?part=snippet&q=${query}&type=video&maxResults=1&key=${API_KEY}`
    )
    const data = await res.json()
    const videoId = data.items?.[0]?.id?.videoId
    return videoId ? `https://www.youtube.com/watch?v=${videoId}` : null
  } catch {
    return null
  }
}
