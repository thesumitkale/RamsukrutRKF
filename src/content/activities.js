/* The Activities page: every big Ramsukrut event, newest first.
   TO ADD ONE: copy a block, put it at the top, change the words, photo and link.
   The page, the "More activities" cards and the year headings update by themselves.
   tone: 'orange' | 'teal' | 'yellow'. href: the event's own page. */
const I = '/img/events/'

export const ACTIVITIES = [
  {
    id: 'gfg-2026', href: '/gamesforgood', year: 2026, tone: 'teal', img: `${I}gg-cricket.webp`, pos: '50% 60%',
    en: {
      title: 'Games for Good', date: '5 and 12 December 2026', place: 'Pune',
      line: 'Six companies played badminton and box cricket for health and education in our villages.',
      stats: [['6', 'companies'], ['24', 'badminton teams'], ['9', 'cricket matches']],
      alt: 'Zentrum Titans with the box cricket trophy', btn: 'See the champions',
    },
    mr: {
      title: 'Games for Good', date: '5 आणि 12 डिसेंबर 2026', place: 'पुणे',
      line: 'गावांच्या आरोग्यासाठी आणि शिक्षणासाठी सहा कंपन्या बॅडमिंटन आणि बॉक्स क्रिकेट खेळल्या.',
      stats: [['6', 'कंपन्या'], ['24', 'बॅडमिंटन संघ'], ['9', 'क्रिकेट सामने']],
      alt: 'बॉक्स क्रिकेटच्या ट्रॉफीसोबत झेंट्रम टायटन्स', btn: 'विजेत्यांना भेटा',
    },
  },
  {
    id: 'rojgar-2026', href: '/rojgarmelava', year: 2026, tone: 'orange', img: `${I}rm-team.webp`, pos: '50% 40%',
    en: {
      title: 'Rojgar Melava', date: '29 September 2026', place: 'Dawadi',
      line: 'Companies came to the village and interviewed young people face to face.',
      stats: [['23', 'companies'], ['1,800+', 'interviews'], ['150+', 'selected']],
      alt: 'The Rojgar Melava volunteers together on the stage', btn: 'See how the day went',
    },
    mr: {
      title: 'रोजगार मेळावा', date: '29 सप्टेंबर 2026', place: 'दावडी',
      line: 'कंपन्या गावात आल्या आणि तरुणांच्या समोरासमोर मुलाखती घेतल्या.',
      stats: [['23', 'कंपन्या'], ['1,800+', 'मुलाखती'], ['150+', 'जणांची निवड']],
      alt: 'रोजगार मेळाव्याचे स्वयंसेवक मंचावर एकत्र', btn: 'तो दिवस कसा होता ते पाहा',
    },
  },
]

const hi = (t) => `<span class="text-orange">${t}</span>`
export const ACT_TEXT = {
  en: {
    nav: 'Activities', docTitle: 'Activities | Ramsukrut Kalyan Foundation',
    h1: `The days that ${hi('bring\u00a0us\u00a0together')}`,
    lead: 'Job fairs, sports days and more. Pick an event to see its story, photos and results.',
    more: 'More activities', all: 'See all activities',
    ctaTitle: 'Want to be part of the next\u00a0one?', ctaSub: 'Come as a volunteer, a company or a partner. We will plan it together.',
    ctaBtn: 'Get involved', ctaBtn2: 'Talk to us',
  },
  mr: {
    nav: 'उपक्रम', docTitle: 'उपक्रम | रामसुकृत कल्याण फाउंडेशन',
    h1: `आपल्याला ${hi('एकत्र\u00a0आणणारे')} दिवस`,
    lead: 'रोजगार मेळावा, खेळांचे दिवस आणि बरंच काही. उपक्रम निवडा आणि त्याची गोष्ट, फोटो आणि निकाल पाहा.',
    more: 'आणखी उपक्रम', all: 'सगळे उपक्रम पाहा',
    ctaTitle: 'पुढच्या उपक्रमात सहभागी व्हायचंय?', ctaSub: 'स्वयंसेवक, कंपनी किंवा भागीदार म्हणून या. आपण मिळून ठरवू.',
    ctaBtn: 'सहभागी व्हा', ctaBtn2: 'आमच्याशी बोला',
  },
}
