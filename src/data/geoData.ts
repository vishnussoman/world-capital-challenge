/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Geographic and Cartographic Data Engine
 * Uses authentic Natural Earth vector boundaries from world-atlas,
 * combined with d3-geo projections for 100% geographically accurate
 * country shapes, coastlines, and islands.
 */

import { feature } from 'topojson-client';
import * as d3 from 'd3-geo';
import worldAtlasData from 'world-atlas/countries-110m.json';
import { EXTENDED_COUNTRY_METADATA, ExtendedCountryMeta } from './extendedCountries';

export type ProjectionType = 'naturalEarth' | 'mercator' | 'equirectangular';
export type ContinentFilter = 'All' | 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania';

export interface CountryGeoFeature {
  id: string; // ISO numeric or alpha-3 code
  name: string;
  capital: string;
  continent: 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania';
  difficulty: 1 | 2 | 3 | 4; // 1: Easy, 2: Medium, 3: Hard, 4: World Master
  flag: string; // Emoji
  population: string;
  currency: string;
  funFact: string;
  hintNeighbors: string;
  // Bounding box [[minLon, minLat], [maxLon, maxLat]]
  bbox: [[number, number], [number, number]];
  // Centroid [lon, lat]
  centroid: [number, number];
  // Raw GeoJSON Feature from Natural Earth
  geoJson: any;
}

export interface ContinentPreset {
  name: string;
  label: string;
  centroid: [number, number];
  scale: number;
}

export const CONTINENT_PRESETS: ContinentPreset[] = [
  { name: 'world', label: 'Full Earth', centroid: [0, 20], scale: 1 },
  { name: 'europe', label: 'Europe', centroid: [15, 52], scale: 3.2 },
  { name: 'asia', label: 'Asia', centroid: [95, 34], scale: 2.1 },
  { name: 'africa', label: 'Africa', centroid: [20, 2], scale: 2.2 },
  { name: 'north_america', label: 'North America', centroid: [-98, 42], scale: 2.0 },
  { name: 'south_america', label: 'South America', centroid: [-60, -22], scale: 2.2 },
  { name: 'oceania', label: 'Oceania', centroid: [142, -26], scale: 2.4 }
];

// Progressive Challenge Stage configurations (unlocked sequentially)
export const DIFFICULTY_CONFIG = {
  1: {
    stageNumber: 1,
    label: 'Voyager',
    fullLabel: 'Stage 1 · Voyager',
    tierHint: 'Easy',
    unlockMinAccuracy: 0,
    description: '26 iconic nations with a relaxed 60s timer',
    timePerQuestion: 60,
    pointsPerCorrect: 100,
    hintCost: 20,
    maxHints: 3
  },
  2: {
    stageNumber: 2,
    label: 'Explorer',
    fullLabel: 'Stage 2 · Explorer',
    tierHint: 'Medium',
    unlockMinAccuracy: 70,
    description: '94 global nations with a 45s timer',
    timePerQuestion: 45,
    pointsPerCorrect: 200,
    hintCost: 35,
    maxHints: 2
  },
  3: {
    stageNumber: 3,
    label: 'Navigator',
    fullLabel: 'Stage 3 · Navigator',
    tierHint: 'Hard',
    unlockMinAccuracy: 75,
    description: '139 nations with tricky borders and a 35s timer',
    timePerQuestion: 35,
    pointsPerCorrect: 350,
    hintCost: 50,
    maxHints: 1
  },
  4: {
    stageNumber: 4,
    label: 'Legend',
    fullLabel: 'Stage 4 · Atlas Legend',
    tierHint: 'Master',
    unlockMinAccuracy: 80,
    description: 'All 168 sovereign nations, 25s timer, highest stakes',
    timePerQuestion: 25,
    pointsPerCorrect: 500,
    hintCost: 75,
    maxHints: 1
  }
} as const;

// Comprehensive Country Metadata Directory (Capitals, Flags, Continents, Trivia)
interface CountryMeta {
  capital: string;
  continent: 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania';
  difficulty: 1 | 2 | 3 | 4;
  flag: string;
  population: string;
  currency: string;
  funFact: string;
  hintNeighbors: string;
}

