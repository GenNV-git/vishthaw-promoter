import type { LayoutArea, LayoutPlot, Pt, Road, RoutePt, SiteLayout } from './types';

/**
 * VISHTHAW GREEN PARADISE - traced from the master layout in the project
 * brochure (old_brochure.pdf, page 2), Sri Ramakrishna Nagar, Thimmavaram,
 * Chengalpattu.
 *
 * How it was built: the plan on the brochure page is a picture drawn to
 * scale (about 1.44 px per foot). Every plot, road, the park, the shop and
 * the reserved site were traced from it and turned into metres; plot numbers
 * and the side lengths printed on the plan were read from the PDF text.
 * Areas (sq ft) are the brochure's own figures from its plot table, so the
 * website shows the same numbers as the brochure. Sizes are the printed side
 * lengths in feet (rounded measurements where the plan prints none).
 *
 * North is taken as the top of the brochure plan. Origin = north-west corner,
 * x east, y south, metres.
 *
 * Plot 44's area is the layout's 2,671.50 sq ft (the brochure table's 3,479
 * did not match the drawn plot, which measures about 2,614 sq ft).
 */

/**
 * Sales status, from the Aathur B Block (DTCP 64/2014) unsold-plots list of
 * December 2026: 22 plots and the shop are unsold; every other plot is sold.
 * These show until the team saves availability in Admin -> Plot availability,
 * which then takes over.
 */
const UNSOLD = [1, 3, 4, 6, 25, 29, 31, 32, 33, 34, 39, 43, 44, 48, 53, 57, 59, 60, 61, 63, 64, 65, 900];

const BOUNDARY: Pt[] = [[87.42, 12.91], [84.88, 51.86], [116.63, 52.71], [121.71, 88.27], [95.04, 95.67], [90.59, 144.78], [89.75, 145.84], [89.11, 144.57], [82.76, 144.15], [78.95, 158.12], [79.16, 159.17], [90.38, 161.08], [92.71, 190.5], [92.29, 212.3], [30.48, 208.7], [29.85, 162.14], [27.52, 143.09], [14.82, 135.04], [16.93, 129.12], [11.85, 62.87], [0, 6.99], [4.23, 0], [31.96, 8.89]];

