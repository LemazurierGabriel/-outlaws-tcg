/* =====================================================================
   OUTLAWS TCG — Données des cartes
   ---------------------------------------------------------------------
   Angle "true crime" : les FAITS (famille, faction, époque, pays, statut,
   bio) sont historiques. Les STATS (0-100) et la "capacité signature"
   sont INVENTÉES mais inspirées de la trajectoire réelle du personnage,
   en vue d'un futur système de combat.

   5 axes de rareté : danger / fame / money / crime / recognition.
   Photos : Wikimedia Commons (domaine public). Fallback SVG sinon.
   ===================================================================== */

/* ---------------- FAMILLES (organisations) ---------------- */
const FAMILIES = {
  cosa_nostra: { name: "Cosa Nostra",        region: "USA / Italie", flag: "🇮🇹", color: "#c0392b", emblem: "🕴️", desc: "La mafia italo-américaine. Cinq familles, une Commission, un code du silence : l'omertà." },
  medellin:    { name: "Cartel de Medellín", region: "Colombie",     flag: "🇨🇴", color: "#27ae60", emblem: "🌿", desc: "L'empire de la cocaïne des années 80, qui inonda les USA et défia tout un État." },
  sinaloa:     { name: "Cartel de Sinaloa",  region: "Mexique",      flag: "🇲🇽", color: "#16a085", emblem: "🐐", desc: "Le cartel le plus puissant du Mexique moderne, maître des tunnels et de la logistique." },
  guadalajara: { name: "Cartel de Guadalajara", region: "Mexique",   flag: "🇲🇽", color: "#e67e22", emblem: "🌵", desc: "Le cartel-mère mexicain des années 80, dont l'éclatement donna naissance à tous les autres." },
  cali:        { name: "Cartel de Cali",     region: "Colombie",     flag: "🇨🇴", color: "#2980b9", emblem: "♟️", desc: "Les rivaux 'gentlemen' de Medellín : discrets, organisés comme une multinationale." },
  sicilia:     { name: "Cosa Nostra Siciliana", region: "Italie",    flag: "🇮🇹", color: "#7f8c8d", emblem: "⛰️", desc: "La mafia originelle de Sicile : les Corleonesi, la stratégie de la terreur et l'État défié." },
  juarez:      { name: "Cartel de Juárez",   region: "Mexique",      flag: "🇲🇽", color: "#9b59b6", emblem: "✈️", desc: "Le cartel du 'Seigneur des Cieux', pionnier du transport de cocaïne par flottes d'avions." },
  zetas:       { name: "Los Zetas",          region: "Mexique",      flag: "🇲🇽", color: "#c0392b", emblem: "💀", desc: "D'anciens militaires d'élite devenus le cartel le plus brutal et le plus craint du Mexique." },
  bratva:      { name: "Bratva",             region: "Russie / ex-URSS", flag: "🇷🇺", color: "#34495e", emblem: "⭐", desc: "La mafia russe : vory v zakone, tatouages codés et réseaux financiers tentaculaires." },
  irish:       { name: "Irish Mob",          region: "USA (Boston)", flag: "🇺🇸", color: "#27ae60", emblem: "☘️", desc: "La pègre irlando-américaine de Boston, le Winter Hill Gang et ses pactes avec le FBI." },
  northside:   { name: "North Side Gang",    region: "Chicago, USA", flag: "🇺🇸", color: "#1abc9c", emblem: "🌷", desc: "Les rivaux irlandais d'Al Capone à Chicago, cibles du massacre de la Saint-Valentin." },
  la:          { name: "L.A. Mob",           region: "Los Angeles, USA", flag: "🇺🇸", color: "#e84393", emblem: "🌴", desc: "La mafia de la côte ouest : Hollywood, casinos, et les complots secrets avec la CIA." },
  camorra:     { name: "Camorra",            region: "Naples, Italie", flag: "🇮🇹", color: "#16a085", emblem: "🌋", desc: "La mafia napolitaine : un réseau horizontal de clans rivaux, sanglant et insaisissable." },
  ndrangheta:  { name: "'Ndrangheta",        region: "Calabre, Italie", flag: "🇮🇹", color: "#2c3e50", emblem: "🗻", desc: "La mafia calabraise, la plus puissante d'Italie : liens familiaux indéfectibles et cocaïne mondiale." },
  triads:      { name: "Triades",            region: "Chine / Hong Kong", flag: "🇨🇳", color: "#c0392b", emblem: "🐲", desc: "Les sociétés secrètes chinoises : rituels ancestraux, jeu, contrefaçon et filières clandestines." },
  crips:       { name: "South Central",      region: "Los Angeles, USA", flag: "🇺🇸", color: "#2980b9", emblem: "🧢", desc: "Les Crips et l'empire du crack qui ont embrasé South Central L.A. dans les années 80-90." },
  bmf:         { name: "Black Mafia Family", region: "Detroit / Atlanta, USA", flag: "🇺🇸", color: "#9b59b6", emblem: "👑", desc: "Empire de la cocaïne mué en machine marketing hip-hop, mêlant trafic et industrie du rap." },
  cjng:        { name: "CJNG",               region: "Mexique",      flag: "🇲🇽", color: "#1abc9c", emblem: "🐔", desc: "Le Cartel Jalisco Nueva Generación : l'organisation criminelle la plus agressive du Mexique actuel." },
  hells:       { name: "Hells Angels",       region: "USA / Monde",  flag: "🇺🇸", color: "#e74c3c", emblem: "🏍️", desc: "Le club de motards hors-la-loi le plus célèbre du monde, entre fraternité et crime organisé." },
  milieu:      { name: "Le Milieu",          region: "France",       flag: "🇫🇷", color: "#2c5fb3", emblem: "🥖", desc: "Le grand banditisme français : French Connection marseillaise, braquages et ennemis publics." },
  outfit:      { name: "Chicago Outfit",     region: "USA",          flag: "🇺🇸", color: "#8e44ad", emblem: "🎩", desc: "Le syndicat de Chicago né sous la Prohibition, fondé sur l'alcool de contrebande." },
  depression:  { name: "Public Enemies",     region: "USA",          flag: "🇺🇸", color: "#d35400", emblem: "🔫", desc: "Les braqueurs hors-la-loi de la Grande Dépression, traqués par le jeune FBI." },
  firm:        { name: "The Firm",           region: "Royaume-Uni", flag: "🇬🇧", color: "#34495e", emblem: "🎭", desc: "Le gang des frères Kray, qui régna sur l'East End londonien des années 60." },
  yakuza:      { name: "Yakuza",             region: "Japon",        flag: "🇯🇵", color: "#c0392b", emblem: "🐉", desc: "Les syndicats du crime japonais, entre code d'honneur, tatouages et empires d'affaires." },
  harlem:      { name: "Harlem Connection",  region: "USA",          flag: "🇺🇸", color: "#b7950b", emblem: "🎷", desc: "Les trafiquants afro-américains qui contournèrent la mafia pour importer l'héroïne." }
};

