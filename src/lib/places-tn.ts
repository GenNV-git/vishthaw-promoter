/**
 * Towns and Chennai areas with approximate centre coordinates, used for
 * "type your town" when the route service key (ORS_API_KEY) is not set.
 * Distances from these are estimates (straight line x 1.3), and are shown
 * as such. Add more places here as enquiries come in.
 */
export interface KnownPlace {
  name: string;
  lat: number;
  lng: number;
  region?: string;
  aka?: string[];
}

export const KNOWN_PLACES: KnownPlace[] = [
  // Chennai
  { name: 'Chennai Central', lat: 13.0827, lng: 80.2707, aka: ['chennai', 'madras', 'central', 'park town'] },
  { name: 'Egmore', lat: 13.0732, lng: 80.2609 },
  { name: 'T. Nagar', lat: 13.0418, lng: 80.2341, aka: ['t nagar', 'tnagar', 'thyagaraya nagar'] },
  { name: 'Anna Nagar', lat: 13.085, lng: 80.2101 },
  { name: 'Adyar', lat: 13.0012, lng: 80.2565 },
  { name: 'Mylapore', lat: 13.0368, lng: 80.2676 },
  { name: 'Nungambakkam', lat: 13.0569, lng: 80.2425 },
  { name: 'Kodambakkam', lat: 13.0521, lng: 80.2255 },
  { name: 'Vadapalani', lat: 13.05, lng: 80.2121 },
  { name: 'Ashok Nagar', lat: 13.037, lng: 80.212 },
  { name: 'K.K. Nagar', lat: 13.035, lng: 80.199, aka: ['kk nagar'] },
  { name: 'Saidapet', lat: 13.0213, lng: 80.2231 },
  { name: 'Guindy', lat: 13.0067, lng: 80.2206 },
  { name: 'Velachery', lat: 12.9815, lng: 80.218 },
  { name: 'Thiruvanmiyur', lat: 12.983, lng: 80.2594 },
  { name: 'Perungudi', lat: 12.9654, lng: 80.2461 },
  { name: 'Thoraipakkam', lat: 12.9416, lng: 80.2362 },
  { name: 'Sholinganallur', lat: 12.901, lng: 80.2279 },
  { name: 'Navalur', lat: 12.8459, lng: 80.2265 },
  { name: 'Siruseri', lat: 12.827, lng: 80.22 },
  { name: 'Kelambakkam', lat: 12.787, lng: 80.219 },
  { name: 'Pallikaranai', lat: 12.9349, lng: 80.2137 },
  { name: 'Madipakkam', lat: 12.964, lng: 80.199 },
  { name: 'Medavakkam', lat: 12.9171, lng: 80.1923 },
  { name: 'Nanganallur', lat: 12.98, lng: 80.187 },
  { name: 'Alandur', lat: 12.9975, lng: 80.2006 },
  { name: 'Chennai Airport', lat: 12.9941, lng: 80.1709, aka: ['airport', 'meenambakkam'] },
  { name: 'Pallavaram', lat: 12.9675, lng: 80.1491 },
  { name: 'Chromepet', lat: 12.9516, lng: 80.1462 },
  { name: 'Tambaram', lat: 12.9249, lng: 80.1, aka: ['tambaram east', 'tambaram west'] },
  { name: 'Selaiyur', lat: 12.91, lng: 80.14 },
  { name: 'Perungalathur', lat: 12.9047, lng: 80.0962 },
  { name: 'Vandalur', lat: 12.8919, lng: 80.081 },
  { name: 'Kilambakkam', lat: 12.874, lng: 80.081, aka: ['kilambakkam bus stand', 'kcbt'] },
  { name: 'Urapakkam', lat: 12.8669, lng: 80.0687 },
  { name: 'Guduvanchery', lat: 12.8448, lng: 80.0601, aka: ['guduvancheri'] },
  { name: 'Potheri', lat: 12.8231, lng: 80.0442 },
  { name: 'Kattankulathur', lat: 12.8231, lng: 80.0427, aka: ['srm'] },
  { name: 'Maraimalai Nagar', lat: 12.7916, lng: 80.0244, aka: ['maraimalainagar'] },
  { name: 'Singaperumal Koil', lat: 12.759, lng: 80.008, aka: ['singaperumalkoil'] },
  { name: 'Porur', lat: 13.0382, lng: 80.1565 },
  { name: 'Valasaravakkam', lat: 13.04, lng: 80.172 },
  { name: 'Koyambedu', lat: 13.0694, lng: 80.1948 },
  { name: 'Mogappair', lat: 13.0837, lng: 80.175 },
  { name: 'Ambattur', lat: 13.1143, lng: 80.1548 },
  { name: 'Avadi', lat: 13.1067, lng: 80.097 },
  { name: 'Poonamallee', lat: 13.0473, lng: 80.0945 },
  { name: 'Perambur', lat: 13.121, lng: 80.233 },
  { name: 'Madhavaram', lat: 13.1488, lng: 80.2306 },
  { name: 'Red Hills', lat: 13.1865, lng: 80.1999, aka: ['redhills'] },
  { name: 'Thiruvottiyur', lat: 13.1643, lng: 80.3001, aka: ['tiruvottiyur'] },
  // Around the site
  { name: 'Chengalpattu', lat: 12.6919, lng: 79.9763, aka: ['chengalpet', 'chingleput'] },
  { name: 'Padappai', lat: 12.879, lng: 80.0225 },
  { name: 'Oragadam', lat: 12.837, lng: 79.953 },
  { name: 'Sriperumbudur', lat: 12.9675, lng: 79.9419 },
  { name: 'Walajabad', lat: 12.792, lng: 79.823 },
  { name: 'Kanchipuram', lat: 12.8342, lng: 79.7036, aka: ['kancheepuram', 'kanchi'] },
  { name: 'Thiruporur', lat: 12.726, lng: 80.188, aka: ['tiruporur'] },
  { name: 'Mahabalipuram', lat: 12.6208, lng: 80.1945, aka: ['mamallapuram'] },
  { name: 'Thirukazhukundram', lat: 12.606, lng: 80.059, aka: ['tirukalukundram'] },
  { name: 'Kalpakkam', lat: 12.558, lng: 80.175 },
  { name: 'Madurantakam', lat: 12.5106, lng: 79.8838, aka: ['maduranthakam'] },
  { name: 'Uthiramerur', lat: 12.616, lng: 79.759 },
  { name: 'Acharapakkam', lat: 12.404, lng: 79.817 },
  { name: 'Tiruvallur', lat: 13.1431, lng: 79.9086, aka: ['thiruvallur'] },
  { name: 'Arakkonam', lat: 13.0806, lng: 79.667 },
  // Tamil Nadu and beyond
  { name: 'Tindivanam', lat: 12.234, lng: 79.655 },
  { name: 'Puducherry', lat: 11.9416, lng: 79.8083, aka: ['pondicherry', 'pondy'] },
  { name: 'Villupuram', lat: 11.9401, lng: 79.4861, aka: ['viluppuram'] },
  { name: 'Cuddalore', lat: 11.748, lng: 79.7714 },
  { name: 'Tiruvannamalai', lat: 12.2253, lng: 79.0747, aka: ['thiruvannamalai'] },
  { name: 'Vellore', lat: 12.9165, lng: 79.1325 },
  { name: 'Salem', lat: 11.6643, lng: 78.146 },
  { name: 'Tiruchirappalli', lat: 10.7905, lng: 78.7047, aka: ['trichy', 'tiruchi'] },
  { name: 'Thanjavur', lat: 10.787, lng: 79.1378, aka: ['tanjore'] },
  { name: 'Madurai', lat: 9.9252, lng: 78.1198 },
  { name: 'Coimbatore', lat: 11.0168, lng: 76.9558, aka: ['kovai'] },
  { name: 'Hosur', lat: 12.7409, lng: 77.8253 },
  { name: 'Bengaluru', lat: 12.9716, lng: 77.5946, region: 'Karnataka', aka: ['bangalore'] },
  { name: 'Tirupati', lat: 13.6288, lng: 79.4192, region: 'Andhra Pradesh' },
  { name: 'Nellore', lat: 14.4426, lng: 79.9865, region: 'Andhra Pradesh' },
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

/** Best match for what the visitor typed, or null. */
export function findKnownPlace(typed: string): KnownPlace | null {
  const q = norm(typed).replace(/\b(chennai|tamil nadu|tn|india)\b/g, '').trim() || norm(typed);
  if (q.length < 2) return null;
  const names = (p: KnownPlace) => [p.name, ...(p.aka ?? [])].map(norm);
  return (
    KNOWN_PLACES.find((p) => names(p).includes(q)) ??
    KNOWN_PLACES.find((p) => names(p).some((n) => n.startsWith(q) || q.startsWith(n))) ??
    KNOWN_PLACES.find((p) => names(p).some((n) => n.includes(q))) ??
    null
  );
}