const PLOTS: LayoutPlot[] = [
  { no: 1, size: "33′ × 71′–93′", facing: ["East"], areaSqm: 322.93, poly: [[4.02, 0.85], [5.72, 0.85], [24.55, 6.99], [24.55, 16.72], [2.75, 16.72], [0.85, 6.14], [1.91, 5.08]] },
  { no: 2, size: "40′–42′ × 63′–70′", facing: ["South", "East"], areaSqm: 255.2, poly: [[24.55, 16.93], [24.55, 27.52], [23.28, 29.21], [5.29, 29.21], [3.18, 16.93]] },
  { no: 3, size: "34′–35′ × 50′–55′", facing: ["West"], areaSqm: 168.8, poly: [[47.2, 19.9], [31.96, 19.9], [31.96, 9.31], [47.2, 10.37]] },
  { no: 4, size: "21′–34′ × 50′", facing: ["East"], areaSqm: 170.01, poly: [[62.87, 11.64], [62.87, 19.9], [47.41, 19.9], [47.41, 10.8], [53.98, 10.8]] },
  { no: 5, size: "20′ × 30′", facing: ["South", "East"], areaSqm: 55.74, poly: [[62.87, 27.73], [61.38, 29.21], [56.94, 29.21], [56.73, 20.53], [57.15, 20.11], [62.87, 20.11]] },
  { no: 6, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[56.52, 29.21], [50.59, 29.21], [50.59, 20.11], [56.73, 20.11]] },
  { no: 7, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[50.38, 29.21], [44.45, 29.21], [44.66, 20.11], [50.38, 20.11]] },
  { no: 8, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[44.24, 29.21], [38.1, 29.21], [38.31, 20.11], [44.24, 20.11]] },
  { no: 9, size: "20′ × 30′", facing: ["West", "South"], areaSqm: 55.74, poly: [[37.89, 29.21], [33.66, 29.21], [32.17, 28.15], [31.96, 20.11], [37.89, 20.11]] },
  { no: 10, size: "35′–42′ × 30′–31′", facing: ["North"], areaSqm: 109.77, poly: [[19.47, 45.72], [8.89, 45.72], [7.2, 38.31], [7.83, 36.62], [19.47, 36.62]] },
  { no: 11, size: "20′ × 30′", facing: ["North"], areaSqm: 55.74, poly: [[25.61, 45.72], [19.47, 45.72], [19.47, 36.62], [25.61, 36.62]] },
  { no: 12, size: "20′ × 30′", facing: ["North"], areaSqm: 55.74, poly: [[30.69, 37.04], [31.75, 36.62], [31.75, 45.72], [25.82, 45.51], [25.82, 36.62], [30.48, 36.62]] },
  { no: 13, size: "20′ × 30′", facing: ["North"], areaSqm: 55.74, poly: [[37.68, 45.72], [31.96, 45.72], [31.96, 36.62], [37.89, 36.62]] },
  { no: 14, size: "20′ × 30′", facing: ["North"], areaSqm: 55.74, poly: [[44.24, 45.72], [38.1, 45.72], [38.1, 36.62], [44.24, 36.62]] },
  { no: 15, size: "20′ × 30′", facing: ["North"], areaSqm: 55.74, poly: [[50.38, 45.72], [44.45, 45.72], [44.45, 36.62], [50.38, 36.62]] },
  { no: 16, size: "20′ × 30′", facing: ["North"], areaSqm: 55.74, poly: [[56.73, 45.72], [50.59, 45.72], [50.59, 36.62], [56.73, 36.62]] },
  { no: 17, size: "20′ × 30′", facing: ["East", "North"], areaSqm: 55.74, poly: [[62.65, 37.89], [62.65, 45.72], [56.73, 45.72], [56.73, 36.62], [60.96, 36.62]] },
  { no: 18, size: "20′ × 30′", facing: ["South", "East"], areaSqm: 55.74, poly: [[62.87, 52.92], [61.38, 55.03], [56.94, 55.03], [56.73, 45.93], [62.87, 45.93]] },
  { no: 19, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[56.52, 55.03], [50.59, 55.03], [50.59, 45.93], [56.73, 45.93]] },
  { no: 20, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[44.45, 55.03], [44.45, 45.93], [50.38, 45.72], [50.38, 55.03]] },
  { no: 21, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[44.24, 55.03], [38.1, 54.82], [38.1, 45.93], [44.24, 45.93]] },
  { no: 22, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[37.47, 55.03], [31.96, 55.03], [31.96, 45.93], [37.89, 45.72], [37.89, 54.61]] },
  { no: 23, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[31.54, 55.03], [25.82, 55.03], [25.82, 45.72], [31.75, 45.93]] },
  { no: 24, size: "20′ × 30′", facing: ["South"], areaSqm: 55.74, poly: [[20.11, 55.03], [19.47, 54.61], [19.47, 45.93], [25.61, 45.72], [25.61, 55.03]] },
  { no: 25, size: "29′–35′ × 30′", facing: ["South"], areaSqm: 91.37, poly: [[19.26, 55.03], [10.8, 55.03], [8.89, 45.93], [19.47, 45.93]] },
  { no: 26, size: "35′–44′ × 57′", facing: ["North"], areaSqm: 219.76, poly: [[25.61, 79.8], [13.55, 79.8], [12.28, 62.44], [25.61, 62.44]] },
  { no: 27, size: "30′ × 56′", facing: ["North"], areaSqm: 158.17, poly: [[34.93, 79.8], [25.82, 79.8], [25.82, 62.44], [34.93, 62.44]] },
  { no: 28, size: "30′ × 56′", facing: ["North"], areaSqm: 157.47, poly: [[44.24, 79.8], [35.14, 79.8], [35.14, 62.44], [44.24, 62.44]] },
  { no: 29, size: "30′ × 56′", facing: ["North"], areaSqm: 157.47, poly: [[53.55, 79.8], [44.45, 79.8], [44.45, 62.44], [53.55, 62.44]] },
  { no: 30, size: "30′ × 56′", facing: ["East", "North"], areaSqm: 157.47, poly: [[62.65, 63.5], [62.65, 79.8], [53.76, 79.8], [53.76, 62.44], [61.6, 62.44]] },
  { no: 31, size: "30′ × 56′", facing: ["South", "East"], areaSqm: 157.47, poly: [[62.65, 96.1], [61.81, 96.31], [61.81, 96.94], [53.76, 97.16], [53.76, 79.8], [62.87, 79.8]] },
  { no: 32, size: "30′ × 56′", facing: ["South"], areaSqm: 157.47, poly: [[53.55, 97.16], [44.45, 97.16], [44.45, 79.8], [53.55, 79.8]] },
  { no: 33, size: "30′ × 56′", facing: ["South"], areaSqm: 157.47, poly: [[44.24, 97.16], [35.14, 97.16], [35.14, 79.8], [44.24, 79.8]] },
  { no: 34, size: "30′ × 56′", facing: ["South"], areaSqm: 157.47, poly: [[34.93, 97.16], [25.82, 96.94], [25.82, 79.8], [34.93, 79.8]] },
  { no: 35, size: "35′–40′ × 56′", facing: ["South"], areaSqm: 194.21, poly: [[25.61, 97.16], [15.03, 97.16], [13.55, 79.8], [25.61, 79.8]] },
  { no: 36, size: "29′–34′ × 55′", facing: ["North"], areaSqm: 160.95, poly: [[25.61, 121.5], [16.93, 121.5], [15.66, 104.78], [25.61, 104.78]] },
  { no: 37, size: "30′ × 55′", facing: ["North"], areaSqm: 153.29, poly: [[34.93, 121.5], [25.82, 121.5], [25.82, 104.78], [34.93, 104.78]] },
  { no: 38, size: "30′ × 55′", facing: ["North"], areaSqm: 153.29, poly: [[44.24, 121.5], [35.14, 121.5], [35.14, 104.78], [44.24, 104.78]] },
  { no: 39, size: "30′ × 55′", facing: ["North"], areaSqm: 153.29, poly: [[53.55, 121.5], [44.45, 121.5], [44.45, 104.78], [53.55, 104.78]] },
  { no: 40, size: "30′ × 55′", facing: ["East", "North"], areaSqm: 153.29, poly: [[62.65, 105.83], [62.87, 121.5], [53.55, 121.5], [53.76, 104.78], [61.6, 104.78]] },
  { no: 41, size: "35′ × 55′", facing: ["South", "East"], areaSqm: 178.84, poly: [[62.87, 137.16], [61.6, 138.43], [52.07, 138.43], [52.07, 121.71], [62.87, 121.71]] },
  { no: 42, size: "35′ × 55′", facing: ["South"], areaSqm: 178.84, poly: [[51.86, 138.64], [41.49, 138.43], [41.28, 121.71], [52.07, 121.71]] },
  { no: 43, size: "30′ × 52′–56′", facing: ["South"], areaSqm: 153.29, poly: [[41.06, 137.58], [40.64, 138.43], [31.96, 138.64], [31.96, 121.71], [41.06, 121.71]] },
  { no: 44, size: "34′–49′ × 55′ (irregular)", facing: ["South"], areaSqm: 248.19, poly: [[31.75, 138.43], [21.38, 138.64], [16.3, 135.47], [15.88, 133.14], [17.57, 128.69], [16.93, 121.71], [31.75, 121.92]] },
  { no: 45, size: "36′–41′ × 50′–51′", facing: ["North"], areaSqm: 181.76, poly: [[41.06, 163.62], [30.27, 163.62], [28.58, 148.17], [41.06, 148.17]] },
  { no: 46, size: "35′ × 50′", facing: ["North"], areaSqm: 162.58, poly: [[52.07, 162.98], [51.65, 163.62], [41.28, 163.62], [41.49, 148.17], [51.86, 148.17]] },
  { no: 48, size: "35′ × 54′–55′", facing: ["South", "East"], areaSqm: 177.21, poly: [[62.87, 178.86], [61.6, 180.34], [52.07, 180.55], [52.07, 163.62], [62.87, 163.83]] },
  { no: 49, size: "35′ × 53′", facing: ["South"], areaSqm: 173.96, poly: [[52.07, 180.55], [41.28, 180.55], [41.28, 163.62], [51.86, 163.62]] },
  { no: 50, size: "35′ × 53′", facing: ["South"], areaSqm: 174.8, poly: [[40.85, 180.55], [30.69, 180.55], [30.27, 163.62], [41.06, 163.62]] },
  { no: 51, size: "34′ × 51′", facing: ["North"], areaSqm: 165.83, poly: [[52.07, 209.13], [41.91, 208.7], [41.91, 193.25], [52.28, 193.25]] },
  { no: 52, size: "32′ × 54′", facing: ["North"], areaSqm: 160.54, poly: [[62.23, 209.76], [56.09, 209.55], [55.46, 209.13], [52.49, 209.34], [52.49, 193.25], [62.23, 193.25]] },
  { no: 53, size: "32′–33′ × 54′", facing: ["North"], areaSqm: 166.34, poly: [[72.6, 209.55], [72.18, 210.19], [62.23, 209.76], [62.44, 193.25], [72.39, 193.25]] },
  { no: 54, size: "32′ × 54′", facing: ["North"], areaSqm: 166.48, poly: [[82.34, 210.61], [72.6, 210.4], [72.6, 193.25], [82.34, 193.25]] },
  { no: 55, size: "32′ × 57′–60′", facing: ["North"], areaSqm: 174.66, poly: [[92.29, 211.46], [82.55, 210.82], [82.55, 193.25], [92.29, 193.25]] },
  { no: 56, size: "35′–36′ × 61′", facing: ["West", "South"], areaSqm: 200.07, poly: [[91.02, 180.55], [73.87, 180.55], [72.39, 179.07], [72.39, 170.18], [90.38, 169.97]] },
  { no: 57, size: "27′–33′ × 57′–59′", facing: ["West"], areaSqm: 163.0, poly: [[89.75, 161.71], [90.17, 169.76], [72.39, 169.76], [72.39, 159.39], [78.53, 159.39]] },
  { no: 58, size: "33′–35′ × 60′–64′", facing: ["West", "South"], areaSqm: 251.77, poly: [[90.81, 138.64], [73.87, 138.64], [72.39, 137.16], [72.39, 128.06], [91.44, 127.85]] },
  { no: 59, size: "34′ × 64′–66′", facing: ["West"], areaSqm: 205.32, poly: [[91.44, 127.85], [72.6, 127.85], [72.39, 117.48], [92.5, 117.26]] },
  { no: 60, size: "34′ × 66′–69′", facing: ["West"], areaSqm: 213.21, poly: [[92.71, 117.05], [72.39, 117.26], [72.39, 106.89], [93.35, 106.89]] },
  { no: 61, size: "30′ × 69′–72′", facing: ["West"], areaSqm: 196.49, poly: [[93.56, 106.68], [72.6, 106.68], [72.6, 97.37], [94.19, 97.58]] },
  { no: 62, size: "35′ × 38′–40′", facing: ["West", "South"], areaSqm: 126.81, poly: [[84.03, 54.61], [83.4, 55.03], [73.87, 55.03], [72.39, 52.92], [72.39, 44.24], [84.67, 44.24]] },
  { no: 63, size: "35′ × 40′–43′", facing: ["West"], areaSqm: 134.94, poly: [[84.67, 44.03], [72.6, 44.03], [72.39, 33.66], [85.51, 33.44]] },
  { no: 64, size: "35′ × 42′–46′", facing: ["West"], areaSqm: 144.7, poly: [[85.51, 33.23], [72.6, 33.23], [72.39, 22.86], [86.36, 22.65]] },
  { no: 65, size: "30′–34′ × 46′–49′", facing: ["West"], areaSqm: 141.21, poly: [[86.36, 22.44], [72.39, 22.44], [72.6, 12.28], [87, 13.34]] },
  { no: 471, label: "47N", size: "25′ × 35′", facing: ["East", "North"], areaSqm: 81.29, poly: [[62.87, 149.65], [62.87, 156.63], [52.07, 156.63], [52.07, 148.17], [61.6, 148.38]] },
  { no: 472, label: "47S", size: "25′ × 35′", facing: ["East"], areaSqm: 81.29, poly: [[62.87, 163.41], [52.07, 163.41], [52.07, 156.85], [62.65, 156.85]] },
  // the shop site beside plot 51, on the 40 ft road: 1,767 sq ft (unsold-plots list, Dec 2026)
  { no: 900, label: "Shop", kind: 'shop', size: "36′ × 49′–51′", facing: ["North"], areaSqm: 164.16, poly: [[41.7, 208.7], [31.12, 208.07], [30.69, 193.25], [41.7, 193.25]] },
];

