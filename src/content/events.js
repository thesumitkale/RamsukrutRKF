/* ==========================================================================
   Rojgar Melava 2026 and Games for Good 2026: results, photos, links.
   Every word is here in English and Marathi. Layout lives in
   src/components/EventPanels.jsx, src/pages/RojgarMelava.jsx and
   src/pages/GamesForGood.jsx

   Where the numbers come from
   - Rojgar Melava: Lokmat and Sakal (2 Oct), Pudhari (6 Oct), Navarashtra (15 Oct 2026)
   - Cricket: the official scoreboard at /gfgcricket/live/
   ========================================================================== */

export const SOCIAL = {
  instagram: 'https://www.instagram.com/ramsukrut/',
  youtube: 'https://www.youtube.com/@RamSukrut',
  whatsapp: 'https://wa.me/917277404040',
  website: 'https://www.ramsukrut.com',
}

const I = '/img/events/'
const ig = (id) => `https://www.instagram.com/ramsukrut/reel/${id}/`

/* [instagram id, cover, English title, Marathi title] */
const GFG_POSTS = [
  ['Dg-MG1viXDt', 'ig-cricketday', 'One ground, one big team', 'एक मैदान, एक मोठी टीम'],
  ['DhK8GOzTeTf', 'ig-players', 'What the day meant, in the players’ words', 'खेळाडूंच्या शब्दांत तो दिवस'],
  ['Dg9AayPCmSU', 'ig-began', 'How Games for Good began', 'Games for Good ची सुरुवात कशी झाली'],
  ['DgrK0KwiT-B', 'ig-24teams', '24 teams, 6 companies, one purpose', '24 संघ, 6 कंपन्या, एक उद्देश'],
  ['DgzOPkUzO8e', 'ig-women', 'She came to win', 'ती जिंकायलाच आली होती'],
  ['DhE8ezFz9o8', 'ig-medals', 'The medal moments', 'पदकांचे क्षण'],
]
const MELAVA_POSTS = [
  ['De8w5VSz-RC', 'ig-home', 'His family mortgaged their home for his education', 'शिक्षणासाठी घर गहाण ठेवलं, आज तो मुलाखतीला उभा आहे'],
  ['DfGxgTEsEzf', 'ig-sister', 'The little sister who sent him to four interviews', 'चार मुलाखतींसाठी पाठीशी उभी राहिलेली छोटी बहीण'],
  ['DfBkPChsIej', 'ig-recruiters', 'What the recruiters told us', 'कंपन्यांनी आम्हाला काय सांगितलं'],
  ['Dd8BW80s1bM', 'ig-numbers', 'Our first job fair, in numbers', 'पहिला मेळावा, आकड्यांमध्ये'],
  ['DeHHvNgzEYF', 'ig-why', 'Why we held it', 'हा मेळावा का घेतला'],
]
const posts = (list, k) => list.map(([id, img, en, mr]) => ({ id, href: ig(id), img: `${I}${img}.webp`, title: k === 'mr' ? mr : en }))
const videos = (list, k) => list.map(([id, en, mr, wide]) => ({ id, img: `${I}yt-${id}.webp`, title: k === 'mr' ? mr : en, wide: !!wide }))

const GFG_VIDEOS = [
  ['1YPnhv3sJyg', 'Cricket Day', 'क्रिकेट डे'],
  ['8v2O_rRdQMY', 'On the badminton court', 'बॅडमिंटन कोर्टवर'],
  ['lkYDWL23zP0', 'Under the lights', 'रात्रीच्या दिव्यांखाली'],
  ['UVn1uLJVad8', 'Badminton Day', 'बॅडमिंटन डे'],
]
const MELAVA_VIDEOS = [
  ['OULMLWNtxow', 'Khed Times report', 'खेड टाइम्सची बातमी', true],
  ['T1V80eZLAPg', 'Waiting for the interview', 'मुलाखतीची वाट पाहताना'],
  ['I-FaQ_whRDo', 'At the registration desk', 'नोंदणी कक्षावर'],
  ['A6ZBd1JPrkM', 'One chance, many dreams', 'स्वप्नं अनेक, संधी एक'],
]
const NEWS = {
  en: [['/img/press-11.jpg', 'Navarashtra', '15 Oct 2026'], ['/img/press-10.jpg', 'Pudhari', '6 Oct 2026'], ['/img/press-8.jpg', 'Lokmat', '2 Oct 2026'], ['/img/press-9.jpg', 'Sakal', '2 Oct 2026']],
  mr: [['/img/press-11.jpg', 'नवराष्ट्र', '15 ऑक्टोबर 2026'], ['/img/press-10.jpg', 'पुढारी', '6 ऑक्टोबर 2026'], ['/img/press-8.jpg', 'लोकमत', '2 ऑक्टोबर 2026'], ['/img/press-9.jpg', 'सकाळ', '2 ऑक्टोबर 2026']],
}

