import type { Coordinates } from '../types'

const GEOLOCATION_TIMEOUT_MS = 10_000

const getBrowserPosition = (): Promise<Coordinates> =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported'))
      return
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      reject,
      { timeout: GEOLOCATION_TIMEOUT_MS },
    )
  })

export default getBrowserPosition