const ROADS: Road[] = [
  { key: 'spine', label: '30 ft road', widthM: 9.14, centreline: [[67.63, 11.64], [67.63, 192.83]], tag: { at: [67.63, 102.24], dir: 'ns', w: 16, h: 3.2 }, poly: [[72.39, 193.25], [62.87, 193.25], [62.87, 11.22], [72.39, 11.85]] },
  { key: 'nw', label: '23 ft road', widthM: 7.01, centreline: [[28.26, 6.56], [28.26, 26.88]], tag: { at: [28.26, 16.72], dir: 'ns', w: 9.5, h: 2.9 }, poly: [[33.87, 9.1], [31.96, 9.53], [31.96, 27.31], [24.55, 27.31], [24.55, 6.99], [22.86, 6.14], [30.48, 8.68]] },
  { key: 'b1w', label: '23 ft road', widthM: 7.01, centreline: [[5.08, 32.81], [62.23, 32.81]], tag: { at: [33.66, 32.81], dir: 'ew', w: 16, h: 2.9 }, poly: [[5.5, 29.21], [23.28, 29.21], [24.55, 27.52], [31.96, 27.52], [33.44, 29.21], [37.89, 29.21], [38.1, 27.52], [38.31, 29.21], [44.03, 29.21], [44.24, 27.52], [44.45, 29.21], [61.38, 29.21], [62.65, 27.94], [62.65, 37.68], [61.17, 36.41], [7.2, 36.41], [6.77, 36.83], [6.99, 38.1], [4.66, 27.52], [5.08, 27.52]] },
  { key: 'b2w', label: '23 ft road', widthM: 7.01, centreline: [[10.58, 58.63], [62.23, 58.63]], tag: { at: [36.41, 58.63], dir: 'ew', w: 16, h: 2.9 }, poly: [[61.38, 55.03], [62.65, 53.76], [62.65, 63.71], [61.38, 62.23], [35.14, 62.23], [34.93, 63.92], [34.71, 62.23], [12.28, 62.23], [12.07, 63.92], [10.16, 53.34], [10.8, 55.03]] },
  { key: 'b3w', label: '23 ft road', widthM: 7.01, centreline: [[15.03, 100.97], [62.23, 100.97]], tag: { at: [38.63, 100.97], dir: 'ew', w: 16, h: 2.9 }, poly: [[34.71, 97.37], [34.93, 95.67], [35.14, 97.37], [61.38, 97.37], [62.65, 95.89], [62.65, 105.83], [61.38, 104.56], [35.14, 104.56], [34.93, 106.26], [34.71, 104.56], [15.66, 104.56], [15.45, 106.26], [14.61, 95.67], [15.03, 97.37]] },
  { key: 'b2e', label: '23 ft road', widthM: 7.01, centreline: [[73.03, 58.63], [117.69, 58.63]], tag: { at: [95.36, 58.63], dir: 'ew', w: 16, h: 2.9 }, poly: [[83.82, 55.03], [84.46, 53.34], [84.46, 55.03], [116.42, 55.03], [116.21, 53.34], [116.63, 53.34], [118.11, 63.92], [117.48, 62.23], [103.08, 62.44], [104.78, 63.92], [102.66, 62.23], [90.81, 62.23], [89.54, 63.08], [89.96, 63.5], [88.48, 63.92], [88.27, 63.29], [88.9, 63.29], [88.9, 62.87], [87.42, 63.08], [86.78, 62.23], [84.24, 62.23], [83.82, 62.65], [84.46, 63.5], [83.61, 63.71], [84.03, 63.08], [83.61, 62.23], [74.93, 62.23], [72.6, 63.5], [72.6, 53.76], [73.87, 55.03]] },
  { key: 'b4w', label: '30 ft road', widthM: 9.14, centreline: [[18.63, 143.3], [62.23, 143.3]], tag: { at: [40.43, 143.3], dir: 'ew', w: 16, h: 3.2 }, poly: [[61.38, 138.64], [62.65, 137.37], [62.65, 149.44], [61.17, 147.96], [28.79, 147.96], [28.36, 149.65], [27.52, 142.66], [18.2, 136.95], [21.17, 138.64]] },
  { key: 'b4e', label: '30 ft road', widthM: 9.14, centreline: [[73.03, 143.4], [90.81, 143.4]], tag: { at: [81.92, 143.4], dir: 'ew', w: 8.4, h: 3.2 }, poly: [[82.97, 143.72], [81.28, 149.65], [81.07, 147.96], [74.08, 147.96], [72.6, 149.23], [72.6, 137.58], [73.87, 138.64], [90.59, 138.64], [91.23, 136.95], [90.59, 144.57]] },
  { key: 'b5w', label: '40 ft road', widthM: 12.19, centreline: [[30.48, 187.01], [62.23, 187.01]], tag: { at: [46.36, 187.01], dir: 'ew', w: 14.7, h: 3.2 }, poly: [[30.69, 180.76], [60.75, 180.76], [62.65, 179.28], [62.65, 193.25], [52.49, 193.25], [52.28, 194.95], [52.07, 193.25], [30.9, 193.25], [30.48, 194.95], [30.06, 179.07], [30.48, 179.07]] },
  { key: 'b5e', label: '40 ft road', widthM: 12.19, centreline: [[73.03, 186.95], [92.08, 186.95]], tag: { at: [82.55, 186.95], dir: 'ew', w: 9, h: 3.2 }, poly: [[92.29, 193.46], [91.44, 193.04], [72.6, 193.25], [72.6, 179.49], [74.51, 180.76], [90.81, 180.76], [91.44, 179.07], [92.5, 194.95]] },
];