const CARDS = [
  /* ============ COSA NOSTRA ============ */
  {
    id: "luciano", family: "cosa_nostra",
    name: "Charles Luciano", alias: "Lucky", faction: "Famille Genovese", country: "USA / Italie", flag: "🇺🇸",
    era: "1931 – 1946", status: "Déporté en Italie — mort en 1962",
    photo: "https://upload.wikimedia.org/wikipedia/commons/2/2c/LuckyLucianoSmaller_%28hq%29.jpeg",
    stats: { danger: 84, fame: 88, money: 82, crime: 90, recognition: 86 },
    signature: { name: "La Commission", desc: "Coordonne plusieurs familles : tous vos alliés gagnent +1 ce tour." },
    bio: "Architecte du crime organisé moderne aux USA. Fonde 'La Commission', conseil qui régule les cinq familles de New York et met fin aux guerres ouvertes."
  },
  {
    id: "gotti", family: "cosa_nostra",
    name: "John Gotti", alias: "The Teflon Don", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1985 – 1992", status: "Condamné à perpétuité — mort en 2002",
    photo: "https://upload.wikimedia.org/wikipedia/commons/b/b6/John_Gotti_FBI_booking_%28cropped%29_2.jpg",
    stats: { danger: 80, fame: 90, money: 70, crime: 84, recognition: 88 },
    signature: { name: "Teflon", desc: "Annule la première tentative d'arrestation jouée contre cette carte." },
    bio: "Parrain de la famille Gambino, surnommé 'Teflon Don' car plusieurs procès n'aboutirent pas — jusqu'à la trahison de son bras droit Sammy Gravano."
  },
  {
    id: "gambino", family: "cosa_nostra",
    name: "Carlo Gambino", alias: "Don Carlo", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1957 – 1976", status: "Mort de cause naturelle en 1976",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/62/Carlo_Gambino.jpg/330px-Carlo_Gambino.jpg",
    stats: { danger: 72, fame: 80, money: 85, crime: 88, recognition: 78 },
    signature: { name: "L'Invisible", desc: "Cette carte ne peut pas être ciblée tant qu'un autre allié est en jeu." },
    bio: "Parrain le plus puissant de New York, modèle présumé du Parrain de Mario Puzo. Discret, prudent, il mourut libre dans son lit après deux décennies de règne."
  },
  {
    id: "costello", family: "cosa_nostra",
    name: "Frank Costello", alias: "The Prime Minister", faction: "Famille Luciano", country: "USA", flag: "🇺🇸",
    era: "1937 – 1957", status: "Survécu à une tentative de meurtre — mort en 1973",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Frank_Costello_-_Kefauver_Committee.jpg/330px-Frank_Costello_-_Kefauver_Committee.jpg",
    stats: { danger: 64, fame: 78, money: 88, crime: 82, recognition: 74 },
    signature: { name: "Premier Ministre", desc: "Corrompez un juge : annulez une carte 'Police' adverse une fois par partie." },
    bio: "Surnommé le 'Premier Ministre de la pègre' pour ses réseaux politiques. Roi des machines à sous et du jeu, il privilégiait la corruption à la violence."
  },
  {
    id: "genovese", family: "cosa_nostra",
    name: "Vito Genovese", alias: "Don Vito", faction: "Famille Genovese", country: "USA", flag: "🇺🇸",
    era: "1957 – 1959", status: "Condamné (trafic) — mort en prison en 1969",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d0/Vito_Genovese_NYWTS.jpg/330px-Vito_Genovese_NYWTS.jpg",
    stats: { danger: 86, fame: 74, money: 76, crime: 85, recognition: 70 },
    signature: { name: "Coup d'État", desc: "Prenez le contrôle d'une famille adverse, mais attirez l'attention de la police." },
    bio: "Ambitieux et impitoyable, il tenta de prendre la tête de toute la mafia américaine. Sa convocation du sommet d'Apalachin (1957) tourna au fiasco et exposa l'organisation."
  },
  {
    id: "lansky", family: "cosa_nostra",
    name: "Meyer Lansky", alias: "The Mob's Accountant", faction: "National Crime Syndicate", country: "USA", flag: "🇺🇸",
    era: "1930 – 1970", status: "Acquitté — mort libre en 1983",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1b/Meyer_Lansky_NYWTS_1_Edit_%283x4_cropped%29.jpg/960px-Meyer_Lansky_NYWTS_1_Edit_%283x4_cropped%29.jpg",
    stats: { danger: 55, fame: 76, money: 95, crime: 80, recognition: 72 },
    signature: { name: "Blanchiment", desc: "Convertit l'argent sale en points de score sans risque de saisie." },
    bio: "Cerveau financier du crime organisé américain, pionnier du blanchiment d'argent et des casinos (La Havane, Las Vegas). Mort sans condamnation majeure."
  },

  {
    id: "siegel", family: "cosa_nostra",
    name: "Bugsy Siegel", alias: "Bugsy", faction: "National Crime Syndicate", country: "USA", flag: "🇺🇸",
    era: "1931 – 1947", status: "Assassiné en 1947",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4a/Bugsy_Siegel_with_his_attorneys_%28cropped%29.jpg/330px-Bugsy_Siegel_with_his_attorneys_%28cropped%29.jpg",
    stats: { danger: 84, fame: 86, money: 80, crime: 80, recognition: 85 },
    signature: { name: "Le Flamingo", desc: "Bâtit un casino : génère des revenus passifs chaque tour, mais devient une cible." },
    bio: "Gangster flamboyant et tueur du syndicat, il misa sur le désert du Nevada pour bâtir le Flamingo, posant la première pierre du Las Vegas moderne — ce qui lui coûta la vie."
  },
  {
    id: "anastasia", family: "cosa_nostra",
    name: "Albert Anastasia", alias: "The Mad Hatter", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1951 – 1957", status: "Assassiné chez le barbier en 1957",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/AlbertAnastasia1950s.jpg/330px-AlbertAnastasia1950s.jpg",
    stats: { danger: 93, fame: 80, money: 66, crime: 84, recognition: 78 },
    signature: { name: "Murder, Inc.", desc: "Désigne une cible : elle est éliminée au prochain tour, où qu'elle se cache." },
    bio: "Chef de 'Murder, Inc.', le bras armé du syndicat, il commandita des centaines de meurtres. Sa propre fin, abattu dans un fauteuil de barbier, est devenue iconique."
  },

  {
    id: "rothstein", family: "cosa_nostra",
    name: "Arnold Rothstein", alias: "The Brain", faction: "New York", country: "USA", flag: "🇺🇸",
    era: "1910 – 1928", status: "Assassiné en 1928",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e4/American_Gambler_Arnold_Rothstein_At_His_Desk.jpg/330px-American_Gambler_Arnold_Rothstein_At_His_Desk.jpg",
    stats: { danger: 50, fame: 82, money: 90, crime: 78, recognition: 80 },
    signature: { name: "Les Black Sox", desc: "Truque la partie : changez le résultat d'un lancer de dé une fois par partie." },
    bio: "'Le Cerveau', parrain financier qui transforma le crime new-yorkais en business. Accusé d'avoir truqué les World Series de 1919, il forma toute une génération de futurs caïds."
  },
  {
    id: "schultz", family: "cosa_nostra",
    name: "Dutch Schultz", alias: "The Dutchman", faction: "New York", country: "USA", flag: "🇺🇸",
    era: "1928 – 1935", status: "Assassiné en 1935",
    photo: "https://upload.wikimedia.org/wikipedia/en/thumb/a/aa/Schultz_dutch_mug.jpg/330px-Schultz_dutch_mug.jpg",
    stats: { danger: 80, fame: 76, money: 74, crime: 78, recognition: 72 },
    signature: { name: "La Loterie Clandestine", desc: "Racket des paris : +2 revenus, mais la Commission peut ordonner votre élimination." },
    bio: "Baron de la bière de contrebande et de la loterie clandestine de Harlem. Son projet d'assassiner le procureur Dewey poussa la Commission à le faire éliminer le premier."
  },

  {
    id: "gigante", family: "cosa_nostra",
    name: "Vincent Gigante", alias: "The Chin", faction: "Famille Genovese", country: "USA", flag: "🇺🇸",
    era: "1981 – 1997", status: "Condamné — mort en prison en 2005",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Vincent_Gigante_NYWTS.jpg/330px-Vincent_Gigante_NYWTS.jpg",
    stats: { danger: 82, fame: 78, money: 80, crime: 86, recognition: 76 },
    signature: { name: "L'Oddball", desc: "Feint la folie : esquive la première condamnation jouée contre lui chaque partie." },
    bio: "Parrain des Genovese qui erra 30 ans en robe de chambre dans Greenwich Village, simulant la démence pour échapper aux procès. Le FBI mit des décennies à percer 'The Chin'."
  },
  {
    id: "bonanno", family: "cosa_nostra",
    name: "Joseph Bonanno", alias: "Joe Bananas", faction: "Famille Bonanno", country: "USA", flag: "🇺🇸",
    era: "1931 – 1968", status: "Retraité — mort libre en 2002",
    photo: "https://upload.wikimedia.org/wikipedia/commons/9/94/Joseph_Bonanno_%28cropped%29.jpg",
    stats: { danger: 76, fame: 80, money: 84, crime: 88, recognition: 78 },
    signature: { name: "Dynastie", desc: "Fonde une famille : vos recrues 'Cosa Nostra' arrivent en jeu avec +1." },
    bio: "Plus jeune parrain de l'histoire des Cinq Familles, à leur tête dès 26 ans. Il régna 37 ans, survécut à la guerre des 'Banana Wars' et mourut nonagénaire, libre, en Arizona."
  },
  {
    id: "gravano", family: "cosa_nostra",
    name: "Salvatore Gravano", alias: "Sammy the Bull", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1970 – 1991", status: "Repenti — libéré, podcasteur",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f7/Sammy_Gravano_%28arrest_photo_-_1990%29.jpg/330px-Sammy_Gravano_%28arrest_photo_-_1990%29.jpg",
    stats: { danger: 88, fame: 82, money: 64, crime: 80, recognition: 80 },
    signature: { name: "Le Repenti", desc: "Trahison : élimine le chef de votre propre famille et rejoint l'adversaire avec ses secrets." },
    bio: "Bras droit de John Gotti et tueur aux 19 meurtres avoués. Son retournement en 1991 — le plus haut gradé à témoigner contre la mafia — fit tomber le Teflon Don."
  },
  {
    id: "valachi", family: "cosa_nostra",
    name: "Joe Valachi", alias: "Joe Cargo", faction: "Famille Genovese", country: "USA", flag: "🇺🇸",
    era: "1930 – 1963", status: "Mort en détention protégée en 1971",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Mafioso_Joseph_Valachi_%28cropped%29.jpg/330px-Mafioso_Joseph_Valachi_%28cropped%29.jpg",
    stats: { danger: 58, fame: 76, money: 40, crime: 62, recognition: 82 },
    signature: { name: "L'Aveu Public", desc: "Révèle toutes les cartes cachées du plateau, alliées comme ennemies." },
    bio: "Premier mafioso à briser publiquement l'omertà : son témoignage télévisé de 1963 devant le Sénat révéla au monde l'existence et le fonctionnement de la 'Cosa Nostra'."
  },
  {
    id: "maranzano", family: "cosa_nostra",
    name: "Salvatore Maranzano", alias: "Little Caesar", faction: "Castellammarese", country: "USA / Italie", flag: "🇺🇸",
    era: "1930 – 1931", status: "Assassiné en 1931",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Salvatore_Maranzano_%28cropped%29.jpg/330px-Salvatore_Maranzano_%28cropped%29.jpg",
    stats: { danger: 80, fame: 78, money: 72, crime: 82, recognition: 76 },
    signature: { name: "Capo di Tutti Capi", desc: "S'auto-proclame chef suprême : tous tes alliés gagnent +1 le premier tour." },
    bio: "Vainqueur de la guerre des Castellammarese, il se proclama 'patron des patrons' et organisa la mafia en Cinq Familles — avant d'être éliminé sur ordre de Luciano quelques mois plus tard."
  },
  {
    id: "masseria", family: "cosa_nostra",
    name: "Joe Masseria", alias: "Joe the Boss", faction: "Famille Genovese", country: "USA / Italie", flag: "🇺🇸",
    era: "1922 – 1931", status: "Abattu dans un restaurant en 1931",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6c/Giuseppe_%E2%80%9EJoe%E2%80%9C_Masseria.jpg/330px-Giuseppe_%E2%80%9EJoe%E2%80%9C_Masseria.jpg",
    stats: { danger: 78, fame: 72, money: 70, crime: 80, recognition: 72 },
    signature: { name: "L'Homme qui Esquive les Balles", desc: "Réputé increvable : annule la première manche perdue." },
    bio: "Patron de la pègre new-yorkaise des années 20, réputé capable d'esquiver les balles. Trahi par son lieutenant Luciano au cœur de la guerre des Castellammarese."
  },
  {
    id: "lucchese", family: "cosa_nostra",
    name: "Tommy Lucchese", alias: "Three-Finger Brown", faction: "Famille Lucchese", country: "USA", flag: "🇺🇸",
    era: "1951 – 1967", status: "Mort de cause naturelle en 1967",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Tommy_Lucchese_1958_by_the_Associated_Press_%28cropped%29.jpg/330px-Tommy_Lucchese_1958_by_the_Associated_Press_%28cropped%29.jpg",
    stats: { danger: 68, fame: 74, money: 84, crime: 86, recognition: 72 },
    signature: { name: "L'Ami Politique", desc: "Corruption : copie la compétence d'une carte alliée déjà jouée." },
    bio: "Fondateur de la famille Lucchese, maître des réseaux politiques et de la confection new-yorkaise. Mort libre dans son lit après une carrière sans condamnation majeure."
  },
  {
    id: "colombo", family: "cosa_nostra",
    name: "Joseph Colombo", alias: "Joe", faction: "Famille Colombo", country: "USA", flag: "🇺🇸",
    era: "1963 – 1971", status: "Abattu en public en 1971 (mort en 1978)",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Joseph_Colombo_speaking_to_newsmen_1971.jpg/330px-Joseph_Colombo_speaking_to_newsmen_1971.jpg",
    stats: { danger: 70, fame: 82, money: 72, crime: 80, recognition: 80 },
    signature: { name: "La Ligue", desc: "Rassemble les foules : +8 % à tes cartes suivantes (cumulable)." },
    bio: "Plus jeune chef des Cinq Familles, il fonda une ligue militante très médiatisée — jusqu'à être abattu en plein meeting devant les caméras, geste qui le rendit célèbre."
  },
  {
    id: "magliocco", family: "cosa_nostra",
    name: "Joseph Magliocco", alias: "Joe Malio", faction: "Famille Profaci", country: "USA", flag: "🇺🇸",
    era: "1962 – 1963", status: "Mort de cause naturelle en 1963",
    photo: "https://upload.wikimedia.org/wikipedia/commons/d/d5/Joe_Magliocco.jpg",
    stats: { danger: 58, fame: 60, money: 62, crime: 66, recognition: 55 },
    signature: { name: "Le Complot Raté", desc: "Mise risquée : +30 % cette manche, mais -10 % la suivante." },
    bio: "Successeur de Profaci, mêlé à un complot avorté pour éliminer d'autres parrains. Démasqué par la Commission, il mourut peu après d'une crise cardiaque."
  },
  {
    id: "galante", family: "cosa_nostra",
    name: "Carmine Galante", alias: "Lilo", faction: "Famille Bonanno", country: "USA", flag: "🇺🇸",
    era: "1974 – 1979", status: "Assassiné, cigare aux lèvres, en 1979",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Carmine_Galante_1947.jpg/330px-Carmine_Galante_1947.jpg",
    stats: { danger: 90, fame: 76, money: 70, crime: 84, recognition: 74 },
    signature: { name: "Prise de Pouvoir", desc: "+25 % de puissance mais devient la cible prioritaire de l'IA." },
    bio: "Tueur impitoyable des Bonanno qui voulut s'emparer du trafic d'héroïne new-yorkais. Sa fin — abattu le cigare aux lèvres dans un patio — est l'une des images les plus iconiques de la mafia."
  },
  {
    id: "persico", family: "cosa_nostra",
    name: "Carmine Persico", alias: "The Snake", faction: "Famille Colombo", country: "USA", flag: "🇺🇸",
    era: "1973 – 1993", status: "Condamné à 139 ans — mort en prison en 2019",
    photo: "https://upload.wikimedia.org/wikipedia/en/thumb/b/bd/Carminepersico.jpg/330px-Carminepersico.jpg",
    stats: { danger: 84, fame: 76, money: 72, crime: 84, recognition: 76 },
    signature: { name: "Le Serpent", desc: "Dirige depuis sa cellule : reste actif même après avoir été 'éliminé'." },
    bio: "'Le Serpent', chef de la famille Colombo qu'il continua de diriger depuis sa cellule via son fils, déclenchant une guerre interne sanglante. Condamné à 139 ans de prison."
  },
  {
    id: "massino", family: "cosa_nostra",
    name: "Joseph Massino", alias: "The Last Don", faction: "Famille Bonanno", country: "USA", flag: "🇺🇸",
    era: "1991 – 2004", status: "Repenti — le premier parrain à témoigner",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7f/Joeymassinocrop.jpg/330px-Joeymassinocrop.jpg",
    stats: { danger: 76, fame: 72, money: 82, crime: 86, recognition: 74 },
    signature: { name: "Le Dernier Don", desc: "S'il perd, il retourne sa veste : vole la compétence de la carte adverse." },
    bio: "Dernier grand parrain new-yorkais en activité, il bannit même l'usage de son nom par prudence. Pris au piège, il devint le premier chef de famille à témoigner contre la sienne."
  },
  {
    id: "dellacroce", family: "cosa_nostra",
    name: "Aniello Dellacroce", alias: "Mr. Neil", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1957 – 1985", status: "Mort de cause naturelle en 1985",
    photo: "https://upload.wikimedia.org/wikipedia/en/e/e7/Aniellodellacroce.jpg",
    stats: { danger: 82, fame: 70, money: 68, crime: 80, recognition: 68 },
    signature: { name: "Le Mentor", desc: "Renforce un allié : la prochaine carte jouée gagne +15 %." },
    bio: "Sous-chef redouté des Gambino et mentor de John Gotti. Gardien des traditions de la 'vieille école', sa mort ouvrit la voie au coup d'État sanglant de Gotti."
  },
  {
    id: "buchalter", family: "cosa_nostra",
    name: "Louis Buchalter", alias: "Lepke", faction: "Murder, Inc.", country: "USA", flag: "🇺🇸",
    era: "1930 – 1944", status: "Exécuté sur la chaise électrique en 1944",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Louis_Buchalter.jpg/330px-Louis_Buchalter.jpg",
    stats: { danger: 84, fame: 80, money: 78, crime: 86, recognition: 80 },
    signature: { name: "Le Contrat", desc: "Désigne une cible : -25 % à la carte adverse jouée." },
    bio: "Patron de 'Murder, Inc.' et roi du racket syndical new-yorkais. Seul grand chef de la mafia américaine à avoir été exécuté légalement, sur la chaise électrique de Sing Sing."
  },
  {
    id: "reles", family: "cosa_nostra",
    name: "Abe Reles", alias: "Kid Twist", faction: "Murder, Inc.", country: "USA", flag: "🇺🇸",
    era: "1931 – 1941", status: "« Tombé » d'une fenêtre sous protection en 1941",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/Abe-reles.jpg/330px-Abe-reles.jpg",
    stats: { danger: 72, fame: 72, money: 50, crime: 72, recognition: 72 },
    signature: { name: "Le Canari", desc: "Balance : révèle et annule la compétence de la carte adverse." },
    bio: "Tueur de Murder, Inc. devenu informateur ('le canari qui chantait'). Il envoya plusieurs complices à la chaise avant de chuter mystérieusement d'une fenêtre d'hôtel gardée par la police."
  },
  {
    id: "adonis", family: "cosa_nostra",
    name: "Joe Adonis", alias: "Joey A", faction: "Famille Genovese", country: "USA / Italie", flag: "🇺🇸",
    era: "1931 – 1956", status: "Déporté en Italie — mort en 1971",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Joe_Adonis_%28mugshot%2C_1937%29.jpg/330px-Joe_Adonis_%28mugshot%2C_1937%29.jpg",
    stats: { danger: 64, fame: 76, money: 80, crime: 82, recognition: 74 },
    signature: { name: "Le Beau Gosse", desc: "Charisme : +8 % à tes cartes suivantes (cumulable)." },
    bio: "Membre élégant de la Commission, propriétaire de tripots et allié de Luciano. Si vaniteux qu'il prit le nom d'Adonis ; finit déporté en Italie pour avoir caché sa nationalité."
  },
  {
    id: "zerilli", family: "cosa_nostra",
    name: "Joseph Zerilli", alias: "Joe Z", faction: "Detroit Partnership", country: "USA", flag: "🇺🇸",
    era: "1936 – 1977", status: "Mort de cause naturelle en 1977",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Vito_William_Tocco_%26_Joseph_Zerilli.jpg/330px-Vito_William_Tocco_%26_Joseph_Zerilli.jpg",
    stats: { danger: 70, fame: 68, money: 82, crime: 84, recognition: 70 },
    signature: { name: "La Partnership", desc: "Stabilité : ne subit jamais plus de -10 % par effet adverse." },
    bio: "Parrain de la 'Detroit Partnership' pendant plus de 40 ans, siège de la Commission nationale. Une discrétion et une longévité exemplaires dans le crime organisé américain."
  },
  {
    id: "mangano", family: "cosa_nostra",
    name: "Vincent Mangano", alias: "The Executioner", faction: "Famille Gambino", country: "USA / Italie", flag: "🇺🇸",
    era: "1931 – 1951", status: "Disparu sans laisser de trace en 1951",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/34/Vincent_Mangano%27s_1933_Mugshot.jpg/330px-Vincent_Mangano%27s_1933_Mugshot.jpg",
    stats: { danger: 72, fame: 66, money: 76, crime: 82, recognition: 66 },
    signature: { name: "L'Ancien", desc: "Fonde la lignée : +10 % à tes cartes 'Cosa Nostra' tout le combat." },
    bio: "Premier parrain de la famille qui deviendra les Gambino, membre fondateur de la Commission. Il disparut sans laisser de trace en 1951, victime présumée de son rival Anastasia."
  },
  {
    id: "profaci", family: "cosa_nostra",
    name: "Joe Profaci", alias: "The Olive Oil King", faction: "Famille Profaci", country: "USA / Italie", flag: "🇮🇹",
    era: "1928 – 1962", status: "Mort d'un cancer en 1962",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Joseph_Profaci_NYWTS.jpg/330px-Joseph_Profaci_NYWTS.jpg",
    stats: { danger: 64, fame: 68, money: 82, crime: 82, recognition: 68 },
    signature: { name: "Le Roi de l'Huile d'Olive", desc: "Façade commerciale : génère 25 💵 par manche jouée." },
    bio: "Membre fondateur de la Commission et patron de la future famille Colombo. Importateur d'huile d'olive comme couverture, sa pingrerie déclencha la révolte sanglante des frères Gallo."
  },
  {
    id: "castellano", family: "cosa_nostra",
    name: "Paul Castellano", alias: "Big Paul", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1976 – 1985", status: "Abattu devant un steakhouse sur ordre de Gotti",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/NYPICHPDPICT000059241377_%28cropped%29_%28b%29.jpg/330px-NYPICHPDPICT000059241377_%28cropped%29_%28b%29.jpg",
    stats: { danger: 70, fame: 78, money: 84, crime: 84, recognition: 80 },
    signature: { name: "Le PDG", desc: "Gestion d'entreprise : double les revenus 💰 gagnés ce combat." },
    bio: "Successeur de Carlo Gambino, il dirigeait la plus puissante famille de New York comme une entreprise. Son assassinat spectaculaire devant le Sparks Steak House porta Gotti au sommet."
  },
  {
    id: "ruggiero", family: "cosa_nostra",
    name: "Angelo Ruggiero", alias: "Quack Quack", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1975 – 1989", status: "Mort d'un cancer en 1989",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8a/Angelo_Ruggiero_%281940-1989%29_1965_mugshot.jpg/330px-Angelo_Ruggiero_%281940-1989%29_1965_mugshot.jpg",
    stats: { danger: 76, fame: 62, money: 58, crime: 72, recognition: 60 },
    signature: { name: "La Langue Trop Pendue", desc: "Bavard sur écoute : -15 % mais inflige -25 % à l'adversaire." },
    bio: "Homme de main et ami de Gotti, surnommé 'Quack Quack' pour son bavardage incessant au téléphone — capté par le FBI, ce qui causa la perte de toute la faction."
  },
  {
    id: "scarpa", family: "cosa_nostra",
    name: "Greg Scarpa", alias: "The Grim Reaper", faction: "Famille Colombo", country: "USA", flag: "🇺🇸",
    era: "1950 – 1992", status: "Mort en prison en 1994",
    photo: "https://upload.wikimedia.org/wikipedia/commons/8/86/Scarpaa.jpg",
    stats: { danger: 90, fame: 68, money: 60, crime: 80, recognition: 70 },
    signature: { name: "La Faucheuse", desc: "Tueur ET indic du FBI : élimine une cible sans jamais être inquiété." },
    bio: "Capo des Colombo et l'un des tueurs les plus prolifiques de sa génération, tout en étant informateur secret du FBI pendant des décennies — un double jeu qui défie l'entendement."
  },
  {
    id: "madden", family: "cosa_nostra",
    name: "Owney Madden", alias: "The Killer", faction: "New York", country: "USA / GB", flag: "🇺🇸",
    era: "1920 – 1935", status: "Retraité — mort de cause naturelle en 1965",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d5/OwneyMadden.jpg/330px-OwneyMadden.jpg",
    stats: { danger: 76, fame: 80, money: 78, crime: 80, recognition: 80 },
    signature: { name: "Le Cotton Club", desc: "Empire du divertissement : +20 💵 par manche et +6 % d'aura." },
    bio: "Gangster anglais devenu roi de la nuit de Harlem, propriétaire du Cotton Club et bootlegger majeur. L'un des rares à se retirer paisiblement, dans les sources thermales d'Hot Springs."
  },
  {
    id: "magaddino", family: "cosa_nostra",
    name: "Stefano Magaddino", alias: "The Undertaker", faction: "Famille de Buffalo", country: "USA / Italie", flag: "🇺🇸",
    era: "1922 – 1974", status: "Mort de cause naturelle en 1974",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Stefano_Magaddino.jpg/330px-Stefano_Magaddino.jpg",
    stats: { danger: 70, fame: 66, money: 80, crime: 84, recognition: 68 },
    signature: { name: "Le Doyen", desc: "Vétéran de la Commission : immunisé aux effets '-%' adverses." },
    bio: "Parrain de Buffalo pendant plus de 50 ans et membre vétéran de la Commission. Croque-mort de profession, il survécut à toutes les guerres avant de mourir paisiblement, octogénaire."
  },
  {
    id: "trafficante", family: "cosa_nostra",
    name: "Santo Trafficante Jr.", alias: "The Silent Don", faction: "Famille de Tampa", country: "USA", flag: "🇺🇸",
    era: "1954 – 1987", status: "Mort de cause naturelle en 1987",
    photo: "https://upload.wikimedia.org/wikipedia/commons/8/8d/Santo_Trafficante%2C_Jr.jpg",
    stats: { danger: 68, fame: 76, money: 84, crime: 84, recognition: 78 },
    signature: { name: "Le Don Silencieux", desc: "Insaisissable : ne peut jamais être ciblé par une compétence adverse." },
    bio: "Parrain de Tampa, maître des casinos de La Havane et figure des complots CIA-Mafia contre Castro. Soupçonné dans l'affaire Kennedy, il mourut sans jamais avoir été condamné."
  },
  {
    id: "demeo", family: "cosa_nostra",
    name: "Roy DeMeo", alias: "Mr. Untouchable", faction: "Famille Gambino", country: "USA", flag: "🇺🇸",
    era: "1973 – 1983", status: "Assassiné par les siens en 1983",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Roy_Demeo_1981_FBI_mugshot_%28cropped%29.jpg/330px-Roy_Demeo_1981_FBI_mugshot_%28cropped%29.jpg",
    stats: { danger: 92, fame: 64, money: 58, crime: 76, recognition: 66 },
    signature: { name: "La Méthode Gemini", desc: "+30 % de puissance, mais ne peut pas esquiver." },
    bio: "Chef du plus effroyable équipe de tueurs des Gambino, auteur présumé de plus de 100 meurtres avec une 'méthode' de démembrement glaçante. Liquidé par sa propre famille devenue méfiante."
  },

  /* ============ L.A. MOB (côte ouest) ============ */

  /* ============ L.A. MOB (côte ouest) ============ */
  {
    id: "dragna", family: "la",
    name: "Jack Dragna", alias: "The Capone of L.A.", faction: "Los Angeles", country: "USA / Italie", flag: "🇺🇸",
    era: "1931 – 1956", status: "Mort de cause naturelle en 1956",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Jack_Dragna%2C_1953.png/330px-Jack_Dragna%2C_1953.png",
    stats: { danger: 78, fame: 74, money: 72, crime: 82, recognition: 74 },
    signature: { name: "Le Capone de L.A.", desc: "+20 % de puissance contre une carte 'Boss' adverse." },
    bio: "Parrain de la famille de Los Angeles, surnommé 'le Capone de L.A.' (avec ironie, vu sa modeste organisation). Rival malheureux de Bugsy Siegel pour le contrôle de la côte ouest."
  },
  {
    id: "roselli", family: "la",
    name: "Johnny Rosselli", alias: "Handsome Johnny", faction: "Outfit / Hollywood", country: "USA / Italie", flag: "🇺🇸",
    era: "1940 – 1976", status: "Retrouvé dans un baril en mer en 1976",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/John_Roselli_LA_mug_shot_%281948%29_%28cropped%29.jpg/330px-John_Roselli_LA_mug_shot_%281948%29_%28cropped%29.jpg",
    stats: { danger: 66, fame: 80, money: 78, crime: 82, recognition: 82 },
    signature: { name: "Les Plans de la CIA", desc: "Manipulation : copie la compétence de la carte adverse jouée." },
    bio: "Émissaire de l'Outfit à Hollywood et Las Vegas, mêlé aux complots CIA-Mafia pour assassiner Castro. Après avoir témoigné au Sénat, son corps fut retrouvé dans un baril en Floride."
  },
  {
    id: "bompensiero", family: "la",
    name: "Frank Bompensiero", alias: "Bomp", faction: "Los Angeles (San Diego)", country: "USA", flag: "🇺🇸",
    era: "1950 – 1977", status: "Abattu dans une cabine téléphonique en 1977",
    photo: "https://upload.wikimedia.org/wikipedia/en/0/0d/Bompensiero_FBI_photo.png",
    stats: { danger: 82, fame: 62, money: 56, crime: 76, recognition: 62 },
    signature: { name: "Double Jeu", desc: "Tueur ET indic : gagne 30 💵 même quand la manche est perdue." },
    bio: "Tueur prolifique de la famille de Los Angeles à San Diego, surnommé 'The Bomp'. Informateur secret du FBI pendant des années, démasqué et exécuté dans une cabine téléphonique."
  },

  /* ============ CARTEL DE MEDELLÍN ============ */
  {
    id: "escobar", family: "medellin",
    name: "Pablo Escobar", alias: "El Patrón", faction: "Cartel de Medellín", country: "Colombie", flag: "🇨🇴",
    era: "1976 – 1993", status: "Abattu par la police en 1993",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/be/Pablo_Escobar_Mug_%28cropped%29%28b%29.jpg/960px-Pablo_Escobar_Mug_%28cropped%29%28b%29.jpg",
    stats: { danger: 98, fame: 97, money: 100, crime: 99, recognition: 98 },
    signature: { name: "Plata o Plomo", desc: "Force un adversaire à se rallier (corruption) ou à être éliminé du plateau." },
    bio: "Fondateur du cartel de Medellín, il contrôlait ~80% de la cocaïne vers les USA. Listé par Forbes parmi les plus riches du monde. Sa guerre contre l'État fit des milliers de morts."
  },
  {
    id: "felix", family: "medellin",
    name: "Griselda Blanco", alias: "La Madrina", faction: "Cartel de Medellín", country: "Colombie", flag: "🇨🇴",
    era: "1970 – 1985", status: "Abattue en 2012",
    photo: "https://upload.wikimedia.org/wikipedia/commons/a/a1/Griselda_Blanco_Medellin.jpg",
    stats: { danger: 94, fame: 84, money: 89, crime: 91, recognition: 81 },
    signature: { name: "La Veuve Noire", desc: "Élimine une cible isolée et gagne ses ressources." },
    bio: "Pionnière du trafic de cocaïne vers Miami, surnommée 'La Marraine'. Réputée d'une violence extrême, on lui attribue des centaines de meurtres."
  },
  {
    id: "lehder", family: "medellin",
    name: "Carlos Lehder", alias: "El Alemán", faction: "Cartel de Medellín", country: "Colombie", flag: "🇨🇴",
    era: "1976 – 1987", status: "Condamné (USA) — libéré en 2020",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/83/Carlos_Lehder.jpg/330px-Carlos_Lehder.jpg",
    stats: { danger: 78, fame: 75, money: 90, crime: 86, recognition: 72 },
    signature: { name: "Norman's Cay", desc: "Ouvre une route aérienne : +2 revenus par tour tant qu'aucune 'Police' n'est jouée." },
    bio: "Génie logistique du cartel, il acheta une île aux Bahamas (Norman's Cay) pour en faire une plaque tournante de la cocaïne par avion vers les États-Unis."
  },
  {
    id: "gacha", family: "medellin",
    name: "Gonzalo Rodríguez Gacha", alias: "El Mexicano", faction: "Cartel de Medellín", country: "Colombie", flag: "🇨🇴",
    era: "1980 – 1989", status: "Abattu par la police en 1989",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/Rodriguezgacha.png/330px-Rodriguezgacha.png",
    stats: { danger: 90, fame: 70, money: 88, crime: 87, recognition: 66 },
    signature: { name: "Armée Privée", desc: "Invoque des sicarios : double la défense de votre famille pendant 1 tour." },
    bio: "Bras armé du cartel, passionné de culture mexicaine d'où son surnom. Il finança des armées privées de sicarios et figura, lui aussi, au classement Forbes."
  },

  {
    id: "ochoa", family: "medellin",
    name: "Jorge Luis Ochoa", alias: "El Gordo", faction: "Cartel de Medellín", country: "Colombie", flag: "🇨🇴",
    era: "1977 – 1991", status: "Emprisonné, puis libéré en 1996",
    photo: "https://upload.wikimedia.org/wikipedia/commons/8/80/Jorgeochoavasquez.png",
    stats: { danger: 66, fame: 74, money: 90, crime: 84, recognition: 70 },
    signature: { name: "Le Clan", desc: "Famille soudée : tant qu'un autre Ochoa ou Escobar est en jeu, gagnez +1 défense." },
    bio: "Membre du clan Ochoa, co-fondateur du cartel de Medellín aux côtés d'Escobar. Éleveur de chevaux fortuné, il fut l'un des cerveaux logistiques de l'exportation de cocaïne."
  },
  {
    id: "fabio", family: "medellin",
    name: "Fabio Ochoa", alias: "El Gordito", faction: "Cartel de Medellín", country: "Colombie", flag: "🇨🇴",
    era: "1981 – 1999", status: "Extradé aux USA — condamné à 30 ans",
    photo: "https://upload.wikimedia.org/wikipedia/commons/4/42/Fabioochoav.png",
    stats: { danger: 64, fame: 72, money: 86, crime: 82, recognition: 70 },
    signature: { name: "Le Clan Ochoa", desc: "Famille : +12 % tant qu'un autre Ochoa ou Escobar est dans ton deck." },
    bio: "Plus jeune des frères Ochoa, piliers du cartel de Medellín. Après une première reddition, il reprit le trafic et fut extradé aux États-Unis dans la grande opération 'Millennium'."
  },

  /* ============ CARTEL DE SINALOA ============ */
  {
    id: "guzman", family: "sinaloa",
    name: "Joaquín Guzmán", alias: "El Chapo", faction: "Cartel de Sinaloa", country: "Mexique", flag: "🇲🇽",
    era: "1989 – 2016", status: "Condamné à perpétuité (USA, 2019)",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/80/Booking_photo_of_Joaquin_%E2%80%9CEl_Chapo%E2%80%9C_Guzman_%28front%29.jpg/330px-Booking_photo_of_Joaquin_%E2%80%9CEl_Chapo%E2%80%9C_Guzman_%28front%29.jpg",
    stats: { danger: 95, fame: 93, money: 96, crime: 97, recognition: 95 },
    signature: { name: "Le Tunnel", desc: "S'échappe de n'importe quelle zone de capture et revient en jeu au tour suivant." },
    bio: "Chef du cartel de Sinaloa, célèbre pour deux évasions spectaculaires de prisons de haute sécurité, dont une par un tunnel d'1,5 km creusé sous sa cellule."
  },
  {
    id: "mayo", family: "sinaloa",
    name: "Ismael Zambada", alias: "El Mayo", faction: "Cartel de Sinaloa", country: "Mexique", flag: "🇲🇽",
    era: "1989 – 2024", status: "Arrêté aux USA en 2024",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/ISMAEL_ZAMBADA_GARCIA.png/330px-ISMAEL_ZAMBADA_GARCIA.png",
    stats: { danger: 88, fame: 80, money: 94, crime: 95, recognition: 76 },
    signature: { name: "Le Fantôme", desc: "N'apparaît jamais sur le plateau adverse : immunisé aux cartes 'Surveillance'." },
    bio: "Co-fondateur du cartel de Sinaloa, resté dans l'ombre pendant des décennies sans jamais être emprisonné — jusqu'à son arrestation surprise en 2024. Maître de la discrétion."
  },
  {
    id: "azul", family: "sinaloa",
    name: "Juan José Esparragoza", alias: "El Azul", faction: "Cartel de Sinaloa", country: "Mexique", flag: "🇲🇽",
    era: "1990 – 2014", status: "Mort présumée en 2014 (jamais confirmée)",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7c/Esparragoza-Moreno.jpeg/330px-Esparragoza-Moreno.jpeg",
    stats: { danger: 74, fame: 72, money: 88, crime: 86, recognition: 72 },
    signature: { name: "Le Médiateur", desc: "Diplomate : annule la compétence agressive de la carte adverse." },
    bio: "Surnommé 'le Bleu', l'un des chefs les plus respectés de Sinaloa, réputé pour son génie de la négociation entre cartels. Sa mort, annoncée en 2014, n'a jamais été prouvée."
  },

  /* ============ CARTEL DE GUADALAJARA ============ */
  {
    id: "gallardo", family: "guadalajara",
    name: "Miguel Ángel Félix Gallardo", alias: "El Padrino", faction: "Cartel de Guadalajara", country: "Mexique", flag: "🇲🇽",
    era: "1980 – 1989", status: "Incarcéré depuis 1989",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7d/Mugshot_miguel_%C3%A1ngel_f%C3%A9lix_gallardo.png/330px-Mugshot_miguel_%C3%A1ngel_f%C3%A9lix_gallardo.png",
    stats: { danger: 86, fame: 82, money: 92, crime: 94, recognition: 80 },
    signature: { name: "Le Partage des Plazas", desc: "Divise le territoire : crée jusqu'à 3 cartes 'Cartel' alliées plus faibles." },
    bio: "'Le Parrain' qui unifia le trafic mexicain puis, depuis sa cellule, répartit les routes entre ses lieutenants — donnant naissance aux cartels de Sinaloa, Tijuana et Juárez."
  },
  {
    id: "caro", family: "guadalajara",
    name: "Rafael Caro Quintero", alias: "Narco de Narcos", faction: "Cartel de Guadalajara", country: "Mexique", flag: "🇲🇽",
    era: "1980 – 1985", status: "Ré-arrêté en 2022",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Rafael_Caro_Quintero.jpg/330px-Rafael_Caro_Quintero.jpg",
    stats: { danger: 88, fame: 78, money: 85, crime: 86, recognition: 74 },
    signature: { name: "Rancho Búfalo", desc: "Plantation géante : +3 revenus, mais une carte 'DEA' peut tout détruire." },
    bio: "Cofondateur du cartel, propriétaire d'une plantation de cannabis colossale. L'enlèvement et le meurtre de l'agent de la DEA Kiki Camarena en 1985 fit de lui une cible obsessionnelle des USA."
  },

  /* ============ CARTEL DE CALI ============ */
  {
    id: "gilberto", family: "cali",
    name: "Gilberto Rodríguez Orejuela", alias: "El Ajedrecista", faction: "Cartel de Cali", country: "Colombie", flag: "🇨🇴",
    era: "1977 – 1995", status: "Extradé, mort en prison en 2022",
    photo: "https://upload.wikimedia.org/wikipedia/commons/b/b3/Traqueticogilberticorodriguez.png",
    stats: { danger: 70, fame: 80, money: 95, crime: 90, recognition: 78 },
    signature: { name: "Le Joueur d'Échecs", desc: "Anticipe : voyez la prochaine carte adverse et annulez-la une fois par partie." },
    bio: "'Le Joueur d'échecs', cerveau du cartel de Cali. Il dirigeait l'empire de la cocaïne comme une entreprise, préférant corrompre l'État plutôt que de lui faire la guerre."
  },
  {
    id: "miguelro", family: "cali",
    name: "Miguel Rodríguez Orejuela", alias: "El Señor", faction: "Cartel de Cali", country: "Colombie", flag: "🇨🇴",
    era: "1977 – 1995", status: "Extradé aux USA en 2004",
    photo: "https://upload.wikimedia.org/wikipedia/commons/7/75/Traqueticomiguelrodriguez.png",
    stats: { danger: 68, fame: 74, money: 93, crime: 88, recognition: 70 },
    signature: { name: "Réseau d'Espions", desc: "Surveillance totale : révèle la main adverse au début de chaque tour." },
    bio: "Frère cadet et co-dirigeant du cartel de Cali, maître du renseignement. Il infiltra la police et les télécoms pour traquer informateurs et rivaux avant qu'ils n'agissent."
  },
  {
    id: "santacruz", family: "cali",
    name: "José Santacruz Londoño", alias: "Chepe", faction: "Cartel de Cali", country: "Colombie", flag: "🇨🇴",
    era: "1977 – 1996", status: "Évadé puis abattu en 1996",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/79/Chepe_1977.jpg/330px-Chepe_1977.jpg",
    stats: { danger: 60, fame: 70, money: 90, crime: 86, recognition: 68 },
    signature: { name: "L'Ingénieur", desc: "Méthodique : +10 % à chaque manche supplémentaire du combat." },
    bio: "Troisième tête du cartel de Cali, gestionnaire méticuleux des routes vers New York. Si obsédé par le prestige qu'il tenta de bâtir un château gothique à Cali."
  },
  {
    id: "herrera", family: "cali",
    name: "Hélmer Herrera", alias: "Pacho", faction: "Cartel de Cali", country: "Colombie", flag: "🇨🇴",
    era: "1980 – 1996", status: "Assassiné en prison en 1998",
    photo: "https://upload.wikimedia.org/wikipedia/commons/9/99/Pachoherrera.png",
    stats: { danger: 66, fame: 68, money: 88, crime: 84, recognition: 66 },
    signature: { name: "Le Distributeur", desc: "Logistique : ta prochaine carte ignore les faiblesses de type." },
    bio: "Quatrième chef du cartel de Cali, responsable de la distribution sur la côte est américaine. Figure discrète, il se rendit puis fut assassiné en détention."
  },
  {
    id: "rasguno", family: "cali",
    name: "Hernando Gómez", alias: "Rasguño", faction: "Cartel du Norte del Valle", country: "Colombie", flag: "🇨🇴",
    era: "1990 – 2004", status: "Extradé aux USA en 2007",
    photo: "https://upload.wikimedia.org/wikipedia/commons/9/94/Gomez-Bustamante.jpg",
    stats: { danger: 70, fame: 66, money: 84, crime: 82, recognition: 64 },
    signature: { name: "L'Héritier", desc: "Reprend le flambeau : +15 % si une carte 'Cali' a déjà été jouée." },
    bio: "Chef du cartel du Norte del Valle, successeur des grandes heures de Cali. Sa guerre interne sanglante et sa cavale au Brésil firent de lui l'un des derniers grands capos colombiens."
  },

  /* ============ CARTEL DE SINALOA ============ */

  /* ============ COSA NOSTRA SICILIANA ============ */
  {
    id: "riina", family: "sicilia",
    name: "Salvatore Riina", alias: "Totò u Curtu", faction: "Corleonesi", country: "Italie", flag: "🇮🇹",
    era: "1974 – 1993", status: "Condamné à perpétuité — mort en 2017",
    photo: "https://upload.wikimedia.org/wikipedia/en/c/c4/Salvatore_Riina2.jpg",
    stats: { danger: 96, fame: 84, money: 80, crime: 92, recognition: 82 },
    signature: { name: "Stratégie de la Terreur", desc: "Attentat : inflige des dégâts à tout le plateau, alliés comme ennemis." },
    bio: "Chef impitoyable des Corleonesi et 'patron des patrons' de Cosa Nostra. Il déclencha une guerre totale contre l'État italien, commanditant les attentats qui tuèrent les juges Falcone et Borsellino."
  },
  {
    id: "provenzano", family: "sicilia",
    name: "Bernardo Provenzano", alias: "U Tratturi", faction: "Corleonesi", country: "Italie", flag: "🇮🇹",
    era: "1993 – 2006", status: "Arrêté en 2006 après 43 ans de cavale",
    photo: "https://upload.wikimedia.org/wikipedia/commons/0/01/Bernardo_Provenzano.jpg",
    stats: { danger: 82, fame: 76, money: 78, crime: 86, recognition: 72 },
    signature: { name: "Pizzini", desc: "Reste introuvable : immunisé aux cartes 'Police' tant qu'il ne joue pas d'attaque." },
    bio: "Successeur de Riina, surnommé d'abord 'le Tracteur' pour sa violence, puis stratège de l'ombre. Il dirigea Cosa Nostra pendant 13 ans via de minuscules billets manuscrits, les 'pizzini', en cavale totale."
  },
  {
    id: "leggio", family: "sicilia",
    name: "Luciano Leggio", alias: "La Primula Rossa", faction: "Corleonesi", country: "Italie", flag: "🇮🇹",
    era: "1958 – 1974", status: "Condamné à perpétuité — mort en 1993",
    photo: "https://upload.wikimedia.org/wikipedia/commons/3/36/Luciano_Leggio.jpg",
    stats: { danger: 90, fame: 74, money: 70, crime: 86, recognition: 70 },
    signature: { name: "Le Mentor", desc: "Forme la relève : vos recrues 'Corleonesi' gagnent +1 en permanence." },
    bio: "Fondateur de la domination des Corleonesi et mentor de Riina et Provenzano. Surnommé 'la Primevère Rouge' pour ses cavales, il continua de régner depuis sa cellule."
  },
  {
    id: "buscetta", family: "sicilia",
    name: "Tommaso Buscetta", alias: "Le Boss des deux mondes", faction: "Cosa Nostra", country: "Italie", flag: "🇮🇹",
    era: "1950 – 1984", status: "Repenti — mort protégé aux USA en 2000",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3d/Tommaso_Buscetta_1.jpg/330px-Tommaso_Buscetta_1.jpg",
    stats: { danger: 70, fame: 86, money: 66, crime: 78, recognition: 84 },
    signature: { name: "Le Grand Témoin", desc: "Révèle la main adverse et annule une capacité 'famille' ennemie définitivement." },
    bio: "Premier grand repenti de la mafia sicilienne. Ses confessions au juge Falcone permirent le Maxi-Procès de Palerme : 360 condamnations, le coup le plus dur jamais porté à Cosa Nostra."
  },
  {
    id: "brusca", family: "sicilia",
    name: "Giovanni Brusca", alias: "U Verru", faction: "Corleonesi", country: "Italie", flag: "🇮🇹",
    era: "1980 – 1996", status: "Repenti — libéré en 2021",
    photo: "https://upload.wikimedia.org/wikipedia/en/2/27/Giovanni_Brusca.jpg",
    stats: { danger: 96, fame: 70, money: 60, crime: 84, recognition: 72 },
    signature: { name: "Le Détonateur", desc: "Sacrifie une zone entière : détruit toutes les cartes qui s'y trouvent." },
    bio: "'Le Porc', exécuteur des Corleonesi qui actionna la bombe de Capaci tuant le juge Falcone. Une centaine de meurtres avoués avant de devenir collaborateur de justice."
  },
  {
    id: "badalamenti", family: "sicilia",
    name: "Gaetano Badalamenti", alias: "Don Tano", faction: "Cosa Nostra", country: "Italie", flag: "🇮🇹",
    era: "1970 – 1984", status: "Condamné (Pizza Connection) — mort en prison en 2004",
    photo: "https://upload.wikimedia.org/wikipedia/en/c/ca/Gaetano_Badalamenti.jpg",
    stats: { danger: 76, fame: 76, money: 86, crime: 88, recognition: 74 },
    signature: { name: "Pizza Connection", desc: "Réseau transatlantique : +50 💵 et +10 % si une autre carte 'Cosa Nostra' est jouée." },
    bio: "Ancien chef de la Commission sicilienne, cerveau de la 'Pizza Connection' qui écoula l'héroïne via des pizzerias américaines. Chassé par les Corleonesi, condamné aux USA."
  },
  {
    id: "bagarella", family: "sicilia",
    name: "Leoluca Bagarella", alias: "Luchino", faction: "Corleonesi", country: "Italie", flag: "🇮🇹",
    era: "1980 – 1995", status: "Condamné à perpétuité",
    photo: "https://upload.wikimedia.org/wikipedia/en/2/2a/Leoluca_Bagarella.jpg",
    stats: { danger: 94, fame: 68, money: 64, crime: 82, recognition: 66 },
    signature: { name: "La Vengeance", desc: "+25 % de puissance après chaque manche que tu perds." },
    bio: "Beau-frère de Riina et l'un des tueurs les plus violents des Corleonesi. Il poursuivit la stratégie de la terreur contre l'État après l'arrestation des grands chefs."
  },
  {
    id: "pinogreco", family: "sicilia",
    name: "Giuseppe Greco", alias: "Scarpuzzedda", faction: "Corleonesi", country: "Italie", flag: "🇮🇹",
    era: "1981 – 1985", status: "Assassiné par les siens en 1985",
    photo: "https://upload.wikimedia.org/wikipedia/en/1/1d/Pinogreco.jpg",
    stats: { danger: 96, fame: 66, money: 56, crime: 80, recognition: 64 },
    signature: { name: "Le Tueur en Série", desc: "Élimine : la carte adverse jouée ne pourra plus l'être de tout le combat (déjà le cas)... inflige -25 %." },
    bio: "Surnommé 'Petite Chaussure', tueur le plus prolifique des Corleonesi avec des dizaines de meurtres pendant la deuxième guerre de mafia. Liquidé à son tour par ses propres alliés."
  },
  {
    id: "cuntrera", family: "sicilia",
    name: "Pasquale Cuntrera", alias: "Don Pasquale", faction: "Cuntrera-Caruana", country: "Italie", flag: "🇮🇹",
    era: "1970 – 1992", status: "Condamné — mort en 2022",
    photo: "https://upload.wikimedia.org/wikipedia/en/f/ff/Pasquale_Cuntrera.jpg",
    stats: { danger: 62, fame: 66, money: 90, crime: 86, recognition: 64 },
    signature: { name: "Les Banquiers de la Mafia", desc: "Blanchiment : convertit la moitié des dégâts subis en argent." },
    bio: "Tête du clan Cuntrera-Caruana, les 'banquiers de Cosa Nostra'. Depuis le Venezuela puis le Canada, il blanchit des milliards de l'héroïne mondiale à travers un empire financier."
  },

  /* ============ CARTEL DE SINALOA ============ */

  /* ============ CHICAGO OUTFIT ============ */
  {
    id: "capone", family: "outfit",
    name: "Al Capone", alias: "Scarface", faction: "Chicago Outfit", country: "USA", flag: "🇺🇸",
    era: "1925 – 1931", status: "Condamné (évasion fiscale) — mort en 1947",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e1/Al_Capone_in_1930_%28manually_dusted%29.jpg/330px-Al_Capone_in_1930_%28manually_dusted%29.jpg",
    stats: { danger: 88, fame: 96, money: 90, crime: 92, recognition: 99 },
    signature: { name: "Massacre de la Saint-Valentin", desc: "Inflige des dégâts massifs à toute une faction rivale en un seul tour." },
    bio: "Patron de l'Outfit de Chicago pendant la Prohibition. Empire bâti sur l'alcool de contrebande, le jeu et la prostitution. Tombé non pour ses meurtres mais pour fraude fiscale."
  },
  {
    id: "nitti", family: "outfit",
    name: "Frank Nitti", alias: "The Enforcer", faction: "Chicago Outfit", country: "USA", flag: "🇺🇸",
    era: "1932 – 1943", status: "Suicide en 1943",
    photo: "https://upload.wikimedia.org/wikipedia/en/9/98/Franknitti.jpg",
    stats: { danger: 82, fame: 70, money: 68, crime: 78, recognition: 72 },
    signature: { name: "L'Exécuteur", desc: "Quand un allié est éliminé, infligez immédiatement des dégâts à l'attaquant." },
    bio: "Bras droit et successeur d'Al Capone à la tête de l'Outfit. Surnommé 'The Enforcer', il préféra se donner la mort plutôt que de retourner en prison."
  },
  {
    id: "accardo", family: "outfit",
    name: "Tony Accardo", alias: "Joe Batters", faction: "Chicago Outfit", country: "USA", flag: "🇺🇸",
    era: "1947 – 1992", status: "Jamais une nuit en prison — mort en 1992",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/0d/Tony_Accardo_1960.jpg/330px-Tony_Accardo_1960.jpg",
    stats: { danger: 84, fame: 72, money: 90, crime: 92, recognition: 70 },
    signature: { name: "Profil Bas", desc: "Tant qu'il n'attaque pas, cette carte est invisible pour toutes les cartes 'Justice'." },
    bio: "Successeur discret de Capone, il dirigea l'Outfit près d'un demi-siècle sans jamais passer une seule nuit en prison — un record absolu dans l'histoire du crime organisé américain."
  },
  {
    id: "giancana", family: "outfit",
    name: "Sam Giancana", alias: "Momo", faction: "Chicago Outfit", country: "USA", flag: "🇺🇸",
    era: "1957 – 1966", status: "Assassiné chez lui en 1975",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/72/Sam_Giancana.jpg/330px-Sam_Giancana.jpg",
    stats: { danger: 80, fame: 84, money: 82, crime: 84, recognition: 82 },
    signature: { name: "Connexions d'État", desc: "Influence occulte : annule un effet 'gouvernement' et copie son pouvoir." },
    bio: "Patron flamboyant de l'Outfit, mêlé aux affaires de la CIA contre Castro et aux légendes entourant les Kennedy. Abattu dans sa cuisine la veille de témoigner devant le Sénat."
  },
  {
    id: "torrio", family: "outfit",
    name: "Johnny Torrio", alias: "The Fox", faction: "Chicago Outfit", country: "USA", flag: "🇺🇸",
    era: "1920 – 1925", status: "Retraité — mort de cause naturelle en 1957",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/67/Johnny_Torrio_-_1939.jpg/330px-Johnny_Torrio_-_1939.jpg",
    stats: { danger: 66, fame: 80, money: 86, crime: 88, recognition: 82 },
    signature: { name: "L'Architecte", desc: "Stratège : tu vois la carte que l'adversaire jouera au tour suivant." },
    bio: "Cerveau qui fonda le Chicago Outfit et fit venir son protégé Al Capone. Pionnier du crime organisé 'd'entreprise', il se retira vivant après une tentative d'assassinat."
  },
  {
    id: "spilotro", family: "outfit",
    name: "Anthony Spilotro", alias: "Tony the Ant", faction: "Chicago Outfit (Las Vegas)", country: "USA", flag: "🇺🇸",
    era: "1971 – 1986", status: "Battu à mort et enterré dans un champ en 1986",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/b/bc/AnthonySpilotro.jpg/330px-AnthonySpilotro.jpg",
    stats: { danger: 88, fame: 74, money: 64, crime: 80, recognition: 76 },
    signature: { name: "Hole in the Wall", desc: "Cambriolage : vole 30 💵 à l'adversaire si la manche est gagnée." },
    bio: "Homme de main de l'Outfit à Las Vegas, surveillant les casinos et menant le 'Hole in the Wall Gang'. Sa chute brutale inspira le personnage de Joe Pesci dans 'Casino'."
  },

  /* ============ NORTH SIDE GANG (Chicago) ============ */
  {
    id: "obanion", family: "northside",
    name: "Dean O'Banion", alias: "Deanie", faction: "North Side Gang", country: "USA", flag: "🇺🇸",
    era: "1920 – 1924", status: "Assassiné dans sa boutique de fleurs en 1924",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9a/Dean_O%27Banion_1921.jpg/330px-Dean_O%27Banion_1921.jpg",
    stats: { danger: 76, fame: 78, money: 58, crime: 70, recognition: 78 },
    signature: { name: "Le Fleuriste", desc: "Façade légale : génère 20 💵 par manche jouée." },
    bio: "Fondateur charismatique du North Side Gang et fleuriste de profession. Son assassinat dans sa boutique déclencha la guerre des gangs de Chicago contre l'Outfit de Capone."
  },
  {
    id: "weiss", family: "northside",
    name: "Hymie Weiss", alias: "The Perfume Burner", faction: "North Side Gang", country: "USA", flag: "🇺🇸",
    era: "1924 – 1926", status: "Abattu en 1926",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Hymie_Weiss_%28cropped%29.jpg/330px-Hymie_Weiss_%28cropped%29.jpg",
    stats: { danger: 80, fame: 68, money: 54, crime: 70, recognition: 68 },
    signature: { name: "Le Dernier Voyage", desc: "+20 % de puissance — le seul à avoir vraiment effrayé Capone." },
    bio: "Successeur d'O'Banion, on lui attribue l'invention du 'one-way ride'. Seul homme qu'Al Capone aurait avoué craindre, il faillit l'éliminer avant d'être abattu à 28 ans."
  },
  {
    id: "moran", family: "northside",
    name: "Bugs Moran", alias: "Bugs", faction: "North Side Gang", country: "USA", flag: "🇺🇸",
    era: "1926 – 1929", status: "Mort en prison en 1957",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/George_%27Bugs%27_Moran.jpg/330px-George_%27Bugs%27_Moran.jpg",
    stats: { danger: 74, fame: 80, money: 56, crime: 70, recognition: 80 },
    signature: { name: "Survivant de la Saint-Valentin", desc: "Échappe au pire : annule la première manche perdue." },
    bio: "Dernier chef du North Side Gang et grand rival de Capone. Cible visée du massacre de la Saint-Valentin (1929), il y échappa de justesse pour être arrivé en retard."
  },
  {
    id: "aiello", family: "northside",
    name: "Joseph Aiello", alias: "Joe", faction: "Aiello / North Side", country: "USA", flag: "🇺🇸",
    era: "1925 – 1930", status: "Criblé de balles en 1930",
    photo: "https://upload.wikimedia.org/wikipedia/en/5/55/Joe_Aiello.png",
    stats: { danger: 64, fame: 58, money: 66, crime: 68, recognition: 56 },
    signature: { name: "La Prime", desc: "Sabotage : -20 % à la carte adverse cette manche." },
    bio: "Chef du clan Aiello, il offrit des primes records pour la tête de Capone et s'allia au North Side. Sa traque obstinée du 'Balafré' se solda par sa propre exécution."
  },

  /* ============ CARTEL DE SINALOA ============ */

  /* ============ CJNG ============ */
  {
    id: "mencho", family: "cjng",
    name: "Nemesio Oseguera", alias: "El Mencho", faction: "Cartel Jalisco Nueva Generación", country: "Mexique", flag: "🇲🇽",
    era: "2010 – présent", status: "En fuite — 15 M$ de récompense (DEA)",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/El_Mencho_San_Francisco.jpeg/330px-El_Mencho_San_Francisco.jpeg",
    stats: { danger: 97, fame: 80, money: 94, crime: 96, recognition: 78 },
    signature: { name: "Élite Armée", desc: "Déploie un commando : neutralise toutes les cartes 'Police' en jeu pendant un tour." },
    bio: "Chef du CJNG, l'homme le plus recherché du Mexique. Ancien policier devenu baron, il commande une armée privée capable d'abattre un hélicoptère militaire — ce qu'elle a fait en 2015."
  },

  /* ============ HELLS ANGELS ============ */
  {
    id: "barger", family: "hells",
    name: "Sonny Barger", alias: "Chief", faction: "Hells Angels (Oakland)", country: "USA", flag: "🇺🇸",
    era: "1957 – 2017", status: "Mort libre en 2022",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c4/Sonny_Barger_1975.jpg/330px-Sonny_Barger_1975.jpg",
    stats: { danger: 78, fame: 88, money: 56, crime: 70, recognition: 90 },
    signature: { name: "Chevauchée Sauvage", desc: "Toute la famille attaque en meute : +1 par carte 'Hells Angels' alliée." },
    bio: "Figure fondatrice du chapitre d'Oakland et visage mondial des Hells Angels. Entre clubs, prison, livres et Hollywood, il a transformé un gang de motards en mythe américain."
  },

  /* ============ LE MILIEU (France) ============ */
  {
    id: "spirito", family: "milieu",
    name: "François Spirito", alias: "Lydro", faction: "French Connection", country: "France", flag: "🇫🇷",
    era: "1930 – 1960", status: "Condamné (USA) — mort en 1967",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8d/Fran%C3%A7ois_Spirito.jpg/330px-Fran%C3%A7ois_Spirito.jpg",
    stats: { danger: 74, fame: 70, money: 82, crime: 86, recognition: 66 },
    signature: { name: "La Filière Marseillaise", desc: "Route de l'héroïne : transfère des ressources entre vos familles sans interception." },
    bio: "Parrain marseillais co-fondateur de la French Connection, la filière qui raffina et exporta l'héroïne vers l'Amérique pendant 40 ans. Pionnier du Milieu corso-marseillais."
  },
  {
    id: "mesrine", family: "milieu",
    name: "Jacques Mesrine", alias: "L'Homme aux mille visages", faction: "Ennemi public n°1", country: "France", flag: "🇫🇷",
    era: "1962 – 1979", status: "Abattu par la police en 1979",
    photo: "https://upload.wikimedia.org/wikipedia/en/thumb/b/be/Jacques_Mesrine_booking_photo.jpg/330px-Jacques_Mesrine_booking_photo.jpg",
    stats: { danger: 86, fame: 92, money: 50, crime: 72, recognition: 92 },
    signature: { name: "Mille Visages", desc: "Change d'identité : cette carte se déplace n'importe où et ne peut être ciblée ce tour." },
    bio: "Braqueur, évadé multirécidiviste et provocateur médiatique, 'Ennemi public n°1' français. Ses évasions spectaculaires et ses interviews narguant l'État ont forgé sa légende noire."
  },

  /* ============ PUBLIC ENEMIES ============ */
  {
    id: "dillinger", family: "depression",
    name: "John Dillinger", alias: "Jackrabbit", faction: "Dillinger Gang", country: "USA", flag: "🇺🇸",
    era: "1933 – 1934", status: "Abattu par le FBI en 1934",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/John_Dillinger_mug_shot.jpg/960px-John_Dillinger_mug_shot.jpg",
    stats: { danger: 78, fame: 85, money: 55, crime: 68, recognition: 83 },
    signature: { name: "Braquage Éclair", desc: "Vole 2 ressources à un adversaire puis se déplace immédiatement." },
    bio: "Braqueur de banques de la Grande Dépression, 'Ennemi public n°1' du FBI. Ses cavales rocambolesques en firent un héros populaire malgré ses crimes."
  },
  {
    id: "bonnieclyde", family: "depression",
    name: "Bonnie & Clyde", alias: "Barrow Gang", faction: "Barrow Gang", country: "USA", flag: "🇺🇸",
    era: "1932 – 1934", status: "Abattus dans une embuscade en 1934",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/Bonnie_Parker_and_Clyde_Barrow.jpg/960px-Bonnie_Parker_and_Clyde_Barrow.jpg",
    stats: { danger: 70, fame: 88, money: 40, crime: 62, recognition: 90 },
    signature: { name: "Cavale", desc: "Ce duo ne peut être ciblé deux tours de suite par la même carte." },
    bio: "Couple de hors-la-loi américains, symboles romantiques et tragiques de la Grande Dépression. Leur fin sanglante a inspiré films, chansons et mythes."
  },
  {
    id: "nelson", family: "depression",
    name: "Baby Face Nelson", alias: "Baby Face", faction: "Dillinger Gang", country: "USA", flag: "🇺🇸",
    era: "1933 – 1934", status: "Tué dans une fusillade en 1934",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Baby_Face_Nelson_1931_mug_shot.jpg/330px-Baby_Face_Nelson_1931_mug_shot.jpg",
    stats: { danger: 92, fame: 76, money: 38, crime: 64, recognition: 74 },
    signature: { name: "Sang Froid", desc: "Inflige +2 dégâts mais subit 1 dégât en retour : une furie incontrôlable." },
    bio: "Braqueur au tempérament explosif, le plus violent du gang Dillinger. Il tua plusieurs agents du FBI avant de tomber lors d'une fusillade légendaire."
  },
  {
    id: "floyd", family: "depression",
    name: "Pretty Boy Floyd", alias: "Pretty Boy", faction: "Outlaws du Midwest", country: "USA", flag: "🇺🇸",
    era: "1929 – 1934", status: "Abattu par le FBI en 1934",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/Pretty_Boy_Floyd_FBI.jpg/330px-Pretty_Boy_Floyd_FBI.jpg",
    stats: { danger: 76, fame: 80, money: 44, crime: 60, recognition: 78 },
    signature: { name: "Robin des Bois", desc: "Détruit les registres de dettes : annule une carte 'Banque' adverse." },
    bio: "Braqueur populaire du Midwest, réputé pour détruire les hypothèques lors de ses braquages, ce qui lui valut le soutien de fermiers ruinés et un statut de légende folk."
  },

  {
    id: "kelly", family: "depression",
    name: "Machine Gun Kelly", alias: "Pop Gun", faction: "Outlaws du Midwest", country: "USA", flag: "🇺🇸",
    era: "1930 – 1933", status: "Condamné à perpétuité — mort en 1954",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/George_%E2%80%9CMachine_Gun%E2%80%9D_Kelly.jpg/330px-George_%E2%80%9CMachine_Gun%E2%80%9D_Kelly.jpg",
    stats: { danger: 72, fame: 78, money: 58, crime: 66, recognition: 76 },
    signature: { name: "Rafale", desc: "Tire en rafale : touche jusqu'à 3 cibles adverses pour des dégâts réduits." },
    bio: "Braqueur et kidnappeur de l'ère de la Prohibition, célèbre pour sa mitraillette Thompson. C'est lui qui aurait inventé le surnom 'G-Men' pour désigner les agents du FBI lors de son arrestation."
  },
  {
    id: "sutton", family: "depression",
    name: "Willie Sutton", alias: "The Actor", faction: "Braqueur solitaire", country: "USA", flag: "🇺🇸",
    era: "1925 – 1952", status: "Libéré en 1969 — mort en 1980",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Willie_Sutton.jpg/330px-Willie_Sutton.jpg",
    stats: { danger: 52, fame: 78, money: 60, crime: 58, recognition: 80 },
    signature: { name: "Cent Déguisements", desc: "Entre dans n'importe quelle zone sous une fausse identité, sans déclencher d'alerte." },
    bio: "Braqueur gentleman aux 100 braquages, déguisé en policier, facteur ou livreur — d'où 'The Actor'. À la question « pourquoi braquer les banques ? », la légende lui prête : « parce que c'est là qu'est l'argent »."
  },
  {
    id: "mabarker", family: "depression",
    name: "Ma Barker", alias: "Kate", faction: "Gang Barker-Karpis", country: "USA", flag: "🇺🇸",
    era: "1931 – 1935", status: "Tuée dans une fusillade avec le FBI en 1935",
    photo: "https://upload.wikimedia.org/wikipedia/en/1/10/Ma_Barker.jpg",
    stats: { danger: 66, fame: 80, money: 52, crime: 64, recognition: 82 },
    signature: { name: "Mère de Gang", desc: "Protège ses 'fils' : les cartes alliées de faible coût ne peuvent pas être ciblées." },
    bio: "Matriarche du gang Barker-Karpis, présente dans toutes ses cavales. Cerveau criminel pour le FBI de Hoover, simple mère suiveuse pour les historiens — sa légende reste disputée."
  },
  {
    id: "karpis", family: "depression",
    name: "Alvin Karpis", alias: "Creepy", faction: "Gang Barker-Karpis", country: "USA / Canada", flag: "🇺🇸",
    era: "1931 – 1936", status: "Capturé par Hoover en personne — libéré en 1969",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Alvin_Karpis.jpg/330px-Alvin_Karpis.jpg",
    stats: { danger: 78, fame: 80, money: 52, crime: 72, recognition: 80 },
    signature: { name: "Le Dernier Ennemi Public", desc: "Insaisissable : esquive la première manche perdue du combat." },
    bio: "Cerveau du gang Barker-Karpis et dernier 'Ennemi public n°1' de l'ère, le seul arrêté personnellement par J. Edgar Hoover. Il purgea le plus long séjour de l'histoire d'Alcatraz."
  },
  {
    id: "fredbarker", family: "depression",
    name: "Fred Barker", alias: "Freddie", faction: "Gang Barker-Karpis", country: "USA", flag: "🇺🇸",
    era: "1931 – 1935", status: "Tué dans une fusillade avec le FBI en 1935",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/2a/Fred-barker1.jpg/330px-Fred-barker1.jpg",
    stats: { danger: 80, fame: 68, money: 50, crime: 66, recognition: 64 },
    signature: { name: "Fusillade Finale", desc: "+25 % de puissance lors de la dernière manche du combat." },
    bio: "Fils préféré de Ma Barker et bras armé du gang. Il périt à ses côtés dans l'une des plus longues fusillades de l'histoire du FBI, en Floride."
  },
  {
    id: "buckbarrow", family: "depression",
    name: "Buck Barrow", alias: "Buck", faction: "Barrow Gang", country: "USA", flag: "🇺🇸",
    era: "1933 – 1933", status: "Mort de ses blessures en 1933",
    photo: "https://upload.wikimedia.org/wikipedia/commons/7/7e/Buck_and_Blanche_FOIA_FBI.jpg",
    stats: { danger: 70, fame: 76, money: 42, crime: 62, recognition: 74 },
    signature: { name: "Le Grand Frère", desc: "+10 % tant qu'une carte 'Bonnie & Clyde' est dans ton deck." },
    bio: "Frère aîné de Clyde Barrow, il rejoignit le gang avec sa femme Blanche. Sa cavale fut brève : grièvement blessé lors d'une fusillade, il mourut quelques jours plus tard."
  },

  /* ============ CARTEL DE JUÁREZ ============ */
  {
    id: "amado", family: "juarez",
    name: "Amado Carrillo Fuentes", alias: "El Señor de los Cielos", faction: "Cartel de Juárez", country: "Mexique", flag: "🇲🇽",
    era: "1993 – 1997", status: "Mort en chirurgie esthétique en 1997",
    photo: "https://upload.wikimedia.org/wikipedia/en/e/e8/Amado_Carrillo_Fuentes.jpg",
    stats: { danger: 84, fame: 82, money: 96, crime: 92, recognition: 80 },
    signature: { name: "Le Seigneur des Cieux", desc: "Flotte aérienne : transporte 3 ressources d'un coup, impossible à intercepter." },
    bio: "'Le Seigneur des Cieux', surnom dû à sa flotte de Boeing 727 transportant la cocaïne. Il bâtit l'un des cartels les plus riches du monde avant de mourir lors d'une opération pour changer de visage."
  },

  /* ============ LOS ZETAS ============ */
  {
    id: "lazcano", family: "zetas",
    name: "Heriberto Lazcano", alias: "El Lazca / Z-3", faction: "Los Zetas", country: "Mexique", flag: "🇲🇽",
    era: "2002 – 2012", status: "Tué par la Marine en 2012",
    photo: "https://upload.wikimedia.org/wikipedia/en/0/09/Heriberto_Lazcano_Lazcano.jpg",
    stats: { danger: 97, fame: 78, money: 82, crime: 90, recognition: 74 },
    signature: { name: "Entraînement Militaire", desc: "Commando : vos attaques ignorent la défense adverse pendant 1 tour." },
    bio: "Ancien soldat des forces spéciales mexicaines, fondateur et chef des Zetas. Il transforma un groupe de gardes du corps en cartel autonome d'une violence inédite."
  },
  {
    id: "trevino", family: "zetas",
    name: "Miguel Treviño", alias: "Z-40", faction: "Los Zetas", country: "Mexique", flag: "🇲🇽",
    era: "2012 – 2013", status: "Arrêté en 2013",
    photo: "https://upload.wikimedia.org/wikipedia/en/thumb/6/64/Trevino-Morales-Miguel.jpg/330px-Trevino-Morales-Miguel.jpg",
    stats: { danger: 98, fame: 74, money: 80, crime: 88, recognition: 72 },
    signature: { name: "Terreur", desc: "Intimidation : une carte adverse au hasard ne peut pas agir au prochain tour." },
    bio: "Successeur de Lazcano à la tête des Zetas, réputé pour une cruauté extrême destinée à terroriser rivaux et populations. Son arrestation porta un coup majeur à l'organisation."
  },

  /* ============ BRATVA (mafia russe) ============ */
  {
    id: "mogilevich", family: "bratva",
    name: "Semion Mogilevich", alias: "The Brainy Don", faction: "Solntsevskaya Bratva", country: "Russie", flag: "🇷🇺",
    era: "1980 – présent", status: "Recherché (FBI) — libre en Russie",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/25/Semion_Mogilevich_FBI_2022-04-06.jpg/330px-Semion_Mogilevich_FBI_2022-04-06.jpg",
    stats: { danger: 72, fame: 70, money: 98, crime: 90, recognition: 66 },
    signature: { name: "Ingénierie Financière", desc: "Fraude mondiale : copiez la capacité 'argent' de n'importe quelle autre carte." },
    bio: "Surnommé 'le Don cérébral', diplômé en économie, considéré comme l'un des criminels les plus intelligents au monde. Fraude boursière, armes, énergie : un empire financier figurant longtemps au top 10 du FBI."
  },
  {
    id: "usoyan", family: "bratva",
    name: "Aslan Usoyan", alias: "Ded Khasan", faction: "Vory v zakone", country: "Russie", flag: "🇷🇺",
    era: "1980 – 2013", status: "Assassiné à Moscou en 2013",
    photo: "https://upload.wikimedia.org/wikipedia/en/0/04/Aslan_Usoyan.jpg",
    stats: { danger: 80, fame: 66, money: 84, crime: 86, recognition: 60 },
    signature: { name: "Vor v Zakone", desc: "Voleur dans la loi : recrutez une carte 'neutre' dans votre famille." },
    bio: "L'un des plus influents 'vory v zakone' (voleurs dans la loi), parrains de la tradition criminelle russe. Sa mort déclencha une guerre de succession pour le contrôle des réseaux du Caucase."
  },
  {
    id: "tokhta", family: "bratva",
    name: "Alimzhan Tokhtakhounov", alias: "Taïwanchik", faction: "Vory v zakone", country: "Russie", flag: "🇷🇺",
    era: "1980 – présent", status: "Recherché (Interpol) — libre en Russie",
    photo: "https://upload.wikimedia.org/wikipedia/commons/7/72/Alimzhan_Tokhtakhunov.jpg",
    stats: { danger: 60, fame: 74, money: 88, crime: 82, recognition: 68 },
    signature: { name: "Match Truqué", desc: "Corrompt un arbitrage : rejoue n'importe quel lancer ou tirage." },
    bio: "Vor légendaire accusé d'avoir truqué le patinage des JO 2002 et lié à des cercles de poker clandestins fréquentés par des stars. L'élégance du crime à la russe, jamais extradé."
  },

  /* ============ IRISH MOB ============ */
  {
    id: "bulger", family: "irish",
    name: "Whitey Bulger", alias: "Whitey", faction: "Winter Hill Gang", country: "USA", flag: "🇺🇸",
    era: "1972 – 1995", status: "Condamné à perpétuité — tué en prison en 2018",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Whitey_Bulger_US_Marshals_Service_Mug1.jpg/330px-Whitey_Bulger_US_Marshals_Service_Mug1.jpg",
    stats: { danger: 90, fame: 88, money: 72, crime: 84, recognition: 86 },
    signature: { name: "Informateur du FBI", desc: "Taupe : annulez une carte 'Police' et éliminez un rival qu'elle visait." },
    bio: "Parrain irlandais de Boston et informateur secret du FBI, qui élimina ses rivaux grâce à sa protection fédérale. Après 16 ans de cavale, il fut l'un des hommes les plus recherchés des USA."
  },
  {
    id: "flemmi", family: "irish",
    name: "Stephen Flemmi", alias: "The Rifleman", faction: "Winter Hill Gang", country: "USA", flag: "🇺🇸",
    era: "1965 – 1995", status: "Condamné à perpétuité",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/Stephen_Flemmi.jpg/330px-Stephen_Flemmi.jpg",
    stats: { danger: 84, fame: 64, money: 60, crime: 78, recognition: 58 },
    signature: { name: "Le Tireur", desc: "Élimine à distance une carte ennemie de faible défense sans riposte." },
    bio: "Bras droit de Whitey Bulger et lui aussi informateur du FBI. Tueur de sang-froid surnommé 'The Rifleman', il témoigna finalement contre ses anciens complices."
  },
  {
    id: "winter", family: "irish",
    name: "Howie Winter", alias: "Howie", faction: "Winter Hill Gang", country: "USA", flag: "🇺🇸",
    era: "1965 – 1979", status: "Condamné — mort libre en 2020",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/40/100607Winters.jpg/330px-100607Winters.jpg",
    stats: { danger: 70, fame: 58, money: 56, crime: 70, recognition: 54 },
    signature: { name: "Le Fondateur", desc: "Chef de gang : toutes vos cartes 'Irish Mob' coûtent 1 de moins." },
    bio: "Fondateur et premier chef du Winter Hill Gang de Somerville, qu'il dirigea avant l'ascension de Bulger. Figure historique de la pègre irlandaise de Boston."
  },

  /* ============ CAMORRA ============ */
  {
    id: "cutolo", family: "camorra",
    name: "Raffaele Cutolo", alias: "'O Professore", faction: "Nuova Camorra Organizzata", country: "Italie", flag: "🇮🇹",
    era: "1970 – 1993", status: "Mort en prison en 2021 (43 ans de détention)",
    photo: "https://upload.wikimedia.org/wikipedia/commons/3/3b/Raffaele_Cutolo.jpg",
    stats: { danger: 88, fame: 82, money: 76, crime: 86, recognition: 78 },
    signature: { name: "Recrutement en Prison", desc: "Transforme les défaites en force : gagnez une recrue à chaque allié éliminé." },
    bio: "'Le Professeur', fondateur de la Nuova Camorra Organizzata. Il bâtit son organisation depuis sa cellule, recrutant des milliers d'affiliés parmi les détenus napolitains."
  },
  {
    id: "dilauro", family: "camorra",
    name: "Paolo Di Lauro", alias: "Ciruzzo 'o Milionario", faction: "Clan Di Lauro", country: "Italie", flag: "🇮🇹",
    era: "1990 – 2005", status: "Condamné à perpétuité",
    photo: "https://upload.wikimedia.org/wikipedia/en/thumb/d/d9/PauloDiLauro.jpg/330px-PauloDiLauro.jpg",
    stats: { danger: 86, fame: 72, money: 88, crime: 90, recognition: 70 },
    signature: { name: "Le Système", desc: "Réseau de dealers : génère des revenus depuis plusieurs zones simultanément." },
    bio: "Parrain du clan Di Lauro à Secondigliano. Sa gestion industrielle du trafic de drogue déclencha la sanglante 'faida di Scampia', décrite dans le livre et film 'Gomorra'."
  },
  {
    id: "maresca", family: "camorra",
    name: "Pupetta Maresca", alias: "'A Lampetella", faction: "Camorra", country: "Italie", flag: "🇮🇹",
    era: "1955 – 1980", status: "Condamnée puis libérée — morte en 2021",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fb/Pupeta_Mareca_young.jpg/330px-Pupeta_Mareca_young.jpg",
    stats: { danger: 78, fame: 80, money: 50, crime: 64, recognition: 80 },
    signature: { name: "La Vengeance de la Veuve", desc: "+30 % de puissance si une carte alliée a été éliminée." },
    bio: "Ex-reine de beauté devenue icône de la Camorra : enceinte, elle vengea elle-même l'assassinat de son mari, arme au poing. Une figure de défi qui marqua durablement Naples."
  },

  /* ============ 'NDRANGHETA ============ */

  /* ============ 'NDRANGHETA ============ */
  {
    id: "condello", family: "ndrangheta",
    name: "Pasquale Condello", alias: "Il Supremo", faction: "'Ndrina Condello", country: "Italie", flag: "🇮🇹",
    era: "1980 – 2008", status: "Arrêté en 2008 après 20 ans de cavale",
    photo: "https://upload.wikimedia.org/wikipedia/en/6/6c/Condelloyoung.jpg",
    stats: { danger: 90, fame: 70, money: 88, crime: 92, recognition: 64 },
    signature: { name: "Le Suprême", desc: "Insaisissable : ne peut être ciblé tant qu'une carte 'Famille' alliée est en jeu." },
    bio: "'Le Suprême', l'un des chefs les plus puissants de la 'Ndrangheta calabraise. Vainqueur de la deuxième guerre de 'Ndrangheta, il dirigea ses clans pendant deux décennies de cavale."
  },

  /* ============ TRIADES ============ */
  {
    id: "brokentooth", family: "triads",
    name: "Wan Kuok-koi", alias: "Broken Tooth", faction: "14K Triad", country: "Macao", flag: "🇨🇳",
    era: "1990 – 1998", status: "Emprisonné, libéré en 2012 — sanctionné par les USA",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Wan_Kuok-koi.jpg/330px-Wan_Kuok-koi.jpg",
    stats: { danger: 86, fame: 80, money: 84, crime: 82, recognition: 76 },
    signature: { name: "Guerre des Casinos", desc: "Prend le contrôle d'une 'zone de jeu' : double ses revenus tant qu'il l'occupe." },
    bio: "Chef de la triade 14K à Macao, surnommé 'Dent Cassée'. Sa guerre pour le contrôle des casinos défraya la chronique ; il finança même un film sur sa propre vie avant son arrestation."
  },
  {
    id: "sisterping", family: "triads",
    name: "Cheng Chui Ping", alias: "Sister Ping", faction: "Fuk Ching", country: "Chine / USA", flag: "🇨🇳",
    era: "1984 – 2000", status: "Condamnée — morte en prison en 2014",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/96/Sister_Ping.jpg/330px-Sister_Ping.jpg",
    stats: { danger: 58, fame: 74, money: 90, crime: 84, recognition: 68 },
    signature: { name: "Filière Clandestine", desc: "Passeurs : fait entrer discrètement 2 recrues sans alerter la police." },
    bio: "'Snakehead' légendaire de Chinatown, elle organisa l'immigration clandestine de milliers de Chinois vers les USA, amassant une fortune via un réseau bancaire souterrain."
  },
  {
    id: "duyuesheng", family: "triads",
    name: "Du Yuesheng", alias: "Big-Eared Du", faction: "Bande Verte (Shanghai)", country: "Chine", flag: "🇨🇳",
    era: "1925 – 1949", status: "Mort en exil à Hong Kong en 1951",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Du_Yuesheng2.jpg/330px-Du_Yuesheng2.jpg",
    stats: { danger: 84, fame: 82, money: 95, crime: 94, recognition: 76 },
    signature: { name: "Maître de Shanghai", desc: "Contrôle total d'une ville : tous les revenus de la zone vous reviennent." },
    bio: "Parrain de la Bande Verte et maître absolu de l'opium du Shanghai des années 30. Banquier, philanthrope et allié de Tchang Kaï-chek : le crime organisé élevé au rang d'institution d'État."
  },
  {
    id: "khunsa", family: "triads",
    name: "Khun Sa", alias: "The Opium King", faction: "Triangle d'Or", country: "Birmanie", flag: "🇲🇲",
    era: "1970 – 1996", status: "Reddition — mort libre en 2007",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Khun_Sa_%289to12%29.jpg/330px-Khun_Sa_%289to12%29.jpg",
    stats: { danger: 88, fame: 82, money: 86, crime: 84, recognition: 80 },
    signature: { name: "L'Armée de l'Opium", desc: "Commande une armée privée : annule toutes les cartes 'Police' pour 1 tour." },
    bio: "Seigneur de la guerre du Triangle d'Or, il contrôlait la majorité de l'héroïne mondiale avec une armée privée de 20 000 hommes. Un véritable État de l'opium dans la jungle birmane."
  },

  /* ============ SOUTH CENTRAL (Crips & crack) ============ */
  {
    id: "tookie", family: "crips",
    name: "Stanley Williams", alias: "Tookie", faction: "Crips (West Side)", country: "USA", flag: "🇺🇸",
    era: "1971 – 1979", status: "Exécuté en 2005",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Tookie.jpg/330px-Tookie.jpg",
    stats: { danger: 84, fame: 82, money: 40, crime: 70, recognition: 84 },
    signature: { name: "Fondateur des Crips", desc: "Crée un gang : invoque 2 recrues 'Crips' de faible coût sur le plateau." },
    bio: "Co-fondateur des Crips de Los Angeles. Condamné pour meurtres, il devint en prison un auteur engagé contre la violence des gangs et fut nommé au prix Nobel de la paix avant son exécution controversée."
  },
  {
    id: "monster", family: "crips",
    name: "Sanyika Shakur", alias: "Monster Kody", faction: "Eight Tray Gangster Crips", country: "USA", flag: "🇺🇸",
    era: "1979 – 1993", status: "Plusieurs incarcérations — mort en 2021",
    photo: "https://upload.wikimedia.org/wikipedia/commons/e/ec/Kody_Dejohn_Scott.jpg",
    stats: { danger: 80, fame: 76, money: 35, crime: 66, recognition: 78 },
    signature: { name: "Monster", desc: "Réputation de terreur : +2 attaque mais ne peut pas se replier." },
    bio: "Membre des Eight Tray Gangster Crips devenu écrivain. Son autobiographie 'Monster' est un témoignage cru et incontournable sur la guerre des gangs à South Central."
  },
  {
    id: "freeway", family: "crips",
    name: "Freeway Rick Ross", alias: "Freeway", faction: "Empire du Crack", country: "USA", flag: "🇺🇸",
    era: "1982 – 1989", status: "Condamné, libéré en 2009",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/33/Freeway_Ricky_2025.jpg/500px-Freeway_Ricky_2025.jpg",
    stats: { danger: 64, fame: 84, money: 92, crime: 82, recognition: 82 },
    signature: { name: "L'Inondation", desc: "Marché de masse : distribue des ressources à toutes vos cartes 'gang' alliées." },
    bio: "Roi du crack de Los Angeles, il écoulait des centaines de kilos par jour, alimentant les gangs de South Central. Son réseau fut au cœur du scandale Contra-cocaïne de la CIA."
  },

  /* ============ BLACK MAFIA FAMILY ============ */
  {
    id: "bigmeech", family: "bmf",
    name: "Demetrius Flenory", alias: "Big Meech", faction: "Black Mafia Family", country: "USA", flag: "🇺🇸",
    era: "2000 – 2005", status: "Condamné en 2008 — libéré en 2025",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/MeechAndJBO.jpg/500px-MeechAndJBO.jpg",
    stats: { danger: 70, fame: 90, money: 88, crime: 80, recognition: 88 },
    signature: { name: "BMF Entertainment", desc: "Façade légale : convertit la notoriété en argent propre, immunisé au blanchiment." },
    bio: "Fondateur de la Black Mafia Family, qui distribua des tonnes de cocaïne à travers les USA en se camouflant derrière un label de rap, brouillant la frontière entre crime et culture pop."
  },

  /* ============ THE FIRM ============ */
  {
    id: "kray", family: "firm",
    name: "Frères Kray", alias: "Ronnie & Reggie", faction: "The Firm", country: "Royaume-Uni", flag: "🇬🇧",
    era: "1960 – 1968", status: "Condamnés à perpétuité",
    photo: "https://upload.wikimedia.org/wikipedia/en/0/07/Krays.jpg",
    stats: { danger: 74, fame: 82, money: 60, crime: 72, recognition: 80 },
    signature: { name: "Jumeaux", desc: "Si une carte Kray est sur le plateau, l'autre coûte 0 à jouer." },
    bio: "Jumeaux régnant sur l'East End londonien des années 60, mêlant clubs huppés, célébrités et violence brutale. Devenus icônes de la pop culture britannique."
  },

  /* ============ YAKUZA ============ */
  {
    id: "yamaguchi", family: "yakuza",
    name: "Kazuo Taoka", alias: "The Bear", faction: "Yamaguchi-gumi", country: "Japon", flag: "🇯🇵",
    era: "1946 – 1981", status: "Mort de cause naturelle en 1981",
    photo: "https://upload.wikimedia.org/wikipedia/commons/6/61/Taoka.JPG",
    stats: { danger: 82, fame: 70, money: 85, crime: 88, recognition: 68 },
    signature: { name: "Code d'Honneur", desc: "Les alliés de votre famille ne peuvent pas trahir tant que cette carte est en jeu." },
    bio: "Troisième parrain du Yamaguchi-gumi, plus grand syndicat yakuza du Japon. A transformé un gang local en organisation nationale tentaculaire."
  },
  {
    id: "kodama", family: "yakuza",
    name: "Yoshio Kodama", alias: "Le Parrain de l'ombre", faction: "Kuromaku", country: "Japon", flag: "🇯🇵",
    era: "1946 – 1976", status: "Inculpé (scandale Lockheed) — mort en 1984",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/16/19460326_kodama_yoshio_%28cropped%29.png/330px-19460326_kodama_yoshio_%28cropped%29.png",
    stats: { danger: 72, fame: 76, money: 92, crime: 86, recognition: 70 },
    signature: { name: "Kuromaku", desc: "Manipule en coulisses : joue une carte 'influence' sans la révéler à l'adversaire." },
    bio: "'Kuromaku' (éminence grise) reliant yakuza, ultranationalistes et politiciens japonais. Fixeur de l'ombre pendant 30 ans, abattu en plein vol par le scandale Lockheed."
  },

  /* ============ HARLEM CONNECTION ============ */
  {
    id: "barksdale", family: "harlem",
    name: "Frank Lucas", alias: "Superfly", faction: "Harlem Heroin Empire", country: "USA", flag: "🇺🇸",
    era: "1968 – 1975", status: "Condamné — libéré, mort en 2019",
    photo: "https://upload.wikimedia.org/wikipedia/commons/6/69/FrankLucas.jpg",
    stats: { danger: 76, fame: 80, money: 88, crime: 85, recognition: 84 },
    signature: { name: "Blue Magic", desc: "Inonde le marché : double vos revenus pendant 1 tour mais attire la police." },
    bio: "Trafiquant de Harlem qui importait l'héroïne directement d'Asie du Sud-Est, contournant la mafia. Son histoire a inspiré le film 'American Gangster'."
  },
  {
    id: "bumpy", family: "harlem",
    name: "Bumpy Johnson", alias: "The Godfather of Harlem", faction: "Harlem", country: "USA", flag: "🇺🇸",
    era: "1932 – 1968", status: "Mort d'une crise cardiaque en 1968",
    photo: "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/BumpyJohnsonSmaller.jpg/330px-BumpyJohnsonSmaller.jpg",
    stats: { danger: 80, fame: 84, money: 70, crime: 78, recognition: 86 },
    signature: { name: "Le Parrain de Harlem", desc: "Médiateur : empêche toute attaque entre deux familles pendant un tour." },
    bio: "Parrain emblématique de Harlem pendant quatre décennies, à la fois protecteur du quartier et intermédiaire redouté de la Cosa Nostra. Inspiration de la série 'Godfather of Harlem'."
  },
  {
    id: "barnes", family: "harlem",
    name: "Nicky Barnes", alias: "Mr. Untouchable", faction: "The Council", country: "USA", flag: "🇺🇸",
    era: "1972 – 1978", status: "Repenti — mort sous identité protégée en 2012",
    photo: "https://upload.wikimedia.org/wikipedia/en/5/50/Nicky_Barnes.png",
    stats: { danger: 78, fame: 86, money: 86, crime: 84, recognition: 84 },
    signature: { name: "Intouchable", desc: "Provoque la justice : gagne +2 mais devient la cible prioritaire du plateau." },
    bio: "Chef du 'Council' de Harlem, si arrogant qu'il posa en une du New York Times Magazine titré 'Mr. Untouchable' — ce qui poussa la Maison-Blanche à ordonner sa chute. Devenu repenti."
  },
  {
    id: "stclair", family: "harlem",
    name: "Stephanie St-Clair", alias: "Queenie", faction: "Harlem Numbers", country: "USA / France", flag: "🇺🇸",
    era: "1923 – 1940", status: "Morte libre en 1969",
    photo: "https://upload.wikimedia.org/wikipedia/en/c/ce/Stephanie_St._Clair.jpg",
    stats: { danger: 62, fame: 78, money: 80, crime: 72, recognition: 80 },
    signature: { name: "La Reine des Numbers", desc: "Loterie clandestine : génère 1 revenu pour chaque carte alliée de Harlem." },
    bio: "Reine de la loterie clandestine de Harlem, d'origine martiniquaise. Elle tint tête à Dutch Schultz et à la mafia, et nargua ses ennemis par des encarts dans la presse."
  }
];

