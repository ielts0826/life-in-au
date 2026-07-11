const API_URL = 'https://api.exchangerate-api.com/v4/latest/AUD'
const CACHE_KEY = 'exchangeRate'
const CACHE_DURATION = 24 * 60 * 60 * 1000

export const getExchangeRate = async () => {
  const cached = localStorage.getItem(CACHE_KEY)

  if (cached) {
    const { rate, timestamp } = JSON.parse(cached)
    if (Date.now() - timestamp < CACHE_DURATION) {
      return rate
    }
  }

  try {
    const response = await fetch(API_URL)
    const data = await response.json()
    const rate = data.rates.CNY

    localStorage.setItem(CACHE_KEY, JSON.stringify({
      rate,
      timestamp: Date.now()
    }))

    return rate
  } catch (error) {
    console.error('Failed to fetch exchange rate:', error)
    if (cached) {
      return JSON.parse(cached).rate
    }
    return 5.0
  }
}
