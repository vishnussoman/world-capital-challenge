/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Extended Verified Country Metadata Directory
 * Ensures all 176 mapped countries and territories in world-atlas/countries-110m.json
 * have factually accurate capitals, continents, flags, currencies, populations,
 * neighbor hints, and trivia — eliminating all placeholder fallback strings.
 */

export interface ExtendedCountryMeta {
  capital: string;
  continent: 'Africa' | 'Asia' | 'Europe' | 'North America' | 'South America' | 'Oceania';
  difficulty: 1 | 2 | 3 | 4;
  flag: string;
  population: string;
  currency: string;
  funFact: string;
  hintNeighbors: string;
  /** Non-sovereign or uninhabited territories remain explorable on the map but excluded from quiz decks */
  quizEligible?: boolean;
}

export const EXTENDED_COUNTRY_METADATA: Record<string, ExtendedCountryMeta> = {
  'Afghanistan': {
    capital: 'Kabul',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇦🇫',
    population: '42M',
    currency: 'Afghan Afghani (؋)',
    funFact: 'Kabul sits in a high mountain valley over 1,790 meters above sea level in the Hindu Kush.',
    hintNeighbors: 'Landlocked Central/South Asian nation bordering Pakistan, Iran, Turkmenistan, Uzbekistan, and Tajikistan.'
  },
  'Albania': {
    capital: 'Tirana',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇦🇱',
    population: '2.8M',
    currency: 'Albanian Lek (L)',
    funFact: 'Tirana is famed for its colorful painted apartment facades and vibrant café culture.',
    hintNeighbors: 'Balkan nation on the Adriatic Sea bordering Greece, North Macedonia, Kosovo, and Montenegro.'
  },
  'Angola': {
    capital: 'Luanda',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇦🇴',
    population: '36M',
    currency: 'Angolan Kwanza (Kz)',
    funFact: 'Luanda is one of Africa\'s largest Portuguese-speaking capitals, founded along a natural Atlantic bay in 1576.',
    hintNeighbors: 'Southern African Atlantic nation bordering Namibia, Zambia, and the Democratic Republic of the Congo.'
  },
  'Armenia': {
    capital: 'Yerevan',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇦🇲',
    population: '2.8M',
    currency: 'Armenian Dram (֏)',
    funFact: 'Yerevan is called the "Pink City" because many buildings are built from rose-tinted volcanic tuff stone.',
    hintNeighbors: 'Caucasus nation bordering Georgia, Azerbaijan, Iran, and Turkey.'
  },
  'Azerbaijan': {
    capital: 'Baku',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇦🇿',
    population: '10.1M',
    currency: 'Azerbaijani Manat (₼)',
    funFact: 'Baku sits 28 meters below sea level on the Caspian Sea, making it the lowest-lying national capital on Earth.',
    hintNeighbors: 'Caucasus nation on the Caspian Sea bordering Russia, Georgia, Armenia, and Iran.'
  },
  'Bahamas': {
    capital: 'Nassau',
    continent: 'North America',
    difficulty: 2,
    flag: '🇧🇸',
    population: '410K',
    currency: 'Bahamian Dollar (B$)',
    funFact: 'Nassau is located on New Providence Island and was once a famous 18th-century pirate stronghold.',
    hintNeighbors: 'Atlantic archipelago located southeast of Florida and north of Cuba.'
  },
  'Bangladesh': {
    capital: 'Dhaka',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇧🇩',
    population: '173M',
    currency: 'Bangladeshi Taka (৳)',
    funFact: 'Dhaka is known as the Rickshaw Capital of the World and sits on the fertile Ganges-Brahmaputra delta.',
    hintNeighbors: 'South Asian nation surrounded mostly by India, with Myanmar to the southeast and the Bay of Bengal to the south.'
  },
  'Belarus': {
    capital: 'Minsk',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇧🇾',
    population: '9.2M',
    currency: 'Belarusian Ruble (Br)',
    funFact: 'Minsk is renowned for its wide tree-lined avenues and expansive public parks.',
    hintNeighbors: 'Landlocked Eastern European nation bordering Russia, Ukraine, Poland, Lithuania, and Latvia.'
  },
  'Belgium': {
    capital: 'Brussels',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇧🇪',
    population: '11.7M',
    currency: 'Euro (€)',
    funFact: 'Brussels serves as the de facto capital of the European Union and is world-famous for its Grand Place.',
    hintNeighbors: 'Western European nation bordering France, the Netherlands, Germany, and Luxembourg.'
  },
  'Belize': {
    capital: 'Belmopan',
    continent: 'North America',
    difficulty: 4,
    flag: '🇧🇿',
    population: '410K',
    currency: 'Belize Dollar (BZ$)',
    funFact: 'Belmopan was built inland in 1970 after Hurricane Hattie devastated the former coastal capital, Belize City.',
    hintNeighbors: 'Central American Caribbean nation bordering Mexico to the north and Guatemala to the west and south.'
  },
  'Benin': {
    capital: 'Porto-Novo',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇧🇯',
    population: '13.7M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'While Porto-Novo is the official capital of Benin, Cotonou is the country\'s largest city and seat of government.',
    hintNeighbors: 'West African nation on the Gulf of Guinea between Togo and Nigeria.'
  },
  'Bolivia': {
    capital: 'Sucre',
    continent: 'South America',
    difficulty: 3,
    flag: '🇧🇴',
    population: '12.4M',
    currency: 'Bolivian Boliviano (Bs)',
    funFact: 'Sucre is Bolivia\'s constitutional capital, while La Paz serves as the high-altitude seat of government.',
    hintNeighbors: 'Landlocked Andean nation bordering Brazil, Paraguay, Argentina, Chile, and Peru.'
  },
  'Bosnia and Herz.': {
    capital: 'Sarajevo',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇧🇦',
    population: '3.2M',
    currency: 'Convertible Mark (KM)',
    funFact: 'Sarajevo hosted the 1984 Winter Olympics and blends Ottoman, Austro-Hungarian, and Balkan heritage.',
    hintNeighbors: 'Balkan nation bordering Croatia, Serbia, and Montenegro.'
  },
  'Botswana': {
    capital: 'Gaborone',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇧🇼',
    population: '2.7M',
    currency: 'Botswana Pula (P)',
    funFact: 'Botswana is home to the Okavango Delta, one of the world\'s largest inland river deltas.',
    hintNeighbors: 'Landlocked Southern African nation bordering South Africa, Namibia, Zambia, and Zimbabwe.'
  },
  'Brunei': {
    capital: 'Bandar Seri Begawan',
    continent: 'Asia',
    difficulty: 4,
    flag: '🇧🇳',
    population: '450K',
    currency: 'Brunei Dollar (B$)',
    funFact: 'Bandar Seri Begawan features Kampong Ayer, a historic water village built on stilts over the Brunei River.',
    hintNeighbors: 'Small sultanate on the northern coast of Borneo, surrounded by Malaysia and the South China Sea.'
  },
  'Bulgaria': {
    capital: 'Sofia',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇧🇬',
    population: '6.4M',
    currency: 'Bulgarian Lev (лв)',
    funFact: 'Sofia is one of Europe\'s oldest cities, founded over 7,000 years ago at the foot of Vitosha Mountain.',
    hintNeighbors: 'Southeastern European nation on the Black Sea bordering Romania, Serbia, North Macedonia, Greece, and Turkey.'
  },
  'Burkina Faso': {
    capital: 'Ouagadougou',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇧🇫',
    population: '23M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'Ouagadougou hosts FESPACO, the largest African film festival on the continent.',
    hintNeighbors: 'Landlocked West African nation bordered by Mali, Niger, Benin, Togo, Ghana, and Côte d\'Ivoire.'
  },
  'Burundi': {
    capital: 'Gitega',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇧🇮',
    population: '13.2M',
    currency: 'Burundian Franc (FBu)',
    funFact: 'Burundi officially moved its political capital from Bujumbura to centrally located Gitega in 2019.',
    hintNeighbors: 'East African Great Lakes nation bordering Rwanda, Tanzania, and the Democratic Republic of the Congo.'
  },
  'Cambodia': {
    capital: 'Phnom Penh',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇰🇭',
    population: '17M',
    currency: 'Cambodian Riel (៛)',
    funFact: 'Phnom Penh sits at the scenic confluence of the Mekong, Tonlé Sap, and Bassac rivers.',
    hintNeighbors: 'Southeast Asian nation bordering Thailand, Laos, and Vietnam.'
  },
  'Cameroon': {
    capital: 'Yaoundé',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇨🇲',
    population: '28.6M',
    currency: 'Central African CFA Franc (FCFA)',
    funFact: 'Yaoundé is nicknamed the "City of Seven Hills" and is one of Africa\'s few bilingual French-English capitals.',
    hintNeighbors: 'Central African nation bordering Nigeria, Chad, Central African Republic, Congo, Gabon, and Equatorial Guinea.'
  },
  'Central African Rep.': {
    capital: 'Bangui',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇨🇫',
    population: '5.7M',
    currency: 'Central African CFA Franc (FCFA)',
    funFact: 'Bangui lies along the northern bank of the Ubangi River right across from the Democratic Republic of the Congo.',
    hintNeighbors: 'Landlocked Central African nation bordering Chad, Sudan, South Sudan, DR Congo, Congo, and Cameroon.'
  },
  'Chad': {
    capital: "N'Djamena",
    continent: 'Africa',
    difficulty: 3,
    flag: '🇹🇩',
    population: '18.3M',
    currency: 'Central African CFA Franc (FCFA)',
    funFact: "N'Djamena is located where the Chari and Logone rivers meet near the border with Cameroon.",
    hintNeighbors: 'Landlocked Saharan-Sahel nation bordering Libya, Sudan, Central African Republic, Cameroon, Nigeria, and Niger.'
  },
  'Congo': {
    capital: 'Brazzaville',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇨🇬',
    population: '6.1M',
    currency: 'Central African CFA Franc (FCFA)',
    funFact: 'Brazzaville and Kinshasa sit directly across the Congo River from each other — the world\'s two closest national capitals.',
    hintNeighbors: 'Central African nation bordering Gabon, Cameroon, Central African Republic, DR Congo, and Angola (Cabinda).'
  },
  'Costa Rica': {
    capital: 'San José',
    continent: 'North America',
    difficulty: 2,
    flag: '🇨🇷',
    population: '5.2M',
    currency: 'Costa Rican Colón (₡)',
    funFact: 'Costa Rica abolished its standing army in 1948 and protects over a quarter of its land as national parks.',
    hintNeighbors: 'Central American nation nestled between Nicaragua to the north and Panama to the south.'
  },
  'Croatia': {
    capital: 'Zagreb',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇭🇷',
    population: '3.9M',
    currency: 'Euro (€)',
    funFact: 'Croatia\'s Adriatic coastline features more than 1,200 islands, islets, and reefs.',
    hintNeighbors: 'Crescent-shaped European nation bordering Slovenia, Hungary, Serbia, Bosnia and Herzegovina, and Montenegro.'
  },
  'Cuba': {
    capital: 'Havana',
    continent: 'North America',
    difficulty: 1,
    flag: '🇨🇺',
    population: '11.1M',
    currency: 'Cuban Peso (CUP)',
    funFact: 'Old Havana is a UNESCO World Heritage site famous for its Spanish colonial plazas and vintage classic cars.',
    hintNeighbors: 'Largest island nation in the Caribbean, situated south of Florida and west of Haiti.'
  },
  'Cyprus': {
    capital: 'Nicosia',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇨🇾',
    population: '1.3M',
    currency: 'Euro (€)',
    funFact: 'Nicosia is the world\'s last divided national capital, encircled by 16th-century Venetian star-shaped walls.',
    hintNeighbors: 'Eastern Mediterranean island nation located south of Turkey and west of Syria and Lebanon.'
  },
  'Czechia': {
    capital: 'Prague',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇨🇿',
    population: '10.9M',
    currency: 'Czech Koruna (Kč)',
    funFact: 'Prague is nicknamed the "City of a Hundred Spires" and is home to the world\'s largest ancient castle complex.',
    hintNeighbors: 'Landlocked Central European nation bordering Germany, Poland, Slovakia, and Austria.'
  },
  "Côte d'Ivoire": {
    capital: 'Yamoussoukro',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇨🇮',
    population: '29M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'Yamoussoukro is home to the Basilica of Our Lady of Peace, one of the largest churches in the world.',
    hintNeighbors: 'West African nation on the Gulf of Guinea between Liberia and Ghana.'
  },
  'Dem. Rep. Congo': {
    capital: 'Kinshasa',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇨🇩',
    population: '102M',
    currency: 'Congolese Franc (FC)',
    funFact: 'Kinshasa is the world\'s largest French-speaking urban area by population.',
    hintNeighbors: 'Vast Central African nation bordering nine countries including Congo, Uganda, Rwanda, Tanzania, Zambia, and Angola.'
  },
  'Denmark': {
    capital: 'Copenhagen',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇩🇰',
    population: '5.9M',
    currency: 'Danish Krone (kr)',
    funFact: 'Copenhagen has more bicycles than cars and is connected to Malmö, Sweden by the Øresund Bridge-Tunnel.',
    hintNeighbors: 'Scandinavian nation on the Jutland Peninsula north of Germany and southwest of Sweden.'
  },
  'Djibouti': {
    capital: 'Djibouti',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇩🇯',
    population: '1.1M',
    currency: 'Djiboutian Franc (Fdj)',
    funFact: 'Lake Assal in Djibouti is the lowest point in Africa and one of the saltiest lakes on Earth.',
    hintNeighbors: 'Horn of Africa nation at the Bab el-Mandeb strait, bordering Eritrea, Ethiopia, and Somalia.'
  },
  'Dominican Rep.': {
    capital: 'Santo Domingo',
    continent: 'North America',
    difficulty: 2,
    flag: '🇩🇴',
    population: '11.3M',
    currency: 'Dominican Peso (RD$)',
    funFact: 'Founded in 1496, Santo Domingo is the oldest continuously inhabited European-established city in the Americas.',
    hintNeighbors: 'Occupies the eastern two-thirds of the Caribbean island of Hispaniola, bordering Haiti to the west.'
  },
  'Ecuador': {
    capital: 'Quito',
    continent: 'South America',
    difficulty: 2,
    flag: '🇪🇨',
    population: '18.2M',
    currency: 'US Dollar ($)',
    funFact: 'At 2,850 meters elevation, Quito is the second-highest official capital city in the world and lies just south of the Equator.',
    hintNeighbors: 'Andean Pacific nation bordering Colombia to the north and Peru to the east and south.'
  },
  'El Salvador': {
    capital: 'San Salvador',
    continent: 'North America',
    difficulty: 3,
    flag: '🇸🇻',
    population: '6.3M',
    currency: 'US Dollar ($)',
    funFact: 'El Salvador is known as the "Land of Volcanoes" with more than 20 volcanoes across its compact territory.',
    hintNeighbors: 'Smallest mainland Central American nation, bordering Guatemala and Honduras on the Pacific coast.'
  },
  'Eq. Guinea': {
    capital: 'Malabo',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇬🇶',
    population: '1.7M',
    currency: 'Central African CFA Franc (FCFA)',
    funFact: 'Equatorial Guinea is the only sovereign African nation where Spanish is an official language.',
    hintNeighbors: 'Central African nation split between mainland Rio Muni (between Cameroon and Gabon) and Bioko Island.'
  },
  'Eritrea': {
    capital: 'Asmara',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇪🇷',
    population: '3.7M',
    currency: 'Eritrean Nakfa (Nfk)',
    funFact: 'Asmara\'s early 20th-century modernist architecture is recognized as a UNESCO World Heritage site.',
    hintNeighbors: 'Red Sea nation in the Horn of Africa bordering Sudan, Ethiopia, and Djibouti.'
  },
  'Estonia': {
    capital: 'Tallinn',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇪🇪',
    population: '1.37M',
    currency: 'Euro (€)',
    funFact: 'Tallinn boasts one of Northern Europe\'s best-preserved medieval Old Towns and pioneered digital e-governance.',
    hintNeighbors: 'Northernmost Baltic state, bordering Latvia to the south, Russia to the east, and facing Finland across the gulf.'
  },
  'Falkland Is.': {
    capital: 'Stanley',
    continent: 'South America',
    difficulty: 4,
    flag: '🇫🇰',
    population: '3.7K',
    currency: 'Falkland Islands Pound (£)',
    funFact: 'The Falkland Islands archipelago is home to far more penguins and sheep than human residents.',
    hintNeighbors: 'South Atlantic archipelago located roughly 480 km east of southern Patagonia.',
    quizEligible: false
  },
  'Fr. S. Antarctic Lands': {
    capital: 'Port-aux-Français',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇹🇫',
    population: '200 (seasonal)',
    currency: 'Euro (€)',
    funFact: 'These remote southern Indian Ocean islands host scientific research stations and vast sub-Antarctic wildlife reserves.',
    hintNeighbors: 'Remote French overseas territory in the southern Indian Ocean.',
    quizEligible: false
  },
  'Gabon': {
    capital: 'Libreville',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇬🇦',
    population: '2.4M',
    currency: 'Central African CFA Franc (FCFA)',
    funFact: 'Nearly 88% of Gabon is covered by lush equatorial rainforest, earning it the title of one of Earth\'s carbon-negative nations.',
    hintNeighbors: 'Central African Atlantic nation bordering Equatorial Guinea, Cameroon, and the Republic of the Congo.'
  },
  'Gambia': {
    capital: 'Banjul',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇬🇲',
    population: '2.7M',
    currency: 'Gambian Dalasi (D)',
    funFact: 'The Gambia is the smallest country on mainland Africa, tracing the winding banks of the Gambia River.',
    hintNeighbors: 'Narrow West African nation surrounded almost completely by Senegal, with a short Atlantic coast.'
  },
  'Georgia': {
    capital: 'Tbilisi',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇬🇪',
    population: '3.7M',
    currency: 'Georgian Lari (₾)',
    funFact: 'Georgia is widely recognized as the birthplace of wine, with winemaking evidence dating back 8,000 years.',
    hintNeighbors: 'Black Sea Caucasus nation bordering Russia, Azerbaijan, Armenia, and Turkey.'
  },
  'Ghana': {
    capital: 'Accra',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇬🇭',
    population: '34M',
    currency: 'Ghanaian Cedi (₵)',
    funFact: 'In 1957, Ghana became the first sub-Saharan African country to achieve independence from colonial rule.',
    hintNeighbors: 'West African nation on the Gulf of Guinea between Côte d\'Ivoire and Togo, south of Burkina Faso.'
  },
  'Greenland': {
    capital: 'Nuuk',
    continent: 'North America',
    difficulty: 2,
    flag: '🇬🇱',
    population: '56K',
    currency: 'Danish Krone (kr)',
    funFact: 'Greenland is the world\'s largest non-continental island, with about 80% of its surface covered by an ice sheet.',
    hintNeighbors: 'Vast Arctic island northeast of Canada and northwest of Iceland.',
    quizEligible: false
  },
  'Guatemala': {
    capital: 'Guatemala City',
    continent: 'North America',
    difficulty: 2,
    flag: '🇬🇹',
    population: '18M',
    currency: 'Guatemalan Quetzal (Q)',
    funFact: 'Guatemala was the heartland of the ancient Maya civilization, home to the towering pyramids of Tikal.',
    hintNeighbors: 'Central American nation bordering Mexico, Belize, Honduras, and El Salvador.'
  },
  'Guinea': {
    capital: 'Conakry',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇬🇳',
    population: '14.2M',
    currency: 'Guinean Franc (FG)',
    funFact: 'Guinea\'s Fouta Djallon highlands are the source of major West African rivers including the Niger and Senegal.',
    hintNeighbors: 'West African Atlantic nation bordering Guinea-Bissau, Senegal, Mali, Côte d\'Ivoire, Liberia, and Sierra Leone.'
  },
  'Guinea-Bissau': {
    capital: 'Bissau',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇬🇼',
    population: '2.1M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'The Bijagós Archipelago off Guinea-Bissau is a UNESCO Biosphere Reserve famed for rare saltwater hippos.',
    hintNeighbors: 'Small West African Atlantic nation nestled between Senegal to the north and Guinea to the south.'
  },
  'Guyana': {
    capital: 'Georgetown',
    continent: 'South America',
    difficulty: 3,
    flag: '🇬🇾',
    population: '815K',
    currency: 'Guyanese Dollar (G$)',
    funFact: 'Guyana is the only English-speaking nation in South America and home to towering Kaieteur Falls.',
    hintNeighbors: 'Northern South American nation bordering Venezuela, Brazil, and Suriname.'
  },
  'Haiti': {
    capital: 'Port-au-Prince',
    continent: 'North America',
    difficulty: 2,
    flag: '🇭🇹',
    population: '11.7M',
    currency: 'Haitian Gourde (G)',
    funFact: 'In 1804, Haiti became the first independent nation in Latin America and the Caribbean.',
    hintNeighbors: 'Occupies the western third of the Caribbean island of Hispaniola, bordering the Dominican Republic.'
  },
  'Honduras': {
    capital: 'Tegucigalpa',
    continent: 'North America',
    difficulty: 3,
    flag: '🇭🇳',
    population: '10.6M',
    currency: 'Honduran Lempira (L)',
    funFact: 'Honduras\'s Bay Islands sit along the Mesoamerican Barrier Reef, the second-largest coral reef system on Earth.',
    hintNeighbors: 'Central American nation bordering Guatemala, El Salvador, and Nicaragua.'
  },
  'Hungary': {
    capital: 'Budapest',
    continent: 'Europe',
    difficulty: 1,
    flag: '🇭🇺',
    population: '9.6M',
    currency: 'Hungarian Forint (Ft)',
    funFact: 'Budapest was formed in 1873 by uniting hilly Buda and flat Pest across the Danube River, and sits atop 120 thermal springs.',
    hintNeighbors: 'Landlocked Central European nation bordering Austria, Slovakia, Ukraine, Romania, Serbia, Croatia, and Slovenia.'
  },
  'Iraq': {
    capital: 'Baghdad',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇮🇶',
    population: '45.5M',
    currency: 'Iraqi Dinar (IQD)',
    funFact: 'Ancient Mesopotamia between Iraq\'s Tigris and Euphrates rivers is known as the Cradle of Civilization.',
    hintNeighbors: 'Middle Eastern nation bordering Turkey, Iran, Kuwait, Saudi Arabia, Jordan, and Syria.'
  },
  'Israel': {
    capital: 'Jerusalem',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇮🇱',
    population: '9.8M',
    currency: 'Israeli New Shekel (₪)',
    funFact: 'The Dead Sea on Israel\'s eastern border is the lowest land elevation on Earth\'s surface at over 430 meters below sea level.',
    hintNeighbors: 'Eastern Mediterranean nation bordering Lebanon, Syria, Jordan, and Egypt.'
  },
  'Jamaica': {
    capital: 'Kingston',
    continent: 'North America',
    difficulty: 2,
    flag: '🇯🇲',
    population: '2.8M',
    currency: 'Jamaican Dollar (J$)',
    funFact: 'Jamaica is the birthplace of reggae music and home to the lush Blue Mountains, prized for coffee.',
    hintNeighbors: 'Caribbean island nation located south of Cuba and west of Haiti.'
  },
  'Jordan': {
    capital: 'Amman',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇯🇴',
    population: '11.3M',
    currency: 'Jordanian Dinar (JD)',
    funFact: 'Jordan is home to Petra, the rose-red Nabataean city carved directly into sandstone cliffs over 2,000 years ago.',
    hintNeighbors: 'Middle Eastern nation bordering Syria, Iraq, Saudi Arabia, Israel, and Palestine.'
  },
  'Kosovo': {
    capital: 'Pristina',
    continent: 'Europe',
    difficulty: 4,
    flag: '🇽🇰',
    population: '1.8M',
    currency: 'Euro (€)',
    funFact: 'Kosovo has one of the youngest populations in Europe and declared independence in 2008.',
    hintNeighbors: 'Landlocked Balkan territory bordering Serbia, North Macedonia, Albania, and Montenegro.'
  },
  'Kuwait': {
    capital: 'Kuwait City',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇰🇼',
    population: '4.3M',
    currency: 'Kuwaiti Dinar (KD)',
    funFact: 'The Kuwaiti Dinar is the highest-valued currency unit in the world, and the Kuwait Towers are an iconic skyline landmark.',
    hintNeighbors: 'Persian Gulf nation tucked between Iraq to the north and Saudi Arabia to the south.'
  },
  'Kyrgyzstan': {
    capital: 'Bishkek',
    continent: 'Asia',
    difficulty: 4,
    flag: '🇰🇬',
    population: '7.1M',
    currency: 'Kyrgyzstani Som (с)',
    funFact: 'Over 80% of Kyrgyzstan is mountainous, dominated by the dramatic Tian Shan range and alpine Lake Issyk-Kul.',
    hintNeighbors: 'Landlocked Central Asian nation bordering Kazakhstan, China, Tajikistan, and Uzbekistan.'
  },
  'Laos': {
    capital: 'Vientiane',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇱🇦',
    population: '7.6M',
    currency: 'Lao Kip (₭)',
    funFact: 'Laos is the only landlocked country in Southeast Asia, historically known as the "Land of a Million Elephants."',
    hintNeighbors: 'Southeast Asian nation bordering China, Vietnam, Cambodia, Thailand, and Myanmar.'
  },
  'Latvia': {
    capital: 'Riga',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇱🇻',
    population: '1.9M',
    currency: 'Euro (€)',
    funFact: 'Riga is celebrated for having one of the world\'s richest collections of Art Nouveau architecture.',
    hintNeighbors: 'Central Baltic nation on the Baltic Sea, between Estonia to the north and Lithuania to the south.'
  },
  'Lebanon': {
    capital: 'Beirut',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇱🇧',
    population: '5.4M',
    currency: 'Lebanese Pound (L£)',
    funFact: 'Lebanon\'s national flag features the ancient Lebanon Cedar tree, which once forested its coastal mountains.',
    hintNeighbors: 'Eastern Mediterranean nation bordering Syria to the north and east and Israel to the south.'
  },
  'Lesotho': {
    capital: 'Maseru',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇱🇸',
    population: '2.3M',
    currency: 'Lesotho Loti (L)',
    funFact: 'Lesotho is the only independent state in the world that lies entirely above 1,000 meters in elevation.',
    hintNeighbors: 'Mountainous enclave completely surrounded by South Africa.'
  },
  'Liberia': {
    capital: 'Monrovia',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇱🇷',
    population: '5.4M',
    currency: 'Liberian Dollar (L$)',
    funFact: 'Monrovia was named after U.S. President James Monroe, making it one of two world capitals named after a U.S. president.',
    hintNeighbors: 'West African Atlantic nation bordering Sierra Leone, Guinea, and Côte d\'Ivoire.'
  },
  'Libya': {
    capital: 'Tripoli',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇱🇾',
    population: '6.9M',
    currency: 'Libyan Dinar (LD)',
    funFact: 'Libya possesses the longest Mediterranean coastline of any African nation and vast Saharan dunes.',
    hintNeighbors: 'North African nation bordering Tunisia, Algeria, Niger, Chad, Sudan, and Egypt.'
  },
  'Lithuania': {
    capital: 'Vilnius',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇱🇹',
    population: '2.9M',
    currency: 'Euro (€)',
    funFact: 'Vilnius has one of the largest surviving medieval old towns in Northern Europe and a strong basketball heritage.',
    hintNeighbors: 'Southernmost Baltic state, bordering Latvia, Belarus, Poland, and Russia\'s Kaliningrad exclave.'
  },
  'Luxembourg': {
    capital: 'Luxembourg',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇱🇺',
    population: '660K',
    currency: 'Euro (€)',
    funFact: 'In 2020, Luxembourg became the first country in the world to make all public transit completely free.',
    hintNeighbors: 'Tiny landlocked Western European Grand Duchy nestled between Belgium, Germany, and France.'
  },
  'Macedonia': {
    capital: 'Skopje',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇲🇰',
    population: '1.8M',
    currency: 'Macedonian Denar (ден)',
    funFact: 'North Macedonia\'s Lake Ohrid is one of Europe\'s oldest and deepest lakes, teeming with unique endemic species.',
    hintNeighbors: 'Landlocked Balkan nation bordering Serbia, Kosovo, Bulgaria, Greece, and Albania.'
  },
  'Malawi': {
    capital: 'Lilongwe',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇲🇼',
    population: '21M',
    currency: 'Malawian Kwacha (MK)',
    funFact: 'Lake Malawi contains more species of fish than any other lake on Earth.',
    hintNeighbors: 'Landlocked Southeastern African nation bordering Tanzania, Mozambique, and Zambia.'
  },
  'Malaysia': {
    capital: 'Kuala Lumpur',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇲🇾',
    population: '34.3M',
    currency: 'Malaysian Ringgit (RM)',
    funFact: 'Kuala Lumpur\'s Petronas Twin Towers remain the tallest twin skyscrapers in the world.',
    hintNeighbors: 'Southeast Asian nation split between the Malay Peninsula (south of Thailand) and northern Borneo.'
  },
  'Mali': {
    capital: 'Bamako',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇲🇱',
    population: '23.3M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'Mali is home to historic Timbuktu, a renowned 15th-century center of scholarship and Saharan trade.',
    hintNeighbors: 'Large landlocked West African nation bordering Algeria, Niger, Burkina Faso, Côte d\'Ivoire, Guinea, Senegal, and Mauritania.'
  },
  'Mauritania': {
    capital: 'Nouakchott',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇲🇷',
    population: '4.9M',
    currency: 'Mauritanian Ouguiya (UM)',
    funFact: 'Mauritania is home to the Richat Structure — the "Eye of the Sahara" — a giant geological bullseye visible from space.',
    hintNeighbors: 'Northwest African Atlantic nation bordering Western Sahara, Algeria, Mali, and Senegal.'
  },
  'Moldova': {
    capital: 'Chișinău',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇲🇩',
    population: '2.5M',
    currency: 'Moldovan Leu (L)',
    funFact: 'Moldova is home to Mileștii Mici, the world\'s largest underground wine cellar spanning 200 kilometers of tunnels.',
    hintNeighbors: 'Landlocked Eastern European nation tucked directly between Romania and Ukraine.'
  },
  'Montenegro': {
    capital: 'Podgorica',
    continent: 'Europe',
    difficulty: 3,
    flag: '🇲🇪',
    population: '620K',
    currency: 'Euro (€)',
    funFact: 'Montenegro\'s name translates to "Black Mountain," inspired by the dark forests of Mount Lovćen.',
    hintNeighbors: 'Adriatic Balkan nation bordering Croatia, Bosnia and Herzegovina, Serbia, Kosovo, and Albania.'
  },
  'Mozambique': {
    capital: 'Maputo',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇲🇿',
    population: '34M',
    currency: 'Mozambican Metical (MT)',
    funFact: 'Mozambique stretches over 2,400 km along the Indian Ocean across the channel from Madagascar.',
    hintNeighbors: 'Southeastern African nation bordering Tanzania, Malawi, Zambia, Zimbabwe, South Africa, and Eswatini.'
  },
  'Myanmar': {
    capital: 'Naypyidaw',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇲🇲',
    population: '54.6M',
    currency: 'Myanmar Kyat (K)',
    funFact: 'Myanmar moved its administrative capital from Yangon to purpose-built Naypyidaw in 2005.',
    hintNeighbors: 'Southeast Asian nation bordering India, Bangladesh, China, Laos, and Thailand.'
  },
  'N. Cyprus': {
    capital: 'North Nicosia',
    continent: 'Europe',
    difficulty: 4,
    flag: '🇨🇾',
    population: '382K',
    currency: 'Turkish Lira (₺)',
    funFact: 'Occupies the northeastern portion of the Mediterranean island of Cyprus.',
    hintNeighbors: 'Northern portion of Cyprus in the eastern Mediterranean south of Turkey.',
    quizEligible: false
  },
  'Namibia': {
    capital: 'Windhoek',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇳🇦',
    population: '2.6M',
    currency: 'Namibian Dollar (N$)',
    funFact: 'Namibia\'s Namib Desert is considered the oldest desert on Earth, featuring towering red sand dunes at Sossusvlei.',
    hintNeighbors: 'Southwestern African Atlantic nation bordering Angola, Zambia, Botswana, and South Africa.'
  },
  'Nepal': {
    capital: 'Kathmandu',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇳🇵',
    population: '30.9M',
    currency: 'Nepalese Rupee (रू)',
    funFact: 'Nepal contains 8 of the world\'s 10 highest mountains, including Mount Everest, and has the only non-rectangular national flag.',
    hintNeighbors: 'Himalayan nation landlocked between China (Tibet) to the north and India to the south.'
  },
  'New Caledonia': {
    capital: 'Nouméa',
    continent: 'Oceania',
    difficulty: 4,
    flag: '🇳🇨',
    population: '270K',
    currency: 'CFP Franc (₣)',
    funFact: 'New Caledonia is surrounded by one of the world\'s largest continuous coral reef lagoons.',
    hintNeighbors: 'French Pacific archipelago located east of Australia and southwest of Vanuatu.',
    quizEligible: false
  },
  'Nicaragua': {
    capital: 'Managua',
    continent: 'North America',
    difficulty: 3,
    flag: '🇳🇮',
    population: '7M',
    currency: 'Nicaraguan Córdoba (C$)',
    funFact: 'Lake Nicaragua is the largest freshwater lake in Central America and home to volcanic Ometepe Island.',
    hintNeighbors: 'Largest Central American nation by area, located between Honduras to the north and Costa Rica to the south.'
  },
  'Niger': {
    capital: 'Niamey',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇳🇪',
    population: '27.2M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'Niger is named after the mighty Niger River, which flows through its southwestern corner past Niamey.',
    hintNeighbors: 'Landlocked West African nation bordering Algeria, Libya, Chad, Nigeria, Benin, Burkina Faso, and Mali.'
  },
  'North Korea': {
    capital: 'Pyongyang',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇰🇵',
    population: '26.1M',
    currency: 'North Korean Won (₩)',
    funFact: 'Pyongyang is divided by the Taedong River and lies in the northern half of the Korean Peninsula.',
    hintNeighbors: 'East Asian nation occupying the northern Korean Peninsula, bordering China, Russia, and South Korea.'
  },
  'Oman': {
    capital: 'Muscat',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇴🇲',
    population: '4.6M',
    currency: 'Omani Rial (OMR)',
    funFact: 'Muscat is framed by rugged Hajar Mountains and overlooks the Arabian Sea and Gulf of Oman.',
    hintNeighbors: 'Southeastern Arabian Peninsula nation bordering the UAE, Saudi Arabia, and Yemen.'
  },
  'Palestine': {
    capital: 'Ramallah',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇵🇸',
    population: '5.4M',
    currency: 'Israeli New Shekel / Jordanian Dinar',
    funFact: 'Historic cities like Bethlehem, Jericho, and Hebron are among the oldest continuously inhabited settlements in the world.',
    hintNeighbors: 'Eastern Mediterranean territory encompassing the West Bank and Gaza Strip, bordering Israel, Jordan, and Egypt.'
  },
  'Panama': {
    capital: 'Panama City',
    continent: 'North America',
    difficulty: 2,
    flag: '🇵🇦',
    population: '4.5M',
    currency: 'Balboa / US Dollar ($)',
    funFact: 'The 82-kilometer Panama Canal connects the Atlantic and Pacific oceans, handling thousands of ships every year.',
    hintNeighbors: 'Narrow Central American isthmus linking Costa Rica to Colombia in South America.'
  },
  'Papua New Guinea': {
    capital: 'Port Moresby',
    continent: 'Oceania',
    difficulty: 3,
    flag: '🇵🇬',
    population: '10.3M',
    currency: 'Papua New Guinean Kina (K)',
    funFact: 'Papua New Guinea is the most linguistically diverse country on Earth, with over 840 spoken languages.',
    hintNeighbors: 'Occupies the eastern half of the island of New Guinea, bordering Indonesia and lying just north of Australia.'
  },
  'Paraguay': {
    capital: 'Asunción',
    continent: 'South America',
    difficulty: 3,
    flag: '🇵🇾',
    population: '6.9M',
    currency: 'Paraguayan Guaraní (₲)',
    funFact: 'Asunción, founded in 1537, is nicknamed the "Mother of Cities" because many South American expeditions launched from it.',
    hintNeighbors: 'Landlocked South American nation nestled between Argentina, Brazil, and Bolivia.'
  },
  'Puerto Rico': {
    capital: 'San Juan',
    continent: 'North America',
    difficulty: 2,
    flag: '🇵🇷',
    population: '3.2M',
    currency: 'US Dollar ($)',
    funFact: 'Old San Juan is renowned for its pastel cobblestone streets and 16th-century coastal fortresses like El Morro.',
    hintNeighbors: 'Caribbean island commonwealth located east of the Dominican Republic.',
    quizEligible: false
  },
  'Qatar': {
    capital: 'Doha',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇶🇦',
    population: '2.7M',
    currency: 'Qatari Riyal (QR)',
    funFact: 'Doha hosted the 2022 FIFA World Cup and is famous for the futuristic Museum of Islamic Art along its Corniche.',
    hintNeighbors: 'Small peninsular nation jutting into the Persian Gulf, sharing its sole land border with Saudi Arabia.'
  },
  'Romania': {
    capital: 'Bucharest',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇷🇴',
    population: '19M',
    currency: 'Romanian Leu (lei)',
    funFact: 'Romania\'s Carpathian Mountains cradle Transylvania and Bran Castle, while Bucharest holds the world\'s heaviest Parliament building.',
    hintNeighbors: 'Southeastern European nation on the Black Sea bordering Ukraine, Moldova, Bulgaria, Serbia, and Hungary.'
  },
  'Rwanda': {
    capital: 'Kigali',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇷🇼',
    population: '14M',
    currency: 'Rwandan Franc (FRw)',
    funFact: 'Known as the "Land of a Thousand Hills," Rwanda is celebrated for Kigali\'s spotless streets and mountain gorilla conservation.',
    hintNeighbors: 'Landlocked East African nation bordering Uganda, Tanzania, Burundi, and the Democratic Republic of the Congo.'
  },
  'S. Sudan': {
    capital: 'Juba',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇸🇸',
    population: '11.1M',
    currency: 'South Sudanese Pound (SSP)',
    funFact: 'South Sudan became the world\'s newest internationally recognized nation when it gained independence in 2011.',
    hintNeighbors: 'Landlocked East-Central African nation bordering Sudan, Ethiopia, Kenya, Uganda, DR Congo, and Central African Republic.'
  },
  'Senegal': {
    capital: 'Dakar',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇸🇳',
    population: '18M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'Dakar sits on the Cap-Vert Peninsula, the westernmost point of mainland Africa.',
    hintNeighbors: 'West African Atlantic nation surrounding The Gambia and bordering Mauritania, Mali, Guinea, and Guinea-Bissau.'
  },
  'Serbia': {
    capital: 'Belgrade',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇷🇸',
    population: '6.6M',
    currency: 'Serbian Dinar (дин.)',
    funFact: 'Belgrade sits dramatically at the confluence of the Sava and Danube rivers, crowned by Kalemegdan Fortress.',
    hintNeighbors: 'Landlocked Balkan nation bordering Hungary, Romania, Bulgaria, North Macedonia, Kosovo, Montenegro, Bosnia, and Croatia.'
  },
  'Sierra Leone': {
    capital: 'Freetown',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇸🇱',
    population: '8.8M',
    currency: 'Sierra Leonean Leone (Le)',
    funFact: 'Freetown has one of the largest natural deep-water harbors in Africa and was founded in 1792.',
    hintNeighbors: 'West African Atlantic nation nestled between Guinea to the north and east and Liberia to the southeast.'
  },
  'Slovakia': {
    capital: 'Bratislava',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇸🇰',
    population: '5.4M',
    currency: 'Euro (€)',
    funFact: 'Bratislava is the only national capital in the world that borders two sovereign countries — Austria and Hungary.',
    hintNeighbors: 'Landlocked Central European nation bordering Czechia, Poland, Ukraine, Hungary, and Austria.'
  },
  'Slovenia': {
    capital: 'Ljubljana',
    continent: 'Europe',
    difficulty: 2,
    flag: '🇸🇮',
    population: '2.1M',
    currency: 'Euro (€)',
    funFact: 'Slovenia\'s Alpine Lake Bled and green pedestrian-friendly capital Ljubljana are renowned across Europe.',
    hintNeighbors: 'Alpine-Adriatic nation bordering Italy, Austria, Hungary, and Croatia.'
  },
  'Solomon Is.': {
    capital: 'Honiara',
    continent: 'Oceania',
    difficulty: 4,
    flag: '🇸🇧',
    population: '740K',
    currency: 'Solomon Islands Dollar (SI$)',
    funFact: 'The Solomon Islands consist of six major islands and over 900 smaller islands in the South Pacific.',
    hintNeighbors: 'Melanesian archipelago located east of Papua New Guinea and northwest of Vanuatu.'
  },
  'Somalia': {
    capital: 'Mogadishu',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇸🇴',
    population: '18.1M',
    currency: 'Somali Shilling (Sh.So.)',
    funFact: 'Somalia has the longest coastline on mainland Africa, stretching over 3,000 kilometers along the Indian Ocean and Gulf of Aden.',
    hintNeighbors: 'Horn of Africa nation bordering Djibouti, Ethiopia, and Kenya.'
  },
  'Somaliland': {
    capital: 'Hargeisa',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇸🇴',
    population: '5.7M',
    currency: 'Somaliland Shilling',
    funFact: 'Hargeisa lies in the Galgodon highlands near the ancient Neolithic rock art caves of Laas Geel.',
    hintNeighbors: 'Self-governing region in northwestern Somalia along the Gulf of Aden.',
    quizEligible: false
  },
  'Sri Lanka': {
    capital: 'Sri Jayawardenepura Kotte',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇱🇰',
    population: '22M',
    currency: 'Sri Lankan Rupee (Rs)',
    funFact: 'Known as the "Pearl of the Indian Ocean," Sri Lanka is world-famous for Ceylon tea and ancient rock fortress Sigiriya.',
    hintNeighbors: 'Teardrop-shaped Indian Ocean island nation located just off the southeastern tip of India.'
  },
  'Sudan': {
    capital: 'Khartoum',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇸🇩',
    population: '48M',
    currency: 'Sudanese Pound (SDG)',
    funFact: 'Khartoum lies where the White Nile and Blue Nile converge to form the main Nile River, and Sudan has more pyramids than Egypt.',
    hintNeighbors: 'Northeast African nation on the Red Sea bordering Egypt, Libya, Chad, Central African Republic, South Sudan, Ethiopia, and Eritrea.'
  },
  'Suriname': {
    capital: 'Paramaribo',
    continent: 'South America',
    difficulty: 4,
    flag: '🇸🇷',
    population: '625K',
    currency: 'Surinamese Dollar (SRD)',
    funFact: 'Suriname is the smallest sovereign country in South America and is over 90% covered by pristine Amazon rainforest.',
    hintNeighbors: 'Northern South American nation between Guyana to the west and French Guiana to the east, north of Brazil.'
  },
  'Syria': {
    capital: 'Damascus',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇸🇾',
    population: '23M',
    currency: 'Syrian Pound (SYP)',
    funFact: 'Damascus is widely regarded as one of the oldest continuously inhabited cities in the world.',
    hintNeighbors: 'Middle Eastern Mediterranean nation bordering Turkey, Iraq, Jordan, Israel, and Lebanon.'
  },
  'Taiwan': {
    capital: 'Taipei',
    continent: 'Asia',
    difficulty: 2,
    flag: '🇹🇼',
    population: '23.4M',
    currency: 'New Taiwan Dollar (NT$)',
    funFact: 'Taipei 101 was once the world\'s tallest skyscraper and houses a giant 660-metric-ton tuned mass damper against typhoons.',
    hintNeighbors: 'East Asian island located across the Taiwan Strait southeast of mainland China and north of the Philippines.'
  },
  'Tajikistan': {
    capital: 'Dushanbe',
    continent: 'Asia',
    difficulty: 4,
    flag: '🇹🇯',
    population: '10.1M',
    currency: 'Tajikistani Somoni (SM)',
    funFact: 'Over 90% of Tajikistan is mountainous, home to the soaring Pamir Mountains known as the "Roof of the World."',
    hintNeighbors: 'Landlocked Central Asian nation bordering Kyrgyzstan, China, Afghanistan, and Uzbekistan.'
  },
  'Tanzania': {
    capital: 'Dodoma',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇹🇿',
    population: '67.4M',
    currency: 'Tanzanian Shilling (TSh)',
    funFact: 'Tanzania is home to Mount Kilimanjaro — Africa\'s highest peak — as well as the Serengeti and Zanzibar.',
    hintNeighbors: 'East African Indian Ocean nation bordering Kenya, Uganda, Rwanda, Burundi, DR Congo, Zambia, Malawi, and Mozambique.'
  },
  'Timor-Leste': {
    capital: 'Dili',
    continent: 'Asia',
    difficulty: 4,
    flag: '🇹🇱',
    population: '1.36M',
    currency: 'US Dollar ($)',
    funFact: 'Timor-Leste became the first new sovereign state of the 21st century when it gained independence in 2002.',
    hintNeighbors: 'Southeast Asian nation occupying the eastern half of Timor island, bordering Indonesia and north of Australia.'
  },
  'Togo': {
    capital: 'Lomé',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇹🇬',
    population: '9.1M',
    currency: 'West African CFA Franc (CFA)',
    funFact: 'Togo is one of Africa\'s narrowest countries — less than 115 km wide — stretching north from its coastal capital Lomé.',
    hintNeighbors: 'Slender West African nation tucked directly between Ghana to the west and Benin to the east.'
  },
  'Trinidad and Tobago': {
    capital: 'Port of Spain',
    continent: 'North America',
    difficulty: 3,
    flag: '🇹🇹',
    population: '1.5M',
    currency: 'Trinidad and Tobago Dollar (TT$)',
    funFact: 'Trinidad and Tobago is the birthplace of the steelpan — the only acoustic musical instrument invented in the 20th century.',
    hintNeighbors: 'Twin-island Caribbean nation located just northeast of Venezuela.'
  },
  'Tunisia': {
    capital: 'Tunis',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇹🇳',
    population: '12.4M',
    currency: 'Tunisian Dinar (DT)',
    funFact: 'The ruins of ancient Carthage stand just outside Tunis, and Tunisia holds mainland Africa\'s northernmost point.',
    hintNeighbors: 'North African Mediterranean nation tucked between Algeria to the west and Libya to the southeast.'
  },
  'Turkmenistan': {
    capital: 'Ashgabat',
    continent: 'Asia',
    difficulty: 4,
    flag: '🇹🇲',
    population: '6.5M',
    currency: 'Turkmenistan Manat (TMT)',
    funFact: 'Ashgabat holds a world record for the highest density of white marble-clad buildings on Earth.',
    hintNeighbors: 'Central Asian nation on the Caspian Sea bordering Kazakhstan, Uzbekistan, Afghanistan, and Iran.'
  },
  'Uganda': {
    capital: 'Kampala',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇺🇬',
    population: '48.6M',
    currency: 'Ugandan Shilling (USh)',
    funFact: 'Called the "Pearl of Africa," Uganda borders Lake Victoria — Africa\'s largest lake and a main source of the Nile.',
    hintNeighbors: 'Landlocked East African nation bordering Kenya, South Sudan, DR Congo, Rwanda, and Tanzania.'
  },
  'United Arab Emirates': {
    capital: 'Abu Dhabi',
    continent: 'Asia',
    difficulty: 1,
    flag: '🇦🇪',
    population: '9.5M',
    currency: 'UAE Dirham (AED)',
    funFact: 'While Dubai is home to the world\'s tallest skyscraper (Burj Khalifa), Abu Dhabi is the federal capital of the seven emirates.',
    hintNeighbors: 'Persian Gulf federation bordering Saudi Arabia and Oman.'
  },
  'Uruguay': {
    capital: 'Montevideo',
    continent: 'South America',
    difficulty: 2,
    flag: '🇺🇾',
    population: '3.4M',
    currency: 'Uruguayan Peso ($U)',
    funFact: 'Montevideo hosted and Uruguay won the very first FIFA World Cup in 1930.',
    hintNeighbors: 'South American Atlantic nation nestled between Brazil to the north and Argentina across the Río de la Plata.'
  },
  'Uzbekistan': {
    capital: 'Tashkent',
    continent: 'Asia',
    difficulty: 3,
    flag: '🇺🇿',
    population: '36.4M',
    currency: 'Uzbekistani Som (soʻm)',
    funFact: 'Uzbekistan is one of only two doubly landlocked countries on Earth (alongside Liechtenstein) and famed for Silk Road cities.',
    hintNeighbors: 'Central Asian nation bordering Kazakhstan, Kyrgyzstan, Tajikistan, Afghanistan, and Turkmenistan.'
  },
  'Vanuatu': {
    capital: 'Port Vila',
    continent: 'Oceania',
    difficulty: 4,
    flag: '🇻🇺',
    population: '335K',
    currency: 'Vanuatu Vatu (VT)',
    funFact: 'Vanuatu is a Y-shaped archipelago of roughly 80 islands and home to the world\'s only underwater post office.',
    hintNeighbors: 'South Pacific island nation located east of Australia, west of Fiji, and south of the Solomon Islands.'
  },
  'Venezuela': {
    capital: 'Caracas',
    continent: 'South America',
    difficulty: 2,
    flag: '🇻🇪',
    population: '28.8M',
    currency: 'Venezuelan Bolívar (Bs.)',
    funFact: 'Venezuela is home to Angel Falls, the world\'s highest uninterrupted waterfall at 979 meters.',
    hintNeighbors: 'Northern South American Caribbean nation bordering Colombia, Brazil, and Guyana.'
  },
  'W. Sahara': {
    capital: 'Laayoune',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇪🇭',
    population: '580K',
    currency: 'Moroccan Dirham (MAD)',
    funFact: 'Western Sahara is one of the most sparsely populated territories in the world, largely composed of coastal Saharan plains.',
    hintNeighbors: 'Atlantic Saharan territory bordered by Morocco, Algeria, and Mauritania.',
    quizEligible: false
  },
  'Yemen': {
    capital: "Sana'a",
    continent: 'Asia',
    difficulty: 3,
    flag: '🇾🇪',
    population: '34.4M',
    currency: 'Yemeni Rial (﷼)',
    funFact: 'Yemen\'s Socotra Island is famous for its surreal umbrella-shaped Dragon\'s Blood trees found nowhere else on Earth.',
    hintNeighbors: 'Southern Arabian Peninsula nation bordering Saudi Arabia to the north and Oman to the east.'
  },
  'Zambia': {
    capital: 'Lusaka',
    continent: 'Africa',
    difficulty: 3,
    flag: '🇿🇲',
    population: '20.6M',
    currency: 'Zambian Kwacha (ZK)',
    funFact: 'Zambia shares spectacular Victoria Falls (Mosi-oa-Tunya, "The Smoke That Thunders") on the Zambezi River with Zimbabwe.',
    hintNeighbors: 'Landlocked Southern African nation bordering eight countries including DR Congo, Tanzania, Malawi, Mozambique, Zimbabwe, Botswana, Namibia, and Angola.'
  },
  'Zimbabwe': {
    capital: 'Harare',
    continent: 'Africa',
    difficulty: 2,
    flag: '🇿🇼',
    population: '16.7M',
    currency: 'Zimbabwe Gold (ZiG)',
    funFact: 'Zimbabwe is named after Great Zimbabwe, the impressive medieval stone city ruins built between the 11th and 15th centuries.',
    hintNeighbors: 'Landlocked Southern African nation bordering South Africa, Botswana, Zambia, and Mozambique.'
  },
  'eSwatini': {
    capital: 'Mbabane',
    continent: 'Africa',
    difficulty: 4,
    flag: '🇸🇿',
    population: '1.2M',
    currency: 'Swazi Lilangeni (L)',
    funFact: 'Formerly known as Swaziland, Eswatini is one of Africa\'s smallest countries and has Mbabane as its administrative capital.',
    hintNeighbors: 'Small landlocked Southern African kingdom nestled between South Africa and Mozambique.'
  }
};