/* ---------- Moteur de rareté ---------- */
const RARITY_TIERS = [
  { key: "common",    label: "Commune",    min: 0,   color: "#9aa4b2", glow: "rgba(154,164,178,.5)" },
  { key: "rare",      label: "Rare",       min: 360, color: "#3da9fc", glow: "rgba(61,169,252,.6)"  },
  { key: "epic",      label: "Épique",     min: 410, color: "#a855f7", glow: "rgba(168,85,247,.65)" },
  { key: "legendary", label: "Légendaire", min: 450, color: "#f5b50a", glow: "rgba(245,181,10,.7)"  },
  { key: "mythic",    label: "Mythique",   min: 478, color: "#ff3d6e", glow: "rgba(255,61,110,.75)" }
];

const WEIGHTS = { danger: 1.05, fame: 0.95, money: 1.0, crime: 1.1, recognition: 0.9 };

function cardScore(card) {
  const s = card.stats;
  return Math.round(
    s.danger * WEIGHTS.danger + s.fame * WEIGHTS.fame + s.money * WEIGHTS.money +
    s.crime * WEIGHTS.crime + s.recognition * WEIGHTS.recognition
  );
}
function cardRarity(card) {
  const score = cardScore(card);
  let tier = RARITY_TIERS[0];
  for (const t of RARITY_TIERS) if (score >= t.min) tier = t;
  return { ...tier, score };
}