const COUNTRY_METADATA_MAP: Record<string, CountryMeta> = {
  'United States of America': {
    capital: 'Washington, D.C.',
    continent: 'North America',
    difficulty: 1,
    flag: '🇺🇸',
    population: '335M',
    currency: 'US Dollar ($)',
    funFact: 'Washington, D.C. is not part of any U.S. state and was planned by Pierre L\'Enfant in 1791.',
    hintNeighbors: 'Borders Canada to the north and Mexico to the south.'
  },
  'Canada': {
    capital: 'Ottawa',
    continent: 'North America',
    difficulty: 1,
    flag: '🇨🇦',
    population: '39M',
    currency: 'Canadian Dollar (C$)',
    funFact: 'Ottawa was selected as capital by Queen Victoria in 1857 because of its strategic inland defensibility.',
    hintNeighbors: 'Has the longest national coastline in the world and borders only the USA.'
  },
  'Mexico': {
    capital: 'Mexico City',
    continent: 'North America',
    difficulty: 1,
    flag: '🇲🇽',
    population: '128M',
    currency: 'Mexican Peso ($)',
    funFact: 'Mexico City was built on the ruins of the Aztec island capital Tenochtitlan on Lake Texcoco.',
    hintNeighbors: 'Borders the USA to the north, and Guatemala and Belize to the southeast.'
  },
  'Brazil': {
    capital: 'Brasília',
    continent: 'South America',
    difficulty: 1,
    flag: '🇧🇷',
    population: '215M',
    currency: 'Brazilian Real (R$)',
    funFact: 'Brasília was designed from scratch in 1956 in the shape of a colossal airplane by Oscar Niemeyer.',
    hintNeighbors: 'Borders nearly every South American country except Chile and Ecuador.'
  },
  'Argentina': {
    capital: 'Buenos Aires',
    continent: 'South America',
    difficulty: 1,
    flag: '🇦🇷',
    population: '46M',
    currency: 'Argentine Peso ($)',
    funFact: 'Buenos Aires boasts Avenida 9 de Julio, widely cited as the widest avenue in the world (16 lanes).',
    hintNeighbors: 'Southern Cone nation bordering Chile along the Andes, Bolivia, Paraguay, Brazil, and Uruguay.'
  },
  'Colombia': {
    capital: 'Bogotá',
    continent: 'South America',
    difficulty: 2,
    flag: '🇨🇴',
    population: '52M',
    currency: 'Colombian Peso ($)',
    funFact: 'Bogotá sits high in the northern Andes mountains at an elevation of 2,640 meters (8,660 ft).',
    hintNeighbors: 'Northwest corner of South America with coastlines on both the Pacific and Caribbean.'
  },
  'Chile': {
    capital: 'Santiago',
    continent: 'South America',
    difficulty: 2,
    flag: '🇨🇱',
    population: '19M',
    currency: 'Chilean Peso ($)',
    funFact: 'Santiago is framed by the dramatic snow-capped Andes mountains visible from downtown.',
    hintNeighbors: 'Extremely long, narrow country running over 4,300 km down the Pacific coast of South America.'
  },
  'Peru': {
    capital: 'Lima',
    continent: 'South America',
    difficulty: 2,
    flag: '🇵🇪',
    population: '34M',
    currency: 'Sol (S/)',
    funFact: 'Lima is the second largest desert capital in the world after Cairo, Egypt.',
    hintNeighbors: 'Western South America, home of Machu Picchu, bordering Ecuador, Colombia, Brazil, Bolivia, Chile.'
  },
  'United Kingdom': {
    capital: 'London',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇬🇧',
    population: '67M',
    currency: 'British Pound (£)',
    funFact: 'London was founded by the Romans as Londinium around 47 AD along the River Thames.',
    hintNeighbors: 'Island nation in northwestern Europe, across the English Channel from France.'
  },
  'France': {
    capital: 'Paris',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇫🇷',
    population: '68M',
    currency: 'Euro (€)',
    funFact: 'Paris is nicknamed the City of Light (La Ville Lumière) for its early adoption of gas street lights.',
    hintNeighbors: 'Hexagonal nation bordering Belgium, Germany, Switzerland, Italy, and Spain.'
  },
  'Germany': {
    capital: 'Berlin',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇩🇪',
    population: '84M',
    currency: 'Euro (€)',
    funFact: 'Berlin has around 1,700 bridges, more than Venice, Italy!',
    hintNeighbors: 'Central European power bordering nine nations including France, Poland, and Denmark.'
  },
  'Italy': {
    capital: 'Rome',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇮🇹',
    population: '59M',
    currency: 'Euro (€)',
    funFact: 'Rome, the Eternal City, encloses an entire independent sovereign country: Vatican City.',
    hintNeighbors: 'Famous boot-shaped peninsula jutting out into the Mediterranean Sea.'
  },
  'Spain': {
    capital: 'Madrid',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇪🇸',
    population: '48M',
    currency: 'Euro (€)',
    funFact: 'Madrid is Europe\'s second highest capital city (667m above sea level) after Andorra la Vella.',
    hintNeighbors: 'Occupies most of the Iberian Peninsula, bordering Portugal and France.'
  },
  'Russia': {
    capital: 'Moscow',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇷🇺',
    population: '144M',
    currency: 'Russian Ruble (₽)',
    funFact: 'Moscow\'s Red Square and Kremlin fortress have been the political epicenter of Russia for centuries.',
    hintNeighbors: 'Largest country by land area, spanning 11 time zones across Europe and Asia.'
  },
  'Japan': {
    capital: 'Tokyo',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇯🇵',
    population: '124M',
    currency: 'Japanese Yen (¥)',
    funFact: 'Tokyo was originally a small fishing village named Edo before becoming the imperial capital in 1868.',
    hintNeighbors: 'Island archipelago off the eastern coast of Asia in the Pacific Ocean.'
  },
  'China': {
    capital: 'Beijing',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇨🇳',
    population: '1.41B',
    currency: 'Chinese Yuan (¥)',
    funFact: 'Beijing was known as Khanbaliq when Marco Polo visited during the Yuan Dynasty.',
    hintNeighbors: 'Largest country in East Asia, bordering 14 other sovereign nations.'
  },
  'India': {
    capital: 'New Delhi',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇮🇳',
    population: '1.4B',
    currency: 'Indian Rupee (₹)',
    funFact: 'New Delhi was master-planned by British architects Edwin Lutyens and Herbert Baker.',
    hintNeighbors: 'South Asian subcontinent bounded by the Indian Ocean, Pakistan, China, and Nepal.'
  },
  'Australia': {
    capital: 'Canberra',
    continent: 'Oceania',
    difficulty: 1,
    flag: '🇦🇺',
    population: '26M',
    currency: 'Australian Dollar (A$)',
    funFact: 'Canberra was chosen as a compromise capital in 1908 because Sydney and Melbourne couldn\'t agree.',
    hintNeighbors: 'Island continent between the Indian and Pacific Oceans.'
  },
  'Egypt': {
    capital: 'Cairo',
    continent: 'Africa',
    difficulty: 1,
    flag: '🇪🇬',
    population: '110M',
    currency: 'Egyptian Pound (E£)',
    funFact: 'Cairo is the largest metropolitan area in the Arab world, right beside the Giza Pyramids.',
    hintNeighbors: 'Northeast Africa bordering Libya, Sudan, and Israel, controlling the Suez Canal.'
  },
  'South Africa': {
    capital: 'Pretoria',
    continent: 'Africa',
    difficulty: 1,
    flag: '🇿🇦',
    population: '60M',
    currency: 'South African Rand (R)',
    funFact: 'South Africa has 3 capitals: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).',
    hintNeighbors: 'Southern tip of Africa, surrounding the enclaved kingdom of Lesotho.'
  },
  'Nigeria': {
    capital: 'Abuja',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇳🇬',
    population: '220M',
    currency: 'Nigerian Naira (₦)',
    funFact: 'Abuja was built in the 1980s to replace Lagos as a neutral, centrally located capital.',
    hintNeighbors: 'Most populous country in Africa, bordering Niger, Chad, Cameroon, and Benin.'
  },
  'Kenya': {
    capital: 'Nairobi',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇰🇪',
    population: '54M',
    currency: 'Kenyan Shilling (KSh)',
    funFact: 'Nairobi is known as the "Green City in the Sun" and has a national park with wild lions right in the city.',
    hintNeighbors: 'East African nation bordering Ethiopia, Somalia, Tanzania, Uganda, and South Sudan.'
  },
  'Morocco': {
    capital: 'Rabat',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇲🇦',
    population: '37M',
    currency: 'Moroccan Dirham (MAD)',
    funFact: 'Rabat is home to the famous 12th-century Hassan Tower and the Royal Palace.',
    hintNeighbors: 'North African kingdom bordering Algeria and across the Strait of Gibraltar from Spain.'
  },
  'Saudi Arabia': {
    capital: 'Riyadh',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇸🇦',
    population: '36M',
    currency: 'Saudi Riyal (﷼)',
    funFact: 'Riyadh means "gardens" in Arabic, named for the natural oases in the desert plateau.',
    hintNeighbors: 'Occupies most of the Arabian Peninsula between the Red Sea and Persian Gulf.'
  },
  'Turkey': {
    capital: 'Ankara',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇹🇷',
    population: '85M',
    currency: 'Turkish Lira (₺)',
    funFact: 'Ankara replaced Istanbul as the capital of modern Turkey in 1923 under Atatürk.',
    hintNeighbors: 'Transcontinental bridge between Southeastern Europe and Western Asia.'
  },
  'South Korea': {
    capital: 'Seoul',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇰🇷',
    population: '51.7M',
    currency: 'South Korean Won (₩)',
    funFact: 'Seoul has been the capital for over 600 years since the Joseon Dynasty.',
    hintNeighbors: 'Southern half of the Korean Peninsula, bordering North Korea at the DMZ.'
  },
  'Indonesia': {
    capital: 'Jakarta',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇮🇩',
    population: '277M',
    currency: 'Indonesian Rupiah (Rp)',
    funFact: 'Indonesia is currently constructing a new future capital city named Nusantara on East Kalimantan.',
    hintNeighbors: 'World\'s largest island nation, spanning over 17,000 islands across the equator.'
  },
  'Thailand': {
    capital: 'Bangkok',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇹🇭',
    population: '71M',
    currency: 'Thai Baht (฿)',
    funFact: 'Bangkok\'s ceremonial Thai name has 168 letters, the longest place name in the world!',
    hintNeighbors: 'Southeast Asian nation bordering Myanmar, Laos, Cambodia, and Malaysia.'
  },
  'Vietnam': {
    capital: 'Hanoi',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇻🇳',
    population: '98M',
    currency: 'Vietnamese Dong (₫)',
    funFact: 'Hanoi celebrated its millennial anniversary in 2010, founded as Thăng Long in 1010.',
    hintNeighbors: 'S-shaped coastal country bordering China, Laos, and Cambodia.'
  },
  'Philippines': {
    capital: 'Manila',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇵🇭',
    population: '115M',
    currency: 'Philippine Peso (₱)',
    funFact: 'Manila was the Asian terminus of the famous Manila-Acapulco Galleon trade for 250 years.',
    hintNeighbors: 'Archipelago of over 7,000 islands in Southeast Asia.'
  },
  'Pakistan': {
    capital: 'Islamabad',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇵🇰',
    population: '240M',
    currency: 'Pakistani Rupee (₨)',
    funFact: 'Islamabad was constructed in the 1960s against the scenic backdrop of the Margalla Hills.',
    hintNeighbors: 'South Asian country bordering India, Afghanistan, Iran, and China.'
  },
  'Iran': {
    capital: 'Tehran',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇮🇷',
    population: '88M',
    currency: 'Iranian Rial (﷼)',
    funFact: 'Tehran sits at the foot of Mount Damavand, the highest peak in the Middle East.',
    hintNeighbors: 'Persian Gulf power bordering Iraq, Turkey, Armenia, Azerbaijan, Turkmenistan, Afghanistan, Pakistan.'
  },
  'Sweden': {
    capital: 'Stockholm',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇸🇪',
    population: '10.5M',
    currency: 'Swedish Krona (kr)',
    funFact: 'Stockholm is spread across 14 islands where Lake Mälaren flows into the Baltic Sea.',
    hintNeighbors: 'Scandinavian country bordering Norway to the west and Finland to the northeast.'
  },
  'Norway': {
    capital: 'Oslo',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇳🇴',
    population: '5.5M',
    currency: 'Norwegian Krone (kr)',
    funFact: 'Oslo hosts the Nobel Peace Prize ceremony each year in its City Hall.',
    hintNeighbors: 'Fjord-lined coast of western Scandinavia, bordering Sweden, Finland, and Russia.'
  },
  'Poland': {
    capital: 'Warsaw',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇵🇱',
    population: '37M',
    currency: 'Polish Złoty (zł)',
    funFact: 'Warsaw\'s historic Old Town was rebuilt from scratch after being 85% destroyed in WWII.',
    hintNeighbors: 'Central Europe, bordering Germany, Czechia, Slovakia, Ukraine, Belarus, and Lithuania.'
  },
  'Greece': {
    capital: 'Athens',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇬🇷',
    population: '10.4M',
    currency: 'Euro (€)',
    funFact: 'Athens is one of the world\'s oldest named cities, continuously inhabited for over 3,000 years.',
    hintNeighbors: 'Balkan peninsula country surrounded by the Ionian, Mediterranean, and Aegean seas.'
  },
  'Portugal': {
    capital: 'Lisbon',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇵🇹',
    population: '10.4M',
    currency: 'Euro (€)',
    funFact: 'Lisbon is older than Rome, with archaeological evidence of Phoenician settlements dating back to 1200 BC.',
    hintNeighbors: 'Western edge of the Iberian Peninsula, bordered only by Spain and the Atlantic Ocean.'
  },
  'Ireland': {
    capital: 'Dublin',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇮🇪',
    population: '5.1M',
    currency: 'Euro (€)',
    funFact: 'Dublin was settled by Vikings in the 9th century and named Dubh Linn ("Black Pool").',
    hintNeighbors: 'Emerald Isle sharing an island with Northern Ireland, west of Great Britain.'
  },
  'Switzerland': {
    capital: 'Bern',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇨🇭',
    population: '8.8M',
    currency: 'Swiss Franc (CHF)',
    funFact: 'Bern is legally considered a "Federal City" rather than a capital to respect canton independence.',
    hintNeighbors: 'Alpine heart of Europe, surrounded by France, Germany, Italy, Austria, and Liechtenstein.'
  },
  'Austria': {
    capital: 'Vienna',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇦🇹',
    population: '9M',
    currency: 'Euro (€)',
    funFact: 'Vienna has been named the world\'s most livable city multiple times and was home to Mozart and Beethoven.',
    hintNeighbors: 'Central Europe, bordering Germany, Czechia, Slovakia, Hungary, Slovenia, Italy, and Switzerland.'
  },
  'Netherlands': {
    capital: 'Amsterdam',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇳🇱',
    population: '18M',
    currency: 'Euro (€)',
    funFact: 'Amsterdam has more bicycles than residents and is built on over 10 million wooden piles.',
    hintNeighbors: 'Low-lying coastal country bordering Germany to the east and Belgium to the south.'
  },
  'New Zealand': {
    capital: 'Wellington',
    continent: 'Oceania',
    difficulty: 2,
    flag: '🇳🇿',
    population: '5.1M',
    currency: 'New Zealand Dollar (NZ$)',
    funFact: 'Wellington is the world\'s southernmost national capital city and is famous for its fierce winds.',
    hintNeighbors: 'Consists of North and South Islands southeast of Australia across the Tasman Sea.'
  },
  'Iceland': {
    capital: 'Reykjavik',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇮🇸',
    population: '380K',
    currency: 'Icelandic Króna (kr)',
    funFact: 'Reykjavik is the world\'s northernmost capital of a sovereign state.',
    hintNeighbors: 'Volcanic island in the North Atlantic, just south of the Arctic Circle.'
  },
  'Madagascar': {
    capital: 'Antananarivo',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇲🇬',
    population: '29M',
    currency: 'Malagasy Ariary (Ar)',
    funFact: 'Antananarivo was originally known as the "City of the Thousand" in Malagasy.',
    hintNeighbors: 'Large island nation off the southeast coast of mainland Africa in the Indian Ocean.'
  },
  'Kazakhstan': {
    capital: 'Astana',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇰🇿',
    population: '20M',
    currency: 'Kazakhstani Tenge (₸)',
    funFact: 'Astana is the second-coldest national capital in the world after Ulaanbaatar, Mongolia.',
    hintNeighbors: 'World\'s largest landlocked country, bordering Russia, China, and Uzbekistan.'
  },
  'Bhutan': {
    capital: 'Thimphu',
    continent: 'Asia',
    difficulty: 4,
    flag: '🇧🇹',
    population: '780K',
    currency: 'Ngultrum (Nu.)',
    funFact: 'Thimphu is one of the only capital cities in the world without a single traffic light.',
    hintNeighbors: 'Landlocked Himalayan kingdom nestled between India and China.'
  },
  'Fiji': {
    capital: 'Suva',
    continent: 'Oceania',
    difficulty: 4,
    flag: '🇫🇯',
    population: '930K',
    currency: 'Fijian Dollar (FJ$)',
    funFact: 'Suva is the bustling political and cultural hub of the South Pacific islands.',
    hintNeighbors: 'Melanesian archipelago in the South Pacific Ocean, northeast of New Zealand.'
  },
  'Mongolia': {
    capital: 'Ulaanbaatar',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇲🇳',
    population: '3.4M',
    currency: 'Tögrög (₮)',
    funFact: 'Ulaanbaatar is the coldest national capital city in the world by average temperature.',
    hintNeighbors: 'Landlocked nation bordered entirely by Russia to the north and China to the south.'
  },
  'Algeria': {
    capital: 'Algiers',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇩🇿',
    population: '45M',
    currency: 'Algerian Dinar (DA)',
    funFact: 'Algiers is known as "Alger la Blanche" (Algiers the White) for its whitewashed hillside buildings.',
    hintNeighbors: 'Largest country in Africa by land area, situated on the Mediterranean coast.'
  },
  'Ethiopia': {
    capital: 'Addis Ababa',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇪🇹',
    population: '123M',
    currency: 'Ethiopian Birr (Br)',
    funFact: 'Addis Ababa means "New Flower" and is the diplomatic capital of Africa, hosting the AU headquarters.',
    hintNeighbors: 'Horn of Africa nation bordering Eritrea, Djibouti, Somalia, Kenya, and Sudan.'
  },
  'Ukraine': {
    capital: 'Kyiv',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇺🇦',
    population: '38M',
    currency: 'Ukrainian Hryvnia (₴)',
    funFact: 'Kyiv is one of the oldest cities in Eastern Europe, founded on the banks of the Dnipro River.',
    hintNeighbors: 'Largest wholly European country, bordering Poland, Slovakia, Hungary, Romania, Moldova, and Belarus.'
  },
  'Finland': {
    capital: 'Helsinki',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇫🇮',
    population: '5.5M',
    currency: 'Euro (€)',
    funFact: 'Helsinki has been named one of the world\'s happiest cities and has over 300 islands.',
    hintNeighbors: 'Nordic country bordering Sweden, Norway, and Russia on the Gulf of Finland.'
  }
};

