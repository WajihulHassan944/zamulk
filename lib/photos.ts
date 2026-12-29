/**
 * Real photos of Pakistani places. Each says only what it really shows. The licences ask for the photographer's name,
 * which is on /photo-credits; add a photo here and it is credited there.
 */
export type Photo = { shows: string; city: string; by: string; licence: string; page: string };

const ALL = {
  "bahria-enclave": { shows: "Bahria Enclave gate", city: "islamabad", by: "Drsaeed90", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Bahria_Enclave_Entrance.jpg" },
  "bahria-karachi-avenue": { shows: "Jinnah Avenue, Bahria Town Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/w/index.php" },
  "bahria-karachi-gate": { shows: "Main gate, Bahria Town Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/w/index.php" },
  "bahria-karachi-mosque": { shows: "Grand Mosque, Bahria Town Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/w/index.php" },
  "bahria-lahore-sector-c": { shows: "Sector C, Bahria Town Lahore", city: "lahore", by: "MazharHusayn", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Sector_C,_Bahria_Town_Lahore.jpg" },
  "bahria-pindi": { shows: "Bahria Town, Rawalpindi", city: "rawalpindi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Bahria_Town_Rawalpindi_3.jpg" },
  "dha-karachi-mosque": { shows: "Mosque in DHA, Karachi", city: "karachi", by: "Saki", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/w/index.php" },
  "dha-marina": { shows: "DHA Marina Club", city: "karachi", by: "Oqureshi at English Wikipedia", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/w/index.php" },
  "dha-emaar": { shows: "Seafront, DHA Phase 8 Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Emaar_Towers_Karachi.jpg" },
  "islamabad-hill-road": { shows: "Hill Road, F-6 Islamabad", city: "islamabad", by: "Obaid747", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/Special:Redirect/page/40083461" },
  "islamabad-view": { shows: "Daman-e-Koh, Islamabad", city: "islamabad", by: "Azam Ishaque", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/Special:Redirect/page/4216807" },
  "islamabad-e8": { shows: "Sector E-8, Islamabad", city: "islamabad", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/w/index.php" },
  "hayatabad-chowk": { shows: "Phase 3 Chowk, Hayatabad", city: "peshawar", by: "Drsaeed90", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Phase_3_Chowk.jpg" },
  "hayatabad-park": { shows: "Shalman Park, Hayatabad", city: "peshawar", by: "Drsaeed90", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:View_of_Shalman_park.jpg" },
  "peshawar-islamia": { shows: "Islamia College, Peshawar", city: "peshawar", by: "Zafarmaini", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Islamia_College_Peshawar_(Public_Sector_University),_Khyber_Pakhtunkhwa,_Pakistan_cropped.jpg" },
  "faisalabad-clock": { shows: "Clock Tower, Faisalabad", city: "faisalabad", by: "Usman Nadeem", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Clock_Tower_Faisalabad_by_Usman_Nadeem.jpg" },
  "faisalabad-dground": { shows: "D Ground, Faisalabad", city: "faisalabad", by: "Minhajian", licence: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Faisalabad_D-Ground_02.jpg" },
  "gujranwala-punjab-uni": { shows: "Punjab University, Gujranwala", city: "gujranwala", by: "Saadz", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:University_of_the_Punjab,_Gujranwala_Campus_1.jpg" },
  "gujranwala-flyover": { shows: "Gujranwala flyover", city: "gujranwala", by: "Faraz Ishfaq Shah", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Gujranwala_flyover.jpg" },
  "sialkot-clock": { shows: "Clock Tower, Sialkot", city: "sialkot", by: "PakGuru99", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Clock_Tower,_Sialkot_21.jpg" },
  "sialkot-iqbal": { shows: "Iqbal Manzil, Sialkot", city: "sialkot", by: "ASAD ALI CHEEMA", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Iqbal_Manzil.jpg" },
  "gwadar-lagoon": { shows: "Blue Lagoon, Gwadar", city: "gwadar", by: "Madihasalam", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Blue_Lagoon_at_Gwadar.jpg" },
  "gwadar-city": { shows: "Gwadar", city: "gwadar", by: "Madihasalam", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Gwadar_City_.jpg" },
  "murree-mall": { shows: "Mall Road, Murree", city: "murree", by: "Talhaumar10", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:GPO_Mall_Road_Murree.jpg" },
  "murree-view": { shows: "Murree", city: "murree", by: "Usama javaid", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Muree_veiw.jpg" },
  "quetta-cantt": { shows: "Quetta Cantt", city: "quetta", by: "Arslan Arshad", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Quetta_cantt.jpg" },
  "quetta-hanna": { shows: "Hanna Lake, Quetta", city: "quetta", by: "Aysafaran", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Hanna_Lake_Quetta.jpg" },
  "multan-ghanta": { shows: "Ghanta Ghar, Multan", city: "multan", by: "Mubashirtaqi147", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Ghanta_Ghar_Multan_complete_view.jpg" },
  "jhelum-bridge": { shows: "Jhelum River Bridge", city: "jhelum", by: "Khalid Mahmood", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Jhelum_River_Bridge.JPG" },
  "jhelum-station": { shows: "Jhelum station", city: "jhelum", by: "Zaindotcom", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Railway_Station_Jhelum_Inner_View.jpg" },
  "okara-chowk": { shows: "Company Bagh Chowk, Okara", city: "okara", by: "Sunni Person", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Company_Bagh_Chowk,_Okara_-_panoramio.jpg" },
  "pindi-road": { shows: "Murree Road, Rawalpindi", city: "rawalpindi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Murree_Road_Rawalpindi.jpg" },
  "pindi-college-road": { shows: "College Road, Pindi", city: "rawalpindi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:College_Road_Rawalpindi.jpg" },
  "karachi-clifton": { shows: "Clifton, Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Highrises_in_Clifton.jpg" },
  "karachi-kothari": { shows: "Jehangir Kothari Parade, Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Jahangir_Kothari_Parade.jpg" },
  "karachi-nazimabad": { shows: "Nazimabad, Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Downtown_Nazimabad_3.jpg" },
  "karachi-bahadurabad": { shows: "Bahadurabad, Karachi", city: "karachi", by: "King Eliot", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Bahadurabad_Area_Karachi_City.jpg" },
  "lahore-hafeez": { shows: "Gulberg, Lahore", city: "lahore", by: "Sunni Person", licence: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/w/index.php" },
  "lahore-it-tower": { shows: "IT Tower, Lahore", city: "lahore", by: "Malikjahanzaibsohail", licence: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/w/index.php" },
  "faisal-mosque": { shows: "Faisal Mosque", city: "islamabad", by: "M Y Dogar", licence: "Pexels", page: "https://www.pexels.com/photo/5258953/" },
  "islamabad-roads": { shows: "Islamabad from above", city: "islamabad", by: "Khalid Khan", licence: "Pexels", page: "https://www.pexels.com/photo/6259182/" },
  "mazar-e-quaid": { shows: "Mazar-e-Quaid, Karachi", city: "karachi", by: "Umair Naeem", licence: "Pexels", page: "https://www.pexels.com/photo/7605622/" },
  "lahore-fort": { shows: "Lahore Fort", city: "lahore", by: "null factor", licence: "Pexels", page: "https://www.pexels.com/photo/13023314/" },
  "faisal-mosque-above": { shows: "Faisal Mosque and the Margalla Hills", city: "islamabad", by: "Wasif Mehmood", licence: "Pexels", page: "https://www.pexels.com/photo/15817294/" },
  "faisal-mosque-lawn": { shows: "Faisal Mosque, Islamabad", city: "islamabad", by: "Mohsin Shabbir", licence: "Pexels", page: "https://www.pexels.com/photo/30665958/" },
  "badshahi-mosque": { shows: "Badshahi Mosque, Lahore", city: "lahore", by: "kholanasir", licence: "Pexels", page: "https://www.pexels.com/photo/31715009/" },
  "islamabad-expressway": { shows: "Islamabad Expressway", city: "islamabad", by: "Iram Shehzad", licence: "Pexels", page: "https://www.pexels.com/photo/37937785/" },
  "islamabad-boulevard": { shows: "Islamabad boulevard", city: "islamabad", by: "tami", licence: "Pexels", page: "https://www.pexels.com/photo/38019283/" },
  "islamabad-homes": { shows: "Islamabad rooftops", city: "islamabad", by: "a Pexels photographer", licence: "Pexels", page: "https://www.pexels.com/photo/38418609/" },
} satisfies Record<string, Photo>;
export type PhotoId = keyof typeof ALL;
export const PHOTOS: Record<PhotoId, Photo> = ALL;
export const photoSrc = (id: PhotoId) => `/img/places/${id}.webp`;
export const LICENCE_URL: Record<string, string> = {
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  Pexels: "https://www.pexels.com/license/",
};

export type Shot = { src: string; /** what it shows, when that is not the thing the card is about */ says?: string };
const shot = (id: PhotoId): Shot => ({ src: photoSrc(id), says: PHOTOS[id].shows });

/** Two places for each maker: its own where we have a photo, otherwise the cities it builds in. */
const MAKER_SHOTS: Record<string, [PhotoId, PhotoId]> = {
  "bahria-town": ["bahria-karachi-gate", "bahria-pindi"],
  dha: ["dha-karachi-mosque", "dha-marina"],
  cda: ["faisal-mosque-above", "islamabad-hill-road"],
  askari: ["pindi-road", "pindi-college-road"],
  "citi-housing": ["faisalabad-dground", "sialkot-clock"],
  ibechs: ["islamabad-expressway", "islamabad-e8"],
  mpchs: ["islamabad-homes", "islamabad-boulevard"],
  zedem: ["faisal-mosque-lawn", "islamabad-view"],
  "vision-group": ["lahore-fort", "faisal-mosque"],
  wapda: ["gujranwala-punjab-uni", "multan-ghanta"],
  lda: ["lahore-hafeez", "lahore-it-tower"],
  kda: ["karachi-clifton", "karachi-nazimabad"],
  pda: ["hayatabad-chowk", "hayatabad-park"],
  fda: ["faisalabad-dground", "faisalabad-clock"],
};
export const makerShots = (slug: string) => MAKER_SHOTS[slug]?.map(shot);

/** Best first. Used for a city's societies that have no photo of their own. */
export const cityShots = (city: string) => (Object.keys(PHOTOS) as PhotoId[]).filter((id) => PHOTOS[id].city === city && !/^(bahria|dha)-/.test(id)).map(shot);

/** Societies we have a photo of. */
const OWN: Record<string, PhotoId> = {
  "islamabad/Islamabad sectors": "islamabad-hill-road",
  "islamabad/Bahria Enclave": "bahria-enclave",
  "rawalpindi/Bahria Town": "bahria-pindi",
  "lahore/Bahria Town": "bahria-lahore-sector-c",
  "lahore/Gulberg": "lahore-hafeez",
  "karachi/DHA": "dha-karachi-mosque",
  "karachi/Clifton": "karachi-clifton",
  "karachi/Nazimabad": "karachi-nazimabad",
  "karachi/Bahria Town Karachi": "bahria-karachi-gate",
  "peshawar/Hayatabad": "hayatabad-chowk",
  "quetta/Quetta Cantt": "quetta-cantt",
  "murree/Mall Road": "murree-mall",
};
export const ownShot = (city: string, name: string): Shot | undefined => {
  const id = OWN[`${city}/${name}`];
  return id && shot(id);
};