/* =====================================================================
   SYSTÈME DE COMBAT — TYPES & COMPÉTENCES (façon Pokémon)
   ---------------------------------------------------------------------
   6 TYPES en cycle (chacun bat le suivant, ×1.3 / perd contre le
   précédent, ×0.75) :
   👑 Boss  → commande →  💪 Muscle  → écrase →  🧠 Cerveau
   → démasque → 🕶️ Fantôme → échappe à → 🔫 Hors-la-loi
   → braque → 🤝 Trafiquant → corrompt → 👑 Boss

   Chaque carte a aussi UNE COMPÉTENCE active (déclenchée quand elle est
   jouée), dérivée de sa capacité signature.
   ===================================================================== */
const COMBAT_TYPES = {
  boss:    { label:"Boss",        ico:"👑", color:"#f5b50a", beats:"muscle",  blurb:"commande le Muscle" },
  muscle:  { label:"Muscle",      ico:"💪", color:"#ff3d6e", beats:"brain",   blurb:"écrase le Cerveau" },
  brain:   { label:"Cerveau",     ico:"🧠", color:"#3da9fc", beats:"ghost",   blurb:"démasque le Fantôme" },
  ghost:   { label:"Fantôme",     ico:"🕶️", color:"#a855f7", beats:"outlaw",  blurb:"échappe au Hors-la-loi" },
  outlaw:  { label:"Hors-la-loi", ico:"🔫", color:"#e67e22", beats:"traffic", blurb:"braque le Trafiquant" },
  traffic: { label:"Trafiquant",  ico:"🤝", color:"#3ddc84", beats:"boss",    blurb:"corrompt le Boss" },
};
const ABILITIES = {
  power:    { ico:"🔥", label:"Force brute",   desc:"+20 % de puissance cette manche" },
  sabotage: { ico:"🗡️", label:"Sabotage",      desc:"-20 % à la carte adverse cette manche" },
  counter:  { ico:"🛡️", label:"Imprévisible",  desc:"ignore les forces/faiblesses de type" },
  heist:    { ico:"💰", label:"Butin",         desc:"+30 💵 si la manche est gagnée" },
  shield:   { ico:"🚪", label:"Esquive",       desc:"si la manche est perdue, le point adverse est annulé" },
  double:   { ico:"✌️", label:"Coup double",   desc:"une victoire vaut 2 points" },
  reroll:   { ico:"🎲", label:"Dés pipés",     desc:"rejoue son aléa et garde le meilleur" },
  aura:     { ico:"📣", label:"Meneur",        desc:"+8 % à tes cartes suivantes (cumulable)" },
  drain:    { ico:"☠️", label:"Terreur",       desc:"-8 % aux cartes adverses suivantes (cumulable)" },
};
/* type + compétence de chaque carte (cohérents avec la bio/signature) */
const COMBAT_META = {
  /* Cosa Nostra */
  luciano:["boss","aura"], gotti:["boss","shield"], gambino:["ghost","shield"],
  costello:["brain","sabotage"], genovese:["boss","power"], lansky:["brain","heist"],
  siegel:["muscle","heist"], anastasia:["muscle","power"], rothstein:["brain","reroll"],
  schultz:["traffic","heist"], gigante:["ghost","counter"], bonanno:["boss","aura"],
  gravano:["muscle","sabotage"], valachi:["brain","drain"],
  /* Medellín */
  escobar:["boss","power"], felix:["muscle","double"], lehder:["traffic","heist"],
  gacha:["muscle","power"], ochoa:["traffic","aura"],
  /* Sinaloa / Guadalajara / Cali */
  guzman:["ghost","shield"], mayo:["ghost","counter"],
  gallardo:["brain","aura"], caro:["traffic","heist"],
  gilberto:["brain","counter"], miguelro:["brain","sabotage"],
  /* Sicile */
  riina:["muscle","drain"], provenzano:["ghost","shield"], leggio:["boss","aura"],
  buscetta:["brain","drain"], brusca:["muscle","double"],
  /* Juárez / Zetas / CJNG */
  amado:["traffic","heist"], lazcano:["muscle","power"], trevino:["muscle","sabotage"],
  mencho:["muscle","power"],
  /* Bratva */
  mogilevich:["brain","heist"], usoyan:["boss","aura"], tokhta:["brain","reroll"],
  /* Irish */
  bulger:["ghost","sabotage"], flemmi:["muscle","power"], winter:["boss","aura"],
  /* Camorra / 'Ndrangheta */
  cutolo:["boss","aura"], dilauro:["traffic","heist"], condello:["ghost","shield"],
  /* Triades */
  brokentooth:["muscle","heist"], sisterping:["traffic","heist"], duyuesheng:["boss","drain"],
  /* Crips / BMF / Hells / Milieu */
  tookie:["muscle","aura"], monster:["muscle","power"], freeway:["traffic","aura"],
  bigmeech:["traffic","counter"], barger:["outlaw","aura"],
  spirito:["traffic","shield"], mesrine:["outlaw","counter"],
  /* Outfit */
  capone:["boss","power"], nitti:["muscle","sabotage"], accardo:["ghost","shield"],
  giancana:["brain","counter"],
  /* Public Enemies */
  dillinger:["outlaw","heist"], bonnieclyde:["outlaw","shield"], nelson:["outlaw","power"],
  floyd:["outlaw","sabotage"], kelly:["outlaw","drain"], sutton:["ghost","reroll"],
  mabarker:["boss","shield"],
  /* Firm / Yakuza / Harlem */
  kray:["muscle","double"], yamaguchi:["boss","aura"], kodama:["brain","sabotage"],
  barksdale:["traffic","heist"], bumpy:["boss","counter"], barnes:["traffic","power"],
  stclair:["brain","heist"],
  /* --- vague d'extension --- */
  maranzano:["boss","aura"], masseria:["muscle","shield"], lucchese:["brain","counter"],
  colombo:["boss","aura"], magliocco:["traffic","power"], galante:["muscle","power"],
  persico:["ghost","sabotage"], massino:["boss","counter"], dellacroce:["muscle","aura"],
  torrio:["brain","aura"], spilotro:["muscle","heist"],
  obanion:["outlaw","heist"], weiss:["outlaw","power"], moran:["outlaw","shield"], aiello:["brain","sabotage"],
  badalamenti:["traffic","heist"], bagarella:["muscle","power"], pinogreco:["muscle","drain"],
  santacruz:["brain","aura"], herrera:["traffic","counter"],
  /* --- vague d'extension 2 --- */
  buchalter:["boss","sabotage"], reles:["brain","counter"], adonis:["boss","aura"], zerilli:["boss","shield"],
  dragna:["boss","power"], roselli:["brain","counter"], bompensiero:["muscle","heist"],
  fabio:["traffic","aura"], rasguno:["traffic","heist"], cuntrera:["brain","heist"],
  khunsa:["boss","power"],
  karpis:["outlaw","shield"], fredbarker:["outlaw","power"], buckbarrow:["outlaw","heist"],
  /* --- vague d'extension 3 --- */
  mangano:["boss","aura"], profaci:["boss","heist"], castellano:["boss","shield"],
  ruggiero:["muscle","sabotage"], scarpa:["muscle","drain"],
  maresca:["muscle","power"], azul:["ghost","counter"],
  madden:["boss","heist"], magaddino:["boss","shield"], trafficante:["ghost","counter"], demeo:["muscle","power"],
};
function cardCombat(card){
  const m=COMBAT_META[card.id]||["muscle","power"];
  return { type:m[0], typeDef:COMBAT_TYPES[m[0]], ability:m[1], abilityDef:ABILITIES[m[1]] };
}
/* multiplicateur de type : avantage ×1.2, désavantage ×0.85, sinon ×1
   (écart volontairement contenu : le type doit aider, pas tout décider) */
function typeMult(myType, foeType){
  if(COMBAT_TYPES[myType].beats===foeType) return 1.2;
  if(COMBAT_TYPES[foeType].beats===myType) return 0.85;
  return 1;
}

window.CARDS = CARDS;
window.FAMILIES = FAMILIES;
window.RARITY_TIERS = RARITY_TIERS;
window.cardScore = cardScore;
window.cardRarity = cardRarity;
window.COMBAT_TYPES = COMBAT_TYPES;
window.ABILITIES = ABILITIES;
window.cardCombat = cardCombat;
window.typeMult = typeMult;
