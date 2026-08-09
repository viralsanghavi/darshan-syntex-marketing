/**
 * Geography for the client-network map.
 *
 * The outline is a hand-simplified border of India stored as [lon, lat] pairs.
 * Everything is projected on the fly rather than baked into path data, so the
 * map and the scroll film can share one set of coordinates and stay in sync.
 */

export type LonLat = readonly [number, number]

/** Longitude/latitude extents of the projected frame. */
const LON_MIN = 68.0
const LAT_MAX = 36.0
const LAT_MIN = 6.5

/** Equirectangular maps get stretched horizontally; correct at the mid-latitude. */
const LON_SCALE = Math.cos((21.5 * Math.PI) / 180)

/** Degrees-to-units, then a uniform pad so strokes never clip at the edge. */
const UNITS_PER_DEG = 19
const PAD = 14

export const MAP_WIDTH = Math.round((97.5 - LON_MIN) * LON_SCALE * UNITS_PER_DEG + PAD * 2)
export const MAP_HEIGHT = Math.round((LAT_MAX - LAT_MIN) * UNITS_PER_DEG + PAD * 2)
export const MAP_VIEWBOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`

export function project([lon, lat]: LonLat): { x: number; y: number } {
  return {
    x: (lon - LON_MIN) * LON_SCALE * UNITS_PER_DEG + PAD,
    y: (LAT_MAX - lat) * UNITS_PER_DEG + PAD,
  }
}

/** Border of India, clockwise from the Kashmir valley. */
const INDIA_OUTLINE: LonLat[] = [
  // Kashmir & the northern crown
  [74.0, 34.2], [74.6, 35.2], [76.0, 35.5], [77.8, 35.5], [78.9, 34.4],
  [79.3, 33.3], [78.7, 32.6], [79.0, 31.4], [80.2, 30.6], [81.0, 30.3],
  // Himalayan arc along Nepal
  [82.0, 29.9], [83.3, 29.4], [84.7, 28.6], [86.0, 28.1], [87.2, 27.8], [88.1, 27.9],
  // Sikkim, Bhutan, and up into Arunachal
  [88.7, 26.7], [89.7, 26.7], [90.5, 26.8], [91.7, 26.8], [92.1, 26.9],
  [92.9, 27.4], [94.3, 27.6], [95.4, 28.2], [96.5, 28.4], [97.4, 27.9],
  // Eastern frontier running south through Nagaland and Mizoram
  [96.6, 27.0], [97.1, 26.2], [96.4, 25.4], [95.2, 24.1], [94.5, 23.2],
  [93.4, 22.3], [93.1, 22.0], [92.6, 21.5],
  // Back north around Bangladesh, then west along its northern edge
  [92.2, 23.0], [91.9, 23.7], [91.2, 24.1], [91.6, 24.4], [90.6, 24.8],
  [89.9, 25.3], [89.1, 26.0], [88.3, 26.5],
  // Down the western side of Bangladesh to the delta
  [88.0, 25.2], [88.5, 24.4], [88.0, 23.5], [88.7, 22.4], [88.1, 21.7],
  // East coast, Bengal down to Kanyakumari
  [87.0, 21.5], [86.9, 21.1], [86.4, 20.2], [85.1, 19.6], [84.4, 19.0],
  [83.3, 18.0], [82.3, 16.9], [81.2, 16.3], [80.4, 15.8], [80.1, 15.1],
  [80.2, 13.9], [80.3, 13.1], [79.9, 12.2], [79.8, 11.4], [79.9, 10.3],
  [79.3, 9.9], [78.9, 9.5], [78.2, 9.1], [78.1, 8.6], [77.5, 8.1],
  // West coast, Kerala up through the Konkan
  [77.1, 8.3], [76.6, 8.9], [76.3, 9.9], [75.9, 10.8], [75.5, 11.6],
  [74.9, 12.5], [74.6, 13.5], [74.3, 14.6], [74.0, 15.4], [73.5, 16.0],
  [73.3, 17.0], [72.9, 17.9], [72.8, 18.8], [72.7, 19.8], [72.6, 20.6],
  // Gulf of Khambhat and the Saurashtra peninsula
  [72.6, 21.2], [72.9, 21.6], [72.7, 22.3], [72.6, 22.9], [72.2, 22.3],
  [72.1, 21.5], [71.5, 21.0], [70.9, 20.9], [70.0, 21.1], [69.4, 21.6],
  [69.0, 22.1], [68.9, 22.4], [69.6, 22.5], [70.4, 22.8], [70.0, 23.0], [69.2, 23.0],
  // Kutch, the Thar, and up the western border to Punjab
  [68.7, 23.7], [68.4, 23.9], [69.2, 24.2], [70.4, 24.3], [71.0, 24.4],
  [71.1, 24.7], [70.7, 25.4], [70.1, 25.8], [70.1, 26.5], [69.5, 26.8],
  [69.6, 27.2], [70.3, 27.9], [71.0, 27.9], [71.9, 28.4], [72.9, 29.0],
  [73.4, 29.9], [74.0, 30.2], [74.6, 31.1], [74.5, 31.7], [75.4, 32.3],
  [74.6, 32.8], [74.3, 33.4], [73.9, 34.0],
]

/** Closed outline path, ready for `d`. */
export const INDIA_PATH: string =
  INDIA_OUTLINE.map((pt, i) => {
    const { x, y } = project(pt)
    return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ') + ' Z'

export type Hub = {
  name: string
  coord: LonLat
  /**
   * Label placement relative to the dot, in projected units. Tuned by hand:
   * the hubs cluster tightly around Surat and down the Konkan coast, so a
   * uniform offset would stack labels on top of each other.
   */
  label: { dx: number; dy: number; anchor: 'start' | 'end' }
}

const left = (dy = 4): Hub['label'] => ({ dx: -10, dy, anchor: 'end' })
const right = (dy = 4): Hub['label'] => ({ dx: 10, dy, anchor: 'start' })

/** Where the yarn goes. Surat is the origin, everything else is a client hub. */
export const SURAT: LonLat = [72.83, 21.17]

export const HUBS: Hub[] = [
  { name: 'Amritsar', coord: [74.87, 31.63], label: left(-6) },
  { name: 'Ahmedabad', coord: [72.57, 23.02], label: left(-7) },
  { name: 'Banaras', coord: [82.97, 25.32], label: left(-6) },
  { name: 'Mau', coord: [83.56, 25.94], label: right(2) },
  { name: 'Kolkata', coord: [88.36, 22.57], label: right() },
  { name: 'Nagpur', coord: [79.09, 21.15], label: right(12) },
  { name: 'Malegaon', coord: [74.53, 20.55], label: right(11) },
  { name: 'Bhiwandi', coord: [73.06, 19.3], label: left(11) },
  { name: 'Ichalkaranji', coord: [74.46, 16.69], label: left(-1) },
  { name: 'Belgaum', coord: [74.5, 15.85], label: left(11) },
  { name: 'Bengaluru', coord: [77.59, 12.97], label: right(2) },
  { name: 'Salem', coord: [78.15, 11.66], label: right(-2) },
  { name: 'Erode', coord: [77.72, 11.34], label: left(11) },
]

/**
 * A gently bowed connector from Surat to a hub. The arc always bulges away
 * from the straight line so overlapping routes stay readable.
 */
export function routePath(from: LonLat, to: LonLat, bow = 0.16): string {
  const a = project(from)
  const b = project(to)
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  // Perpendicular offset, scaled by distance.
  const cx = mx - dy * bow
  const cy = my + dx * bow
  return `M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}`
}
