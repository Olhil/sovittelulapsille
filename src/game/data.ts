import type { Character, Emotion, Scenario } from './types';

export const CHARACTERS: readonly Character[] = [
  { id: 'fox', name: 'Kettu Vilkku', color: '#EA580C', ears: 'fox' },
  { id: 'bear', name: 'Karhu Otso', color: '#7C3AED', ears: 'bear' },
  { id: 'bunny', name: 'Pupu Loikka', color: '#DB2777', ears: 'bunny' },
  { id: 'cat', name: 'Kissa Mirri', color: '#0284C7', ears: 'cat' },
] as const;

export const EMOTIONS: readonly Emotion[] = [
  {
    id: 'ilo',
    label: 'Ilo',
    feelingLabel: 'iloinen',
    emoji: '😊',
    houseTitle: 'Aurinkoinen niitty',
    accentColor: '#F59E0B',
    bodyText: 'Koko keho tuntuu lämpimältä ja kevyeltä. Tekee mieli hymyillä ja liikkua.',
    needText: 'Jokin kiva asia onnistui tai olet ystävien seurassa.',
    helpText: 'Jaa ilo kaverin kanssa. Kiitä ja hymyile.',
  },
  {
    id: 'rakkaus',
    label: 'Rakkaus',
    feelingLabel: 'lämmin',
    emoji: '🥰',
    houseTitle: 'Lämmin pesä',
    accentColor: '#EC4899',
    bodyText: 'Rinnassa ja päässä tuntuu pehmeä ja lämmin olo. Olo on turvallinen.',
    needText: 'Sinulle tärkeä ihminen tai eläin on lähellä.',
    helpText: 'Sano ystävälle jotain kivaa tai halaa, jos molemmat haluavat.',
  },
  {
    id: 'viha',
    label: 'Viha',
    feelingLabel: 'vihainen',
    emoji: '😠',
    houseTitle: 'Tulinen talo',
    accentColor: '#EF4444',
    bodyText: 'Päässä, rinnassa ja käsissä on kuuma olo. Kädet menevät nyrkkiin.',
    needText: 'Jokin tuntui epäreilulta tai rajasi ylitettiin.',
    helpText: 'Pysähdy ja hengitä syvään kolme kertaa. Kerro sanoin, mikä harmittaa.',
  },
  {
    id: 'raivo',
    label: 'Raivo',
    feelingLabel: 'raivostunut',
    emoji: '😡',
    houseTitle: 'Ukkonen ja tulivuori',
    accentColor: '#B91C1C',
    bodyText: 'Koko yläkroppa on tulikuuma ja kireä. Tekee mieli huutaa kovaa.',
    needText: 'Olo on todella uhattu tai paha mieli on kasvanut liian suureksi.',
    helpText: 'Ota aikalisä ja mene rauhalliseen paikkaan. Pyydä aikuinen avuksi.',
  },
  {
    id: 'arsytys',
    label: 'Ärsytys',
    feelingLabel: 'ärsyyntynyt',
    emoji: '😤',
    houseTitle: 'Piikikäs kaktus',
    accentColor: '#F97316',
    bodyText: 'Hartiat, niska ja leuka kiristyvät. Pienikin ääni tuntuu ikävältä.',
    needText: 'Tarvitset omaa tilaa tai rauhaa keskittyä.',
    helpText: 'Ravistele hartiat rennoiksi. Pyydä ystävällisesti työrauhaa.',
  },
  {
    id: 'harmitus',
    label: 'Harmitus',
    feelingLabel: 'harmistunut',
    emoji: '🥺',
    houseTitle: 'Sadepilvi ja lätäkkö',
    accentColor: '#0EA5E9',
    bodyText: 'Rinnassa tuntuu painoa. Hartiat painuvat alas ja silmiin voi tulla kyynel.',
    needText: 'Sinulle tärkeä asia meni rikki tai jäit yksin.',
    helpText: 'Kerro kaverille, miltä sinusta tuntuu. Pyydä kuuntelua.',
  },
  {
    id: 'pettymys',
    label: 'Pettymys',
    feelingLabel: 'pettynyt',
    emoji: '😞',
    houseTitle: 'Tyhjä ilmapallo',
    accentColor: '#64748B',
    bodyText: 'Rinnassa painaa ja kädet tuntuvat kylmiltä. Olo on väsynyt.',
    needText: 'Odotit jotain kivaa, mutta se ei tapahtunutkaan.',
    helpText: 'Anna itsellesi lupa olla surullinen hetki. Keksi uusi kiva suunnitelma.',
  },
  {
    id: 'suru',
    label: 'Suru',
    feelingLabel: 'surullinen',
    emoji: '😢',
    houseTitle: 'Sininen sadetalo',
    accentColor: '#3B82F6',
    bodyText: 'Kurkussa ja rinnassa on pala. Kädet ja jalat tuntuvat raskailta ja kylmiltä.',
    needText: 'Menetit jotain tärkeää tai kaipaat lohtua.',
    helpText: 'Itku auttaa purkamaan surua. Pyydä ystävää tai aikuista vierelle.',
  },
  {
    id: 'pelko',
    label: 'Pelko',
    feelingLabel: 'pelokas',
    emoji: '😨',
    houseTitle: 'Pimeä luola',
    accentColor: '#8B5CF6',
    bodyText: 'Sydän hakkaa lujaa ja vatsassa nipistää. Kädet ja jalat tuntuvat kylmiltä.',
    needText: 'Kaipaat turvaa ja suojaa uudessa tai pelottavassa tilanteessa.',
    helpText: 'Hengitä hitaasti ulos. Mene turvallisen aikuisen tai kaverin luo.',
  },
  {
    id: 'ahdistus',
    label: 'Ahdistus',
    feelingLabel: 'ahdistunut',
    emoji: '😰',
    houseTitle: 'Heiluva silta',
    accentColor: '#6366F1',
    bodyText: 'Rintaa puristaa ja vatsassa kiertää. Otsa voi hikoilla ja kädet ovat kylmät.',
    needText: 'Huoli tulevasta on liian iso ja tarvitset selkeyttä.',
    helpText: 'Laita jalat tukevasti lattiaan. Kerro huolesta ääneen.',
  },
  {
    id: 'hapea',
    label: 'Häpeä',
    feelingLabel: 'häpeissään',
    emoji: '😳',
    houseTitle: 'Piilopensas',
    accentColor: '#E11D48',
    bodyText: 'Posket, korvat ja kaula kuumottavat. Kädet ja jalat ovat kylmät ja tekee mieli piiloutua.',
    needText: 'Pelkäät muiden naurua ja haluat tulla hyväksytyksi.',
    helpText: 'Kaikki tekevät joskus virheitä. Puhu ystävällisesti itsellesi.',
  },
] as const;