// Merge primary curated entries with complete verified 124-country extended metadata
const COMPLETE_COUNTRY_METADATA: Record<string, ExtendedCountryMeta> = {
  ...EXTENDED_COUNTRY_METADATA,
  ...COUNTRY_METADATA_MAP
};

function getMetadataForCountry(name: string): ExtendedCountryMeta {
  if (COMPLETE_COUNTRY_METADATA[name]) {
    return COMPLETE_COUNTRY_METADATA[name];
  }

  return {
    capital: 'Unknown',
    continent: 'Europe',
    difficulty: 4,
    flag: '🌍',
    population: '—',
    currency: '—',
    funFact: `${name} is a mapped territory on the global atlas.`,
    hintNeighbors: `Explore ${name} on the interactive map.`,
    quizEligible: false
  };
}

// Convert world atlas TopoJSON to GeoJSON FeatureCollection
const rawCountryFeatures = feature(
  worldAtlasData as any,
  (worldAtlasData as any).objects.countries
) as any;

export const GLOBAL_LAND_GEOJSON = feature(
  worldAtlasData as any,
  (worldAtlasData as any).objects.land
) as any;

// Process all 176 authentic countries & territories into CountryGeoFeature
export const WORLD_COUNTRIES_DATA: CountryGeoFeature[] = rawCountryFeatures.features
  .filter((f: any) => f.properties && f.properties.name && f.properties.name !== 'Antarctica')
  .map((f: any) => {
    const rawName = f.properties.name;
    const meta = getMetadataForCountry(rawName);

    // Compute geographic bounds [[minLon, minLat], [maxLon, maxLat]]
    const bounds = d3.geoBounds(f);
    // Compute spherical centroid [lon, lat]
    const centroid = d3.geoCentroid(f);

    // Safe fallback for centroid if NaN
    const safeCentroid: [number, number] = [
      isNaN(centroid[0]) ? 0 : centroid[0],
      isNaN(centroid[1]) ? 0 : centroid[1]
    ];

    return {
      id: String(f.id || rawName.substring(0, 3).toUpperCase()),
      name: rawName,
      capital: meta.capital,
      continent: meta.continent,
      difficulty: meta.difficulty,
      flag: meta.flag,
      population: meta.population,
      currency: meta.currency,
      funFact: meta.funFact,
      hintNeighbors: meta.hintNeighbors,
      bbox: bounds,
      centroid: safeCentroid,
      geoJson: f
    };
  });

