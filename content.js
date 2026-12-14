/* Edit wedding information, family contacts, photographs, and optional music here.
   Unknown facts stay null. No guest information is stored or sent by this site. */
window.WEDDING = {
  locale: 'hi-IN-u-nu-latn',
  numberLocale: 'hi-IN-u-nu-latn',
  couple: {bride: 'हिमांशी', groom: 'शुभम', city: 'देहरादून, उत्तराखंड'},
  families: {
    groom: {name: 'शुभम', label: 'शुभम के समारोह', contacts: ['+919634387491', '+919760182277'], members: [{name: 'श्रीमती मंजुश्री भंडारी', relationship: 'माता'}, {name: 'श्री रविंद्र सिंह भंडारी', relationship: 'पिता'}]},
    bride: {name: 'हिमांशी', label: 'हिमांशी के समारोह', contacts: ['+917351415376', '+917895663687'], members: [{name: 'श्रीमती वीना राणा', relationship: 'माता'}, {name: 'श्री राजेंद्र सिंह राणा', relationship: 'पिता'}]}
  },
  // Use international digits only, e.g. a confirmed Indian number prefixed with 91.
  // Confirmed family numbers only. Individual names/relationships have not been supplied.
  music: {src: 'assets/Sajna%20-Darshan%20Raval%20%28Audio%20Song%29%20%23DD.mp3', title: 'सजना', enabled: true, volume: 0.4, source: 'user-provided', licence: null},
  motion: {introDuration: 4800, ambient: true, leafDuration: 12000, boatBobDuration: 5000, petalDuration: 17000, rippleDuration: 2600, scratchThreshold: 0.40, scratchBrush: 34},
  // Confirmed bride-side home address, shared by the couple on 13 November 2026.
  homeVenue: {name: 'हिमांशी का निवास', shortLabel: 'हिमांशी का निवास, जोगीवाला', address: 'गली नंबर 11, इंद्रप्रस्थ कॉलोनी, 6 नंबर पुलिया के पास', city: 'जोगीवाला, देहरादून', mapsQuery: 'Lane No 11, Indraprastha Colony, near 6 Number Puliya, Jogiwala, Dehradun', isHome: true},
  groomHomeVenue: {name: 'भंडारी निवास', shortLabel: 'भंडारी निवास, हर्रावाला', address: 'सिद्धपुरम, गली नंबर 3, हर्रावाला', city: 'देहरादून, उत्तराखंड', mapsUrl: 'https://maps.app.goo.gl/T5PzBUmyjkBatVS26', isHome: true},
  // Original decorative miniatures; these illustrate the functions, not the actual venues.
  eventArtwork: {
    satsang: {src: 'assets/events/chapters/satsang.webp', width: 520, height: 650, alt: 'ग्रंथ, दीप और गेंदे की माला से सजे शांत सत्संग स्थल का खुला जलरंग चित्र'},
    mehendi: {src: 'assets/events/chapters/cocktail.webp', width: 960, height: 640, alt: 'शाम के बगीचे में लालटेनों, सुनहरी रोशनी और मेहंदी की सजावट का चौड़ा जलरंग चित्र'},
    vidaai: {src: 'assets/events/chapters/vidaai.webp', width: 560, height: 373, alt: 'चाँदनी में डोली, लालटेन और पहाड़ी रास्ते पर विदाई का शांत जलरंग चित्र'},
    keertan: {src: 'assets/events/chapters/keertan.webp', width: 520, height: 650, alt: 'हारमोनियम, तबले, मंजीरे और दीप के साथ कीर्तन का जलरंग चित्र'},
    cocktail: {src: 'assets/events/chapters/cocktail.webp', width: 960, height: 640, alt: 'शाम के बगीचे में लालटेनों, सुनहरी रोशनी और मेहंदी की सजावट का चौड़ा जलरंग चित्र'},
    haldi: {src: 'assets/events/chapters/haldi.webp', width: 860, height: 573, alt: 'पीले फूलों, लटकती गेंदे की मालाओं और पीतल के कटोरों से सजी हल्दी का जलरंग चित्र'},
    baraat: {src: 'assets/events/chapters/baraat.webp', width: 1080, height: 720, alt: 'सजे हुए घोड़े, छत्र, ढोल और शाम की रोशनी के साथ चलती बारात का चौड़ा जलरंग चित्र'},
    welcome: {src: 'assets/events/chapters/welcome.webp', width: 560, height: 373, alt: 'सुबह की रोशनी में पहाड़ी घर के द्वार और आरती की थाली का जलरंग चित्र'},
    sangeet: {src: 'assets/events/chapters/sangeet.webp', width: 900, height: 595, alt: 'ढोलक, चूड़ियों और रंगीन दुपट्टों से सजे महिला संगीत का जलरंग चित्र'},
    feast: {src: 'assets/events/chapters/feast.webp', width: 900, height: 619, alt: 'पीतल के भोजन पात्रों, थाली और लालटेनों से सजे प्रीतिभोज का जलरंग चित्र'},
    snan: {src: 'assets/events/chapters/mangal-snan.webp', width: 900, height: 600, alt: 'पीतल के कलश, लोटे और फूलों से सजे मंगल स्नान का जलरंग चित्र'},
    wedding: {src: 'assets/events/chapters/wedding.webp', width: 1200, height: 800, alt: 'मैरून फूलों, सुनहरी छतरी और अग्नि से सजे बड़े विवाह मंडप का जलरंग चित्र'}
  },
  events: [
    // Groom-side programme revised from the printed card on 14 December 2026.
    // Flexible welcome labels describe availability, not exact clock times.
    {id: 'groom-guest-welcome', side: 'groom', type: 'welcome', title: 'अतिथि सत्कार', date: '2027-02-08', time: null, timeLabel: 'हर पल', flexibleTime: true, venueKey: 'groomHomeVenue', description: 'भंडारी निवास में आपका स्वागत है।', timelineDescription: null, dressCode: null},
    {id: 'groom-sangeet', side: 'groom', type: 'sangeet', title: 'महिला संगीत', date: '2027-02-08', time: '14:00', venueKey: 'groomHomeVenue', description: 'घर पर महिला संगीत।', timelineDescription: null, dressCode: null},
    {id: 'groom-guest-arrival', side: 'groom', type: 'welcome', title: 'अतिथि स्वागत', date: '2027-02-09', time: null, timeLabel: 'आपके आगमन पर', flexibleTime: true, venueKey: 'groomHomeVenue', description: 'आपके आगमन पर भंडारी निवास में स्वागत।', timelineDescription: null, dressCode: null},
    // Retain this existing internal ID so saved event references remain valid.
    {id: 'groom-cocktail', side: 'groom', type: 'mehendi', title: 'मेहंदी', date: '2027-02-09', time: '19:00', venueKey: 'groomHomeVenue', description: 'घर पर मेहंदी की शाम।', timelineDescription: null, dressCode: null},
    {id: 'groom-feast', side: 'groom', type: 'feast', title: 'प्रीतिभोज', date: '2027-02-09', time: '20:00', venueKey: 'groomHomeVenue', description: 'भंडारी निवास में प्रीतिभोज में शामिल हों।', timelineDescription: null, dressCode: null},
    {id: 'groom-haldi', side: 'groom', type: 'haldi', title: 'गणेश पूजन / हल्दी हाथ', date: '2027-02-10', time: '09:00', venueKey: 'groomHomeVenue', description: 'घर पर गणेश पूजन और हल्दी हाथ की रस्म।', timelineDescription: null, dressCode: null},
    {id: 'groom-snan', side: 'groom', type: 'snan', title: 'मंगल स्नान', date: '2027-02-10', time: '10:00', venueKey: 'groomHomeVenue', description: 'घर पर मंगल स्नान।', timelineDescription: null, dressCode: null},
    {id: 'groom-baraat', side: 'groom', type: 'baraat', title: 'बारात प्रस्थान', date: '2027-02-10', time: '18:00', venueKey: 'groomHomeVenue', description: 'भंडारी निवास से शिवप्रिया फार्म्स के लिए बारात का प्रस्थान।', timelineDescription: null, dressCode: null},
    {id: 'groom-welcome', side: 'groom', type: 'welcome', title: 'वर-वधू गृह प्रवेश', date: '2027-02-11', time: '08:00', venueKey: 'groomHomeVenue', description: 'भंडारी निवास में वर-वधू का गृह प्रवेश।', timelineDescription: null, dressCode: null},
    {id: 'bride-satsang', side: 'bride', type: 'satsang', title: 'सत्संग', date: '2027-02-08', time: '11:00', venueKey: 'homeVenue', description: 'घर पर सत्संग में आपका स्वागत है।', timelineDescription: null, dressCode: null},
    {id: 'bride-keertan', side: 'bride', type: 'keertan', title: 'कीर्तन', date: '2027-02-08', time: '14:00', venueKey: 'homeVenue', description: 'घर पर भजन और कीर्तन।', timelineDescription: null, dressCode: null},
    {id: 'bride-mehendi', side: 'bride', type: 'mehendi', title: 'मेहंदी एवं कॉकटेल', date: '2027-02-09', time: '20:00', venue: {name: 'साथी वेडिंग पॉइंट', shortLabel: 'साथी वेडिंग पॉइंट, देहरादून', city: 'देहरादून', address: null, mapsUrl: 'https://share.google/F47hnI9tc7TaGotYH'}, description: 'मेहंदी, संगीत और रात्रि भोज में शामिल हों।', timelineDescription: 'मेहंदी, संगीत और रात्रि भोज।', dressCode: null},
    {id: 'bride-haldi', side: 'bride', type: 'haldi', title: 'हल्दी', date: '2027-02-10', time: '11:00', venueKey: 'homeVenue', description: 'घर पर हल्दी की रस्म।', timelineDescription: null, dressCode: null},
    {id: 'wedding', side: 'shared', type: 'wedding', title: 'हिमांशी संग शुभम — शुभ विवाह', date: '2027-02-10', time: '20:00', timePrefix: 'आगमन: ', ceremonyLabel: 'विवाह संस्कार: शुभलग्नानुसार', venue: {name: 'शिवप्रिया फार्म्स', city: 'देहरादून', address: 'गुलरघाटी रोड, मानव विहार, बालावाला', mapsQuery: 'Shivpriya Farms, Gularghati Road, Manav Vihar, Balawala, Dehradun'}, description: 'शुभ विवाह में आप सपरिवार सादर आमंत्रित हैं। आगमन रात्रि 8:00 बजे। विवाह संस्कार शुभलग्नानुसार।', timelineDescription: null, dressCode: null},
    // The poetic timing is intentional: do not invent an exact date/hour for vidaai.
    {id: 'bride-vidaai', side: 'bride', type: 'vidaai', title: 'विदाई', date: null, dateLabel: 'विवाह के बाद', time: null, timeLabel: 'तारों की छाँव में', after: 'wedding', venueKey: 'homeVenue', description: 'हिमांशी के निवास से विदाई।', timelineDescription: null, dressCode: null}
  ],
  story: {
    heading: 'हमारी कुछ यादें',
    paragraphs: ['कुछ पुराने पल, कुछ नई यादें—और अब एक नया सफ़र।'],
    // Add your confirmed story or milestones here; no dates or personal history are assumed.
  },
  photos: [
    {file: 'WhatsApp Image 2026-11-05 at 20.40.14 (10).jpeg', caption: 'रोशनी के तले', alt: 'जगमगाती लालटेनों के नीचे साथ खड़े हिमांशी और शुभम', position: '50% 35%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.13 (6).jpeg', caption: 'साथ की मुस्कान', alt: 'गुब्बारों से सजे कैफ़े में शुभम के कंधे पर सिर रखे मुस्कुराती हिमांशी', position: '50% 40%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.13 (5).jpeg', caption: 'धूप में साथ', alt: 'पहाड़ियों और पेड़ों के बीच धूप में हिमांशी और शुभम की सेल्फ़ी', position: '50% 35%'},
    {file: 'photo_1_1777723778494.jpg', caption: 'थोड़ी मस्ती', alt: 'फूल और दिल के आकार वाले रंगीन चश्मे पहने हँसते हिमांशी और शुभम', position: '50% 40%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.13 (12).jpeg', caption: 'पहाड़ों की हवा', alt: 'धूप भरे दिन साथ की एक पहाड़ी यात्रा', position: '50% 50%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.14 (5).jpeg', caption: 'एक जगमगाती शाम', alt: 'झिलमिल रोशनी के नीचे उत्सव के परिधानों में हिमांशी और शुभम', position: '50% 30%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.13 (24).jpeg', caption: 'उत्सव के रंगों में', alt: 'हरियाली और झिलमिल रोशनी के बीच उत्सव के परिधानों में हिमांशी और शुभम', position: '50% 25%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.14 (11).jpeg', caption: 'एक और नृत्य', alt: 'पहाड़ियों के सामने एक-दूसरे का हाथ थामे हिमांशी और शुभम', position: '50% 65%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.13 (15).jpeg', caption: 'थोड़ा रोमांच', alt: 'सुरक्षा जैकेट पहने पानी पर साथ बैठे हिमांशी और शुभम', position: '50% 50%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.13 (18).jpeg', caption: 'खुशियों के पड़ाव', alt: 'दीक्षांत समारोह की टोपी और पटका पहने साथ खुशियाँ मनाते हुए', position: '50% 50%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.14 (7).jpeg', caption: 'खिले-खिले दिन', alt: 'धूप और फूलों से भरी हरियाली के बीच साथ की तस्वीर', position: '50% 40%'},
    {file: 'WhatsApp Image 2026-11-05 at 20.40.14.jpeg', caption: 'रोज़मर्रा का प्यार', alt: 'रंग-बिरंगे दरवाज़े के सामने हँसी-भरी बाँहों में साथ', position: '50% 40%'}
  ]
};

window.WEDDING.events.forEach(event => { if (event.venueKey) event.venue = window.WEDDING[event.venueKey]; });