export const CONFLICT_EMOTIONS: readonly Emotion[] = EMOTIONS.filter(
  (e) => e.id !== 'ilo' && e.id !== 'rakkaus'
);

export const SCENARIOS: readonly Scenario[] = [
  {
    id: 'tower',
    title: 'Kaatunut palikkatorni',
    sticker: '🏰 Tornimestari',
    situation:
      'Hahmo A rakensi pitkään korkeaa palikkatornia lattialle. Hahmo B juoksi hakemaan palloa, kompastui ja kaatoi tornin vahingossa. Kaikki palikat levisivät ympäriinsä.',
    maskShout: '«Sinä rikoit sen tahallasi! Mene pois!»',
    trueEmotion: 'harmitus',
    primaryEmotions: ['harmitus', 'pettymys'],
    secondaryEmotions: ['viha', 'suru', 'arsytys'],
    emotionReason: 'hän rakensi tornia kauan ja se hajosi yhtäkkiä',
    primaryFeedback:
      'Hienoa! Vaikka hän huusi, häntä harmittaa tosi paljon, koska hän näki paljon vaivaa tornin eteen.',
    gentleGuidance:
      'Vaikka hän huutaa kovaa, hän ei halua satuttaa. Hänelle tuli paha mieli, koska kauan rakennettu torni meni rikki. Kokeile toista tunnetta!',
    observationChip: 'Näen, että sinun tornisi kaatui.',
    toxicChip: 'Oma vika! Miksi rakensit keskelle lattiaa?',
    needOptions: [
      'rakensin tornia kauan ja se oli minulle tärkeä',
      'halusin syödä jäätelöä',
      'ulkona sataa vettä',
    ],
    correctNeed: 0,
    discussionQuestions: [
      'Onko sinulta joskus mennyt vahingossa rikki jokin tärkeä leikki tai rakennelma? Miltä se tuntui?',
      'Mitä sinä tekisit tai sanoisit kaverille tässä tilanteessa?',
    ],
  },
  {
    id: 'game',
    title: 'Ei päässyt peliin',
    sticker: '⚽ Pelikaveri',
    situation:
      'Välitunnilla pelataan pihalla jalkapalloa. Hahmo A juoksee kentälle kysymään mukaan, mutta joukkueet ovat jo täynnä ja muut huikkaavat: «Et mahdu nyt peliin, Hahmo A.»',
    maskShout: '«Ihan sama! Teidän peli on ihan tyhmä!»',
    trueEmotion: 'suru',
    primaryEmotions: ['suru', 'pettymys'],
    secondaryEmotions: ['harmitus', 'viha', 'hapea'],
    emotionReason: 'hän luuli, ettei kukaan halua leikkiä hänen kanssaan',
    primaryFeedback:
      'Hienoa! Vaikka hän sanoi pelin olevan tyhmä, hän on oikeasti surullinen, koska hän jäi yksin pelin ulkopuolelle.',
    gentleGuidance:
      'Vaikka hän huutaa, hän ei ole vain vihainen. Hänelle tuli paha mieli, koska hän luuli, ettei kukaan halua leikkiä hänen kanssaan. Kokeile toista tunnetta!',
    observationChip: 'Huomasin, että jäit pois pelistä.',
    toxicChip: 'Älä valita! Mene leikkimään yksin!',
    needOptions: [
      'kengännauhani aukesi',
      'halusin pelata yhdessä muiden kanssa',
      'unohdin kynän kotiin',
    ],
    correctNeed: 1,
    discussionQuestions: [
      'Miltä tuntuu, jos jää yksin pelin tai leikin ulkopuolelle?',
      'Miten kaikki voisivat päästä mukaan välituntipeliin?',
    ],
  },
  {
    id: 'notebook',
    title: 'Märkä piirustus',
    sticker: '🎨 Piirustuksen suojelija',
    situation:
      'Kuvataidetunnilla Hahmo A maalasi huolellisesti kuvaa koirastaan. Hahmo B kurotti pöydän yli hakemaan liimaa ja kaatoi vahingossa vesikupin suoraan kuvan päälle. Värit levisivät märälle paperille.',
    maskShout: '«Katso eteesi! Pilasit minun kuvani!»',
    trueEmotion: 'viha',
    primaryEmotions: ['viha', 'harmitus'],
    secondaryEmotions: ['raivo', 'suru', 'pettymys', 'arsytys'],
    emotionReason: 'hänen tärkeä piirustuksensa kastui ja meni pilalle',
    primaryFeedback:
      'Hienoa! On ymmärrettävää, että hän suuttui, kun tärkeä ja pitkään tehty piirustus kastui.',
    gentleGuidance:
      'Katso hänen ilmettään. Häntä suututtaa ja harmittaa kovasti, koska tärkeä piirustus kastui vahingossa. Kokeile toista tunnetta!',
    observationChip: 'Näen, että piirustuksesi kastui.',
    toxicChip: 'Se on vain paperi. Piirrä uusi!',
    needOptions: [
      'pidän vihreistä omenoista',
      'kohta soi välituntikello',
      'tämä piirustus oli minulle tosi tärkeä',
    ],
    correctNeed: 2,
    discussionQuestions: [
      'Miten vahingosta voi pyytää anteeksi niin, että kaverille tulee parempi mieli?',
      'Mikä auttaa sinua rauhoittumaan, kun jokin tärkeä asia menee pilalle?',
    ],
  },
  {
    id: 'secret',
    title: 'Salaisuus kerrottiin',
    sticker: '🤫 Luotettava ystävä',
    situation:
      'Hahmo A kertoi välitunnilla Hahmo B:lle nolon salaisuuden ja pyysi, ettei sitä kerrota kenellekään. Ruokajonossa Hahmo B kuitenkin kertoi asian nauraen muille luokkakavereille.',
    maskShout: '«En puhu sinulle enää koskaan!»',
    trueEmotion: 'hapea',
    primaryEmotions: ['hapea', 'harmitus'],
    secondaryEmotions: ['suru', 'viha', 'pettymys'],
    emotionReason:
      'muut kuulivat hänen salaisuutensa ja hän pelkää, että hänelle nauretaan',
    primaryFeedback:
      'Hienoa! Häntä nolottaa ja hävettää, koska salaisuus oli tarkoitettu vain luotettavalle ystävälle.',
    gentleGuidance:
      'Katso hänen punaisia poskiaan. Hän pelkää, että muut nauravat hänelle, kun salaisuus kerrottiin eteenpäin. Kokeile toista tunnetta!',
    observationChip: 'Muut kuulivat salaisuuden, jonka kerroit minulle.',
    toxicChip: 'Älä välitä! Kaikki unohtavat sen kohta!',
    needOptions: [
      'haluan ajaa pyörällä',
      'haluan luottaa ystävään ja pitää salaisuuteni omana',
      'tänään on tiistai',
    ],
    correctNeed: 1,
    discussionQuestions: [
      'Miksi salaisuuden pitäminen on tärkeää ystävyydessä?',
      'Mitä tekisit, jos kuulisit jonkun kertovan kaverisi salaisuutta eteenpäin?',
    ],
  },
  {
    id: 'ball',
    title: 'Riita viimeisestä pallosta',
    sticker: '🤝 Sovun mestari',
    situation:
      'Välituntikello soi ja kaikki juoksevat pihalle. Välinekopissa on jäljellä enää yksi jalkapallo. Hahmo A ja Hahmo B tarttuvat palloon samaan aikaan ja vetävät sitä kumpikin omaan suuntaansa.',
    maskShout: '«Päästä irti! Minä otin sen ensin!»',
    trueEmotion: 'pelko',
    primaryEmotions: ['pelko', 'harmitus'],
    secondaryEmotions: ['viha', 'pettymys', 'ahdistus', 'arsytys'],
    emotionReason:
      'hän pelkää, ettei saa palloa eikä ehdi pelata välitunnilla ollenkaan',
    primaryFeedback:
      'Hienoa! Vaikka hän vetää palloa kovaa, hän pelkää jäävänsä ilman pelivuoroa, koska palloja on vain yksi.',
    gentleGuidance:
      'Mieti, miksi hän pitää pallosta niin tiukasti kiinni. Hän huolehtii, ettei ehdi leikkiä ollenkaan välitunnilla. Kokeile toista tunnetta!',
    observationChip: 'Pidämme molemmat kiinni samasta pallosta.',
    toxicChip: 'Anna tänne! Minä olin kopilla ensin!',
    needOptions: [
      'pelkäsin, että en ehdi pelata välitunnilla ollenkaan',
      'pallo on sininen',
      'tänään syödään keittoa',
    ],
    correctNeed: 0,
    discussionQuestions: [
      'Mitä reiluja tapoja on jakaa yksi pallo tai lelu, kun molemmat haluavat sen?',
      'Mitä sinä tekisit tässä tilanteessa, jotta kumpikin ehtisi leikkiä?',
    ],
  },
  {
    id: 'trip',
    title: 'Metsäretki peruttiin',
    sticker: '🌧️ Retkitoive',
    situation:
      'Luokka oli pakannut eväät reppuun ja odottanut metsäretkeä koko viikon. Juuri ennen lähtöä alkoi kaatosade ja ukkonen, joten opettaja kertoi, että retki perutaan.',
    maskShout: '«Tämä päivä on ihan pilalla! En tee mitään!»',
    trueEmotion: 'pettymys',
    primaryEmotions: ['pettymys', 'suru'],
    secondaryEmotions: ['harmitus', 'viha', 'arsytys'],
    emotionReason: 'hän oli odottanut retkeä koko viikon eikä sinne päästykään',
    primaryFeedback:
      'Hienoa! Hän on tosi pettynyt, koska hän oli pakannut eväät ja odottanut retkeä kovasti.',
    gentleGuidance:
      'Katso hänen alaspäin kääntynyttä katsettaan. Kun kiva suunnitelma peruuntuu viime hetkellä, mieli menee matalaksi. Kokeile toista tunnetta!',
    observationChip: 'Retki jäi väliin sateen takia, vaikka odotit sitä.',
    toxicChip: 'Älä narise, huomenna on tavallinen koulupäivä!',
    needOptions: [
      'olin odottanut retkeä ja eväiden syömistä tosi kauan',
      'minulla on siniset sukat',
      'kello on jo kaksi',
    ],
    correctNeed: 0,
    discussionQuestions: [
      'Mikä auttaa sinua silloin, kun odotettu suunnitelma peruuntuu?',
      'Mitä mukavaa luokka voisi tehdä sateisena päivänä retken tilalla?',
    ],
  },
  {
    id: 'board',
    title: 'Esitys luokan edessä',
    sticker: '🦋 Rohkea esiintyjä',
    situation:
      'Äidinkielen tunnilla oppilaat lukevat oman tarinansa vuorotellen luokan edessä. Seuraavaksi on Hahmo A:n vuoro. Hänen kätensä hikoavat ja vatsassa tuntuu jännältä.',
    maskShout: '«En varmasti mene taululle! Lue sinä minun puolestani!»',
    trueEmotion: 'ahdistus',
    primaryEmotions: ['ahdistus', 'pelko'],
    secondaryEmotions: ['hapea', 'harmitus', 'viha'],
    emotionReason:
      'häntä jännittää lukea koko luokan edessä ja hän pelkää tekevänsä virheen',
    primaryFeedback:
      'Hienoa! Vaikka hän kieltäytyy tiukasti, häntä oikeasti jännittää ja ahdistaa esiintyminen muiden edessä.',
    gentleGuidance:
      'Vaikka hän vastaa kiukkuisesti, hän ei halua olla ilkeä. Häntä jännittää kovasti mennä koko luokan eteen. Kokeile toista tunnetta!',
    observationChip: 'Huomaan, että sinua jännittää mennä luokan eteen.',
    toxicChip: 'Mikä sinua vaivaa? Lukeminenhan on helppoa!',
    needOptions: [
      'pidän piirtämisestä',
      'minua jännittää ja pelkään tekeväni virheen',
      'koulussa on tänään puuroa',
    ],
    correctNeed: 1,
    discussionQuestions: [
      'Millaisissa tilanteissa sinua on jännittänyt? Missä jännitys tuntuu kehossasi?',
      'Miten kaveri tai aikuinen voi rohkaista silloin, kun esiintyminen jännittää?',
    ],
  },
  {
    id: 'pen',
    title: 'Kynän naputus',
    sticker: '✏️ Työrauhan vartija',
    situation:
      'Hahmo A yrittää piirtää tarkkaa karttaa hiljaisen työskentelyn aikana. Vieressä istuva Hahmo B naputtaa kynää pöytään koko ajan kovalla äänellä, vaikka Hahmo A on jo pyytänyt lopettamaan.',
    maskShout: '«Lopeta heti tai heitän kynäsi roskiin!»',
    trueEmotion: 'arsytys',
    primaryEmotions: ['arsytys', 'viha'],
    secondaryEmotions: ['raivo', 'harmitus', 'ahdistus'],
    emotionReason:
      'jatkuva naputus häiritsee eikä hän pysty keskittymään omaan työhönsä',
    primaryFeedback:
      'Hienoa! Jatkuva ääni kesken keskittymisen ärsyttää ja kiristää mieltä.',
    gentleGuidance:
      'Katso hänen kireää ilmettään. Jatkuva kynän naputus häiritsee häntä niin paljon, ettei hän saa piirrettyä rauhassa. Kokeile toista tunnetta!',
    observationChip: 'Kynästä kuuluu kova ääni koko ajan, kun yrität piirtää.',
    toxicChip: 'Kestä se! Minä saan naputtaa, jos haluan!',
    needOptions: [
      'pidän talvesta',
      'pöytä on ruskea',
      'haluan työrauhan ja piirtää rauhassa',
    ],
    correctNeed: 2,
    discussionQuestions: [
      'Miten voit pyytää työrauhaa ystävällisesti ennen kuin hermot menevät?',
      'Mitä voit tehdä, jos huomaat oman äänesi häiritsevän vieruskaveria?',
    ],
  },
] as const;

export const TOTAL_STICKERS = SCENARIOS.length;