// All verified quiz-eligible sovereign nations (excludes uninhabited/non-sovereign territories)
export const COUNTRIES_DATA: CountryGeoFeature[] = WORLD_COUNTRIES_DATA.filter(c => {
  const meta = COMPLETE_COUNTRY_METADATA[c.name];
  return meta !== undefined && meta.quizEligible !== false;
});

/**
 * Deterministic 5-nation Daily World Challenge generator.
 * Uses the local calendar date (YYYY-MM-DD) to produce the exact same
 * 5-nation global run (spanning distinct continents) with zero backend cost.
 */
export function getDailyChallengeCountries(dateKey: string): CountryGeoFeature[] {
  // FNV-1a 32-bit hash of the date string
  let seed = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    seed ^= dateKey.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const nextRand = () => {
    seed += 0x6d2b79f5;
    let t = seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Sort deterministically by ID first so bundle order never changes the seed
  const sorted = [...COUNTRIES_DATA].sort((a, b) => a.id.localeCompare(b.id));
  const pool = [...sorted];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // Pick 5 nations prioritizing distinct continents and a balanced difficulty curve
  const chosen: CountryGeoFeature[] = [];
  const usedContinents = new Set<string>();

  for (const country of pool) {
    if (chosen.length >= 5) break;
    if (!usedContinents.has(country.continent)) {
      chosen.push(country);
      usedContinents.add(country.continent);
    }
  }

  for (const country of pool) {
    if (chosen.length >= 5) break;
    if (!chosen.some(c => c.id === country.id)) {
      chosen.push(country);
    }
  }

  return chosen;
}

/**
 * Returns a D3 Cartographic Projection fitted to dimensions
 */
export function createMapProjection(
  type: ProjectionType = 'naturalEarth',
  width: number = 1200,
  height: number = 640
): d3.GeoProjection {
  let proj: d3.GeoProjection;

  if (type === 'mercator') {
    proj = d3.geoMercator();
  } else if (type === 'equirectangular') {
    proj = d3.geoEquirectangular();
  } else {
    proj = d3.geoNaturalEarth1();
  }

  return proj.fitExtent([[15, 15], [width - 15, height - 15]], rawCountryFeatures);
}

/**
 * Helper to convert coordinates [lon, lat] to projected canvas coordinates [x, y]
 */
export function projectCoordinates(
  proj: d3.GeoProjection,
  lon: number,
  lat: number
): [number, number] {
  const result = proj([lon, lat]);
  if (!result || isNaN(result[0]) || isNaN(result[1])) {
    return [0, 0];
  }
  return [result[0], result[1]];
}