const AREAS: LayoutArea[] = [
  { key: 'res', label: 'Reserved', poly: [[78.32, 159.17], [72.6, 159.17], [72.39, 149.86], [73.87, 148.17], [81.07, 148.17]] },
  { key: 'park', label: 'Park', poly: [[94.9, 97.26], [72.52, 97.26], [72.52, 64.03], [118.18, 64.03], [121.6, 88.6], [96.4, 95.6]] },
];

const GATE: [Pt, Pt] = [[92.5, 179.37], [92.5, 194.65]];

/* ------------------------------ traffic ------------------------------ */
// Everyone keeps left. Lanes in metres.
const pub = (x: number, y: number): RoutePt => [x, y, 'public'];
const site = (x: number, y: number): RoutePt => [x, y, 'site'];
const OUT = 150; // end of the approach road drawn outside the arch
const WB40 = 190.0; // 40 ft road, westbound lane (south half)
const EB40 = 184.0; // 40 ft road, eastbound lane (north half)
const NB = 65.4; // 30 ft spine road, northbound lane (west half)
const SB = 69.9; // southbound lane (east half)

export const GREEN_PARADISE_LAYOUT: SiteLayout = {
  projectId: 'green-paradise',
  projectName: 'Vishthaw Green Paradise',
  aliases: ['Green Paradise', 'Sri Ramakrishna Nagar'],
  source: 'Green Paradise master layout in the project brochure',
  siteAreaSqm: 15700,
  boundary: BOUNDARY,
  roads: ROADS,
  reserved: AREAS,
  plots: PLOTS,
  startingStatus: Object.fromEntries(PLOTS.map((p) => [p.no, UNSOLD.includes(p.no) ? 'available' : 'sold'])),
  surroundings: {
    roads: [
      {
        key: 'approach',
        label: 'Approach road',
        widthM: 12.19,
        poly: [[92.6, 180.86], [OUT, 180.86], [OUT, 193.05], [92.6, 193.05]],
        centreline: [[93.5, 186.95], [OUT, 186.95]],
        tag: { at: [124, 186.95], dir: 'ew', w: 18, h: 3 },
      },
    ],
    areas: [],
  },
  gate: GATE,
  entrance: { kind: 'arch', english: 'Vishthaw Green Paradise', lines: ['WELCOME TO VISHTHAW GREEN PARADISE', 'SRI RAMAKRISHNA NAGAR'] },
  lights: ['spine', 'b1w', 'b2w', 'b3w', 'b2e', 'b4w', 'b5w', 'b5e'],
  traffic: {
    routes: {
      // a family drives in under the arch, turns up the main road, stops by the plots on the 23 ft road and drives back out
      visit: {
        pts: [
          pub(OUT, WB40), pub(94, WB40), site(90, WB40), site(NB, WB40), site(NB, 102.6), site(22, 102.6),
          site(22, 99.4), site(SB, 99.4), site(SB, EB40), site(90, EB40), pub(94, EB40), pub(OUT, EB40),
        ],
        dwellAt: [40, 102.6],
      },
      // a bike rides up to the top of the layout, looks round and comes back
      bike: {
        pts: [
          pub(OUT, 190.8), pub(94, 190.8), site(90, 190.8), site(64.6, 190.8), site(64.6, 34.6), site(14, 34.6),
          site(14, 31.0), site(70.7, 31.0), site(70.7, 183.2), site(90, 183.2), pub(94, 183.2), pub(OUT, 183.2),
        ],
      },
      // a car visits the park and the plots beside it
      park: {
        pts: [
          pub(OUT, WB40), pub(94, WB40), site(90, WB40), site(NB, WB40), site(NB, 56.9), site(108, 56.9),
          site(108, 60.4), site(SB, 60.4), site(SB, EB40), site(90, EB40), pub(94, EB40), pub(OUT, EB40),
        ],
        dwellAt: [96, 56.9],
      },
      // passing traffic on the approach road
      passIn: { pts: [pub(OUT, WB40 + 1), pub(96, WB40 + 1), site(91, WB40 + 1), site(NB - 0.8, WB40 + 1), site(NB - 0.8, 146), site(20, 146)] },
    },
    fleet: [
      { route: 'visit', kind: 'car', color: '#f2f0ea', phase: 0.04, rest: 2.5 },
      { route: 'bike', kind: 'bike', color: '#7d2b33', phase: 0.5, rest: 3, rider: '#e4c989' },
      { route: 'park', kind: 'car', color: '#c9a24b', phase: 0.62, rest: 2 },
      { route: 'passIn', kind: 'auto', color: '#f9c51f', phase: 0.3, rest: 4 },
    ],
  },
  camera: {
    orbit: { pos: [102, 116, 186], target: [-6, 0, 30] },
    orbitCompact: { pos: [150, 330, 250], target: [4, 0, 4] },
    top: 400,
    topCompact: 470,
    showcase: { radius: 330, phi: 0.95 },
  },
  facts: [
    { k: 'Layout roads', v: '23, 30 and 40 ft black-top' },
    { k: 'Plots', v: '66 plots and a shop site' },
    { k: 'Open space', v: 'Park beside the 30 ft road' },
    { k: 'Approval', v: 'DTCP approved' },
  ],
  notes: [
    'Plots, roads, the park and the shop site are traced from the master layout in the project brochure; areas are the brochure’s figures. North is taken as the top of the brochure plan.',
    'The entrance arch, approach road, street lights and trees in the 3D view are drawn for illustration. Ask us which plots are open today.',
  ],
  overview: [
    'Vishthaw Green Paradise is a DTCP approved layout of villa plots at Sri Ramakrishna Nagar, Thimmavaram, Chengalpattu, with 23, 30 and 40 ft black-top roads, street lights and a park.',
    'Open the 3D plot picker to see every plot’s size and facing and which ones are still available, then send a booking request or call us to fix a site visit.',
  ],
  heroImage: '/img/green-paradise-3d.jpg',
  shot: '/img/green-paradise-3d.jpg',
};