/* Desks photographed on the day. The name is the one on the board above each desk. */
const DESKS = [
  ['rm-tata', 'Tata Motors, Devaki', 'टाटा मोटर्स, देवकी'], ['rm-lenze', 'Lenze Mechatronics', 'लेन्झे मेकॅट्रॉनिक्स'],
  ['rm-sbi', 'SBI Life', 'एसबीआय लाइफ'], ['rm-lic', 'LIC of India', 'एलआयसी'],
  ['rm-zeal', 'Zeal Connect', 'झील कनेक्ट'], ['rm-gaps', 'GAPS Energy', 'गॅप्स एनर्जी'],
  ['rm-techspian', 'Techspian', 'टेक्स्पियन'], ['rm-nsb', 'NSB Systems', 'एनएसबी सिस्टिम्स'],
]

/* Official scoreboard, 12 December 2026: [stage, first innings, score, second innings, score, winner is second] */
const T = { ZT: 'Zentrum Titans', ZSp: 'Zentrum Spartans', ZS: 'Zeal Strikers', VB: 'VantisCorp Baazigars', VC: 'Vervotech Challengers', DD: 'Dhiti Dhurandars' }
export const MATCHES = [
  ['A', T.VB, '39/7', T.ZT, '42/1', 1], ['B', T.VC, '64/4', T.ZS, '66/1', 1], ['A', T.DD, '50/6', T.VB, '51/2', 1],
  ['B', T.ZSp, '24/5', T.VC, '25/2', 1], ['A', T.ZT, '63/4', T.DD, '57/3', 0], ['B', T.ZSp, '32/4', T.ZS, '37/1', 1],
  ['SF', T.VC, '50/4', T.ZT, '51/6', 1], ['SF', T.ZS, '48/4', T.VB, '34/5', 0], ['F', T.ZT, '72/6', T.ZS, '38/7', 0],
]

/* Gallery: [file, sport, English alt, Marathi alt] */
const SHOTS = [
  ['gg-trophy', 'c', 'Players lift the Games for Good trophy under floodlights', 'दिव्यांच्या प्रकाशात ट्रॉफी उंचावताना खेळाडू'],
  ['gg-b-huddle', 'b', 'A team huddle on the badminton court', 'बॅडमिंटन कोर्टवर संघाचा घोळका'],
  ['gg-bat', 'c', 'A batter connects with the ball', 'चेंडू टोलवताना फलंदाज'],
  ['gg-b-rally', 'b', 'A mixed doubles rally with teams watching', 'मिश्र दुहेरीचा सामना, बाजूला पाहणारे संघ'],
  ['gg-five', 'c', 'Three team-mates share a high five', 'एकमेकांना टाळी देणारे तीन खेळाडू'],
  ['gg-b-smash', 'b', 'A player follows through after a shot', 'फटका मारल्यानंतरचा क्षण'],
  ['gg-joy', 'c', 'Players run in to celebrate a win', 'विजय साजरा करायला धावलेले खेळाडू'],
  ['gg-b-hands', 'b', 'Hands go up together after a team cheer', 'जयघोषानंतर एकत्र उंचावलेले हात'],
  ['gg-fans', 'c', 'Colleagues cheer from the stands', 'प्रेक्षकांतून प्रोत्साहन देणारे सहकारी'],
  ['gg-b-four', 'b', 'Two women’s doubles pairs at the net', 'नेटजवळ महिला दुहेरीच्या दोन जोड्या'],
  ['gg-huddle', 'c', 'A quick huddle beside the wicket', 'यष्टीजवळ संघाची चर्चा'],
  ['gg-b-cheer', 'b', 'Teams clap from the side of the court', 'कोर्टच्या बाजूने टाळ्या वाजवणारे संघ'],
  ['gg-night', 'c', 'The champions celebrate on the pitch at night', 'रात्री मैदानावर जल्लोष करणारे विजेते'],
  ['gg-b-duo', 'b', 'A doubles pair raise their rackets', 'रॅकेट उंचावलेली दुहेरीची जोडी'],
  ['gg-b-net', 'b', 'A women’s doubles match in play', 'महिला दुहेरीचा सामना सुरू असताना'],
  ['gg-family', 'c', 'Champions, supporters and family with the trophy', 'ट्रॉफीसोबत विजेते, पाठीराखे आणि कुटुंब'],
  ['gg-runner', 'c', 'Runners-up Zeal Strikers with their medals', 'पदकांसह उपविजेता संघ झील स्ट्रायकर्स'],
]

const share = (path, text) => `https://wa.me/?text=${encodeURIComponent(`${text}\nhttps://ramsukrut.com/${path}`)}`
const ask = (text) => `https://wa.me/917277404040?text=${encodeURIComponent(text)}`

const build = (k) => {
  const en = k === 'en'
  const q = en ? '' : '?lang=mr'
  return {
    ui: en ? {
      posts: 'Posts', videos: 'Videos', news: 'News', play: 'Play video', close: 'Close', prev: 'Previous photo', next: 'Next photo',
      follow: 'Follow @ramsukrut', youtube: 'Watch on YouTube', shareWa: 'Share on WhatsApp', openPost: 'Open on Instagram', readNews: 'Read the clipping',
      newsTitle: 'What the papers wrote', newsAll: 'All press coverage', feedTitle: 'Real people. Real days.', feedSub: 'Follow the work on Instagram and YouTube.',
      social: 'Follow us', nav: 'Rojgar Melava', gfg: 'Games for Good',
    } : {
      posts: 'पोस्ट', videos: 'व्हिडिओ', news: 'बातम्या', play: 'व्हिडिओ पाहा', close: 'बंद करा', prev: 'मागचा फोटो', next: 'पुढचा फोटो',
      follow: '@ramsukrut ला फॉलो करा', youtube: 'YouTube वर पाहा', shareWa: 'WhatsApp वर पाठवा', openPost: 'Instagram वर पाहा', readNews: 'बातमी वाचा',
      newsTitle: 'वर्तमानपत्रांनी घेतलेली दखल', newsAll: 'सर्व बातम्या', feedTitle: 'खरी माणसं. खरे क्षण.', feedSub: 'आमचं काम Instagram आणि YouTube वर पाहा.',
      social: 'आम्हाला फॉलो करा', nav: 'रोजगार मेळावा', gfg: 'Games for Good',
    },

    home: {
      melava: en ? {
        meta: 'Rojgar Melava, Dawadi', num: '150+', title: 'young people selected before the day was over.',
        body: 'On 29 September 2026, 23 companies set up their desks in one village hall and interviewed more than 1,800 candidates. Nobody had to leave for the city to be seen.',
        btn: 'See how the day went', alt: 'Rows of young candidates fill the hall at the Rojgar Melava in Dawadi',
      } : {
        meta: 'महारोजगार मेळावा, दावडी', num: '150+', title: 'तरुणांची निवड, त्याच दिवशी.',
        body: '29 सप्टेंबर 2026. गावातल्या एका सभागृहात 23 कंपन्या आल्या आणि 1,800 पेक्षा जास्त उमेदवारांच्या मुलाखती झाल्या. संधीसाठी कुणालाही शहर गाठावं लागलं नाही.',
        btn: 'तो दिवस कसा होता ते पाहा', alt: 'Zentrum Titans lift the Games for Good trophy together',
      },
      gfg: en ? {
        meta: 'Games for Good 2026', title: ['Played hard.', 'Played for good.'],
        body: 'Six companies left their desks for two days of badminton and box cricket. They were playing for health and education in our villages.',
        btn: 'Meet the champions', alt: 'दावडीतील रोजगार मेळाव्यात उमेदवारांनी भरलेलं सभागृह',
      } : {
        meta: 'Games for Good 2026', title: ['जीव ओतून खेळले.', 'चांगल्यासाठी खेळले.'],
        body: 'सहा कंपन्यांचे सहकारी दोन दिवस ऑफिस सोडून मैदानात उतरले. बॅडमिंटन आणि बॉक्स क्रिकेट खेळले, ते आपल्या गावांच्या आरोग्यासाठी आणि शिक्षणासाठी.',
        btn: 'विजेत्यांना भेटा', alt: 'एकत्र Games for Good ची ट्रॉफी उंचावताना झेंट्रम टायटन्स',
      },
    },

    melava: {
      docTitle: en ? 'Rojgar Melava 2026 | Ramsukrut Kalyan Foundation' : 'महारोजगार मेळावा 2026 | रामसुकृत कल्याण फाउंडेशन',
      h1: en ? 'The companies came <span class="text-orange">to the village</span>' : 'कंपन्या <span class="text-orange">गावात आल्या</span>',
      lead: en ? 'On 29 September 2026, 23 companies came to Mahalaxmi Mangal Karyalay in Dawadi to meet rural youth face to face.' : '29 सप्टेंबर 2026. दावडीच्या महालक्ष्मी मंगल कार्यालयात 23 कंपन्या ग्रामीण तरुणांना थेट भेटायला आल्या.',
      heroAlt: en ? 'Candidates fill the hall in Dawadi, facing the Ramsukrut stage' : 'दावडीतील भरलेलं सभागृह आणि समोर रामसुकृतचा मंच',
      numEyebrow: en ? 'The day in numbers' : 'दिवसाचे आकडे', numTitle: en ? 'From a full hall to a first job' : 'भरलेल्या सभागृहापासून पहिल्या नोकरीपर्यंत',
      nums: en
        ? [[23, '', 'companies hiring'], [2000, '+', 'young people registered'], [1800, '+', 'candidates interviewed'], [150, '+', 'selected the same day']]
        : [[23, '', 'कंपन्या सहभागी'], [2000, '+', 'तरुणांनी नोंदणी केली'], [1800, '+', 'उमेदवारांच्या मुलाखती'], [150, '+', 'जणांची त्याच दिवशी निवड']],
      numNote: en ? 'More candidates were called for final rounds after the day.' : 'काही उमेदवारांना पुढच्या फेरीसाठी बोलावण्यात आलं.',
      story: {
        img: `${I}rm-home.webp`, alt: en ? 'Rows of young candidates fill the hall at the Rojgar Melava in Dawadi' : 'दावडीतील रोजगार मेळाव्यात उमेदवारांनी भरलेलं सभागृह',
        badge: en ? '29 September 2026' : '29 सप्टेंबर 2026', eyebrow: en ? 'Why it mattered' : 'हे का महत्त्वाचं',
        title: en ? 'One Tuesday that changed the direction of travel' : 'एका मंगळवारने वाट बदलली',
        intro: en ? 'Young people here have always travelled to find work. For one day, the work travelled to them.' : 'नोकरीसाठी गावातली मुलं नेहमीच शहरात जात आली. त्या दिवशी नोकरीच गावात आली.',
        rows: en ? [
          { k: 'Before', v: 'A job interview meant a bus to the city, a day’s expense and no promise of an answer.' },
          { k: 'That day', v: 'Interviews were held in Dawadi itself, at Mahalaxmi Mangal Karyalay.' },
          { k: 'By evening', v: 'Many went home with an answer.' },
        ] : [
          { k: 'आधी', v: 'मुलाखत म्हटली की शहराची बस, दिवसभराचा खर्च आणि उत्तराची खात्री नाही.' },
          { k: 'त्या दिवशी', v: 'मुलाखती दावडीतच, महालक्ष्मी मंगल कार्यालयात झाल्या.' },
          { k: 'संध्याकाळी', v: 'अनेक जण उत्तर घेऊनच घरी गेले.' },
        ],
      },
      deskEyebrow: en ? 'Face to face' : 'समोरासमोर',
      deskTitle: en ? '23 companies, <span class="text-orange">one hall</span>' : '23 कंपन्या, <span class="text-orange">एक सभागृह</span>',
      deskSub: en ? 'Candidates sat across the table from the people doing the hiring. Here are eight of those desks, that day.' : 'उमेदवार आणि कंपनी, समोरासमोर बसून मुलाखत. त्या दिवसाचे हे आठ कक्ष.',
      desks: DESKS.map(([f, a, b]) => ({ img: `${I}${f}.webp`, name: en ? a : b })),
      deskAlt: en ? 'Interview in progress at the desk of ' : 'मुलाखत सुरू असताना: ',
      teamEyebrow: en ? 'The team' : 'आपली टीम', teamTitle: en ? 'Behind every interview, <span class="text-orange">a volunteer</span>' : 'प्रत्येक मुलाखतीमागे <span class="text-orange">एक स्वयंसेवक</span>',
      teamCards: en ? [
        { icon: 'clock', title: 'Months of groundwork', text: 'A small team prepared for three to four months before the doors opened.' },
        { icon: 'users', title: '60+ volunteers', text: 'They guided every candidate from the gate to the right desk.' },
        { icon: 'chart', title: 'Our own software', text: 'Registration and desk queues ran on a system our own team built.' },
      ] : [
        { icon: 'clock', title: 'महिन्यांची तयारी', text: 'मेळाव्याआधी एका छोट्या टीमने तीन-चार महिने तयारी केली.' },
        { icon: 'users', title: '60+ स्वयंसेवक', text: 'प्रत्येक उमेदवाराला गेटपासून योग्य कक्षापर्यंत पोहोचवलं.' },
        { icon: 'chart', title: 'स्वतःचं सॉफ्टवेअर', text: 'नोंदणी आणि कक्षांचं काम आपल्याच टीमने बनवलेल्या सॉफ्टवेअरवर चाललं.' },
      ],
      teamAlt: en ? 'The volunteer team on stage at the end of the day' : 'दिवसाच्या शेवटी मंचावर एकत्र आलेले स्वयंसेवक',
      mediaEyebrow: en ? 'Posts, videos, news' : 'पोस्ट, व्हिडिओ, बातम्या', mediaTitle: en ? 'The stories people <span class="text-orange">still talk about</span>' : 'आजही <span class="text-orange">आठवणाऱ्या गोष्टी</span>',
      posts: posts(MELAVA_POSTS, k), videos: videos(MELAVA_VIDEOS, k), news: NEWS[k],
      ctaTitle: en ? 'Your next good hire may live in a village.' : 'तुमचा पुढचा चांगला सहकारी गावात असू शकतो.',
      ctaSub: en ? 'Tell us the roles you want to fill, and meet the young people here at our next job fair.' : 'तुम्हाला कोणती पदं भरायची आहेत ते सांगा आणि पुढच्या मेळाव्यात इथल्या तरुणांना भेटा.',
      cta1: en ? 'I want to hire' : 'मला माणसं हवी आहेत', cta2: en ? 'I need a job' : 'मला नोकरी हवी आहे',
      cta1Href: ask(en ? 'Hello Ramsukrut, our company wants to hire at your next job fair.' : 'नमस्कार रामसुकृत, आमच्या कंपनीला पुढच्या रोजगार मेळाव्यात सहभागी व्हायचं आहे.'),
      cta2Href: ask(en ? 'Hello Ramsukrut, I am looking for a job. Please tell me about the next job fair.' : 'नमस्कार रामसुकृत, मला नोकरी हवी आहे. पुढच्या रोजगार मेळाव्याची माहिती द्या.'),
      share: share(`rojgarmelava${q}`, en ? '23 companies came to Dawadi. 150+ young people were selected in one day.' : 'दावडीत 23 कंपन्या आल्या. एका दिवसात 150+ तरुणांची निवड झाली.'),
    },

    gfg: {
      docTitle: en ? 'Games for Good 2026 | Ramsukrut Kalyan Foundation' : 'Games for Good 2026 | रामसुकृत कल्याण फाउंडेशन',
      h1: 'Games for Good 2026',
      lead: en ? 'Six companies. Two days of sport. One reason to play: health and education in our villages.' : 'सहा कंपन्या. दोन दिवसांचा खेळ. खेळण्याचं एकच कारण: आपल्या गावांचं आरोग्य आणि शिक्षण.',
      heroAlt: en ? 'Zentrum Titans lift the trophy, medals around their necks' : 'गळ्यात पदकं घालून ट्रॉफी उंचावताना झेंट्रम टायटन्स',
      champEyebrow: en ? 'Winners 2026' : 'विजेते 2026', champTitle: en ? 'Meet <span class="text-orange">the champions</span>' : 'भेटा आपल्या <span class="text-orange">विजेत्यांना</span>',
      champSub: en ? 'Three titles, and ZentrumHub took them all. Fiza went home with two golds, one in each badminton event.' : 'तीन विजेतेपदं आणि तिन्ही झेंट्रमहबकडे. फिजाने बॅडमिंटनच्या दोन्ही प्रकारांत सुवर्णपदक जिंकलं.',
      champs: en ? [
        { img: `${I}gg-cricket.webp`, sport: 'Box cricket', name: 'Zentrum Titans', org: 'ZentrumHub' },
        { img: `${I}gg-mixed.webp`, sport: 'Mixed doubles', name: 'Nakul & Fiza', org: 'ZentrumHub' },
        { img: `${I}gg-women.webp`, sport: 'Women’s doubles', name: 'Fiza & Kanchan', org: 'ZentrumHub' },
      ] : [
        { img: `${I}gg-cricket.webp`, sport: 'बॉक्स क्रिकेट', name: 'झेंट्रम टायटन्स', org: 'झेंट्रमहब' },
        { img: `${I}gg-mixed.webp`, sport: 'मिश्र दुहेरी', name: 'नकुल आणि फिजा', org: 'झेंट्रमहब' },
        { img: `${I}gg-women.webp`, sport: 'महिला दुहेरी', name: 'फिजा आणि कांचन', org: 'झेंट्रमहब' },
      ],
      bEyebrow: en ? 'Rally for Health' : 'आरोग्यासाठी', bTitle: en ? 'Badminton Day' : 'बॅडमिंटन डे',
      bMeta: en ? '5 December 2026' : '5 डिसेंबर 2026',
      bBody: en ? '24 teams from six companies took the court at LSBI Badminton Arena, Wadgaon Sheri. Every rally was for health camps and regular checkups in our villages.' : 'सहा कंपन्यांचे 24 संघ वडगाव शेरीतील LSBI बॅडमिंटन अरेनामध्ये उतरले. प्रत्येक रॅली होती गावांतील आरोग्य शिबिरं आणि नियमित तपासणीसाठी.',
      bAlt: en ? 'A team huddle on the badminton court' : 'बॅडमिंटन कोर्टवर संघाचा घोळका',
      podium: en ? [
        ['Mixed doubles', [['Nakul & Fiza', 'ZentrumHub'], ['Hetuk & Kanchan', 'ZentrumHub'], ['Akshay & Samruddhi', 'Dhiti']]],
        ['Women’s doubles', [['Fiza & Kanchan', 'ZentrumHub'], ['Shraddha & Pratiksha', 'Vervotech'], ['Ishita & Priti', 'ZentrumHub']]],
      ] : [
        ['मिश्र दुहेरी', [['नकुल आणि फिजा', 'झेंट्रमहब'], ['हेतुक आणि कांचन', 'झेंट्रमहब'], ['अक्षय आणि समृद्धी', 'धिती']]],
        ['महिला दुहेरी', [['फिजा आणि कांचन', 'झेंट्रमहब'], ['श्रद्धा आणि प्रतीक्षा', 'व्हर्वोटेक'], ['इशिता आणि प्रीती', 'झेंट्रमहब']]],
      ],
      place: en ? ['1st', '2nd', '3rd'] : ['प्रथम', 'द्वितीय', 'तृतीय'],
      cEyebrow: en ? 'Run for Education' : 'शिक्षणासाठी', cTitle: en ? 'Cricket Day' : 'क्रिकेट डे',
      cMeta: en ? '12 December 2026' : '12 डिसेंबर 2026',
      cBody: en ? 'Six teams, one ground. It began in the morning sun at Sportszy Arena, Rahatani, and ended with a final under floodlights.' : 'सहा संघ, एक मैदान. रहाटणीच्या स्पोर्ट्झी अरेनामध्ये सकाळच्या उन्हात सुरुवात झाली आणि रात्रीच्या दिव्यांखाली अंतिम सामना रंगला.',
      cAlt: en ? 'A batter connects with the ball' : 'चेंडू टोलवताना फलंदाज',
      final: en ? 'The final' : 'अंतिम सामना',
      finalNote: en ? 'Zentrum Titans won by 34 runs' : 'झेंट्रम टायटन्स 34 धावांनी विजयी',
      finalTeams: en ? [['Zentrum Titans', 72, 6], ['Zeal Strikers', 38, 7]] : [['झेंट्रम टायटन्स', 72, 6], ['झील स्ट्रायकर्स', 38, 7]],
      figs: en ? [[9, 'matches'], [843, 'runs'], [38, 'sixes'], [72, 'wickets']] : [[9, 'सामने'], [843, 'धावा'], [38, 'षटकार'], [72, 'विकेट']],
      allResults: en ? 'All nine results' : 'सर्व नऊ निकाल',
      stage: en ? { A: 'Group A', B: 'Group B', SF: 'Semi-final', F: 'Final' } : { A: 'गट अ', B: 'गट ब', SF: 'उपांत्य', F: 'अंतिम' },
      scorecard: en ? 'Full scorecards' : 'संपूर्ण स्कोअरकार्ड',
      whyNum: 38, whyUnit: en ? 'sixes' : 'षटकार',
      whyTitle: en ? 'Every six was worth ₹1,000.' : 'प्रत्येक षटकार ₹1,000 चा.',
      whyBody: en ? 'Players hit 38 of them on cricket day. Each one counts ₹1,000 towards the education of children in rural areas who need support.' : 'क्रिकेट डेला खेळाडूंनी 38 षटकार मारले. प्रत्येक षटकारामागे ₹1,000, ग्रामीण भागातील गरजू मुलांच्या शिक्षणासाठी.',
      galEyebrow: en ? 'Through the lens' : 'क्षणचित्रे', galTitle: en ? 'Two days, <span class="text-orange">in pictures</span>' : 'दोन दिवस, <span class="text-orange">फोटोंमध्ये</span>',
      filters: en ? [['', 'All'], ['b', 'Badminton'], ['c', 'Cricket']] : [['', 'सर्व'], ['b', 'बॅडमिंटन'], ['c', 'क्रिकेट']],
      shots: SHOTS.map(([f, s, a, b]) => ({ img: `${I}${f}.webp`, s, alt: en ? a : b })),
      selfie: en ? 'Played with us? Find your photos with your company email' : 'तुम्ही खेळला होतात? कंपनीच्या ईमेलने तुमचे फोटो शोधा',
      partnersEyebrow: en ? 'Six companies' : 'सहा कंपन्या', partnersTitle: en ? 'Thank you to the six <span class="text-orange">who said yes</span>' : 'हो म्हणणाऱ्या सहा कंपन्यांचे <span class="text-orange">मनापासून आभार</span>',
      /* name, file in public/img/logos, width on a large screen, width / height */
      partners: [['Dhiti', 'dhiti', 158, 2.574], ['Techspian', 'techspian', 220, 5.15], ['VantisCorp', 'vantiscorp', 210, 4.561], ['Vervotech', 'vervotech', 182, 3.21], ['Zeal Connect', 'zeal-connect', 250, 7.429], ['ZentrumHub', 'zentrumhub', 172, 2.781]],
      mediaEyebrow: en ? 'Posts and videos' : 'पोस्ट आणि व्हिडिओ', mediaTitle: en ? 'Relive <span class="text-orange">the two days</span>' : 'ते दोन दिवस <span class="text-orange">पुन्हा अनुभवा</span>',
      posts: posts(GFG_POSTS, k), videos: videos(GFG_VIDEOS, k),
      ctaTitle: en ? 'Next time, bring your team.' : 'पुढच्या वेळी तुमची टीम घेऊन या.',
      ctaSub: en ? 'Send us a message and we will call you before the next Games for Good.' : 'आम्हाला मेसेज करा. पुढच्या Games for Good आधी आम्ही तुम्हाला फोन करू.',
      cta1: en ? 'We want to play' : 'आम्हाला खेळायचं आहे', cta2: en ? 'I want to volunteer' : 'मला स्वयंसेवक व्हायचं आहे',
      cta1Href: ask(en ? 'Hello Ramsukrut, our company wants to play in the next Games for Good.' : 'नमस्कार रामसुकृत, आमच्या कंपनीला पुढच्या Games for Good मध्ये खेळायचं आहे.'),
      cta2Href: ask(en ? 'Hello Ramsukrut, I want to volunteer at the next Games for Good.' : 'नमस्कार रामसुकृत, मला पुढच्या Games for Good मध्ये स्वयंसेवक व्हायचं आहे.'),
      share: share(`gamesforgood${q}`, en ? 'Games for Good 2026: the champions, scores and photos.' : 'Games for Good 2026: विजेते, निकाल आणि फोटो.'),
    },
  }
}
export const events = { en: build('en'), mr: build('mr') }
