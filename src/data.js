/* ==================================================================
   EDIT HERE — every detail on the site lives in this file.
   Leave time / venue / map as '' and the page shows "to be confirmed".
   map: paste a Google Maps share link, e.g. https://maps.app.goo.gl/...
   ================================================================== */

export const COUPLE = {
  one: 'Isha',
  two: 'Aman',
  hashtag: '#IAMinlove',
  instagram: 'https://www.instagram.com/iaminlove2601/',
  instagramHandle: '@iaminlove2601',
  start: [2027, 0, 24], // year, month (0 = January), day
  end: [2027, 0, 26],
  rsvpUrl: '', // paste the RSVP form link here to replace the preview form
};

export const TRAVEL = {
  arriveBy: '12:00 PM',
  arriveDay: 'Sunday, 24 January',
  city: 'Siliguri',
  drive: 'About 1 hour',
  checkIn: '1:00 PM',
  hotel: 'Hotel Mechi Crown',
  hotelPlace: 'Mechinagar, Nepal',
  hotelMap: '',
  borderHours: '6:30 AM to 7:30 PM',
  documents: ['Voter ID card', 'Passport', 'Birth certificate'],
  notAccepted: 'Aadhaar card is not accepted as a travel document',
  weather: { low: 10, high: 25 },
};

/*  Each function card.
    palette.bg     the deep stage colour the whole section fades to
    palette.accent highlight colour for the theme name and details
    palette.glow   soft light behind the card
    particles      petals | sparkles | fireflies
    art            an image in /public/img, or 'haldi' for the drawn artwork  */
export const FUNCTIONS = [
  {
    id: 'haldi',
    day: 1, date: 'Sunday, 24 January',
    name: 'Haldi',
    theme: '',
    about: 'Turmeric, marigolds and a lot of laughter, as family bless the couple before the big days.',
    time: '', venue: '', map: '',
    dress: null, // the couple's dress note is on its way
    palette: { bg: '#3b2405', accent: '#f6bd3a', glow: '#f08a1c', ink: '#fff3dc' },
    particles: { type: 'petals', colors: ['#f6a821', '#f8c440', '#ee7f1a'] },
    art: 'haldi',
  },
  {
    id: 'welcome-dinner',
    day: 1, date: 'Sunday, 24 January',
    name: 'Welcome Dinner',
    theme: '',
    about: 'Our first evening together. Settle in, find your people and raise a glass.',
    time: '', venue: '', map: '',
    dress: null,
    palette: { bg: '#12261d', accent: '#e8c77e', glow: '#6c8f4a', ink: '#f6efdf' },
    particles: { type: 'fireflies', colors: ['#ffd98a', '#fff1c2'] },
    art: 'welcome-dinner',
  },
  {
    id: 'mayra',
    day: 2, date: 'Monday, 25 January',
    name: 'Mayra',
    theme: 'Mama Tharo Mayro',
    about: 'The maternal family arrives with gifts and blessings, in the brightest colours we own.',
    time: '', venue: '', map: '',
    dress: {
      women: 'Lehengas, sarees, suits',
      men: 'Traditional ethnic wear, kurta pyjama',
      mood: 'Vibrant colours',
      colors: ['#d6285a', '#ef6f9b', '#ee7a3a', '#f2a93b'],
    },
    palette: { bg: '#4a0a2b', accent: '#ff86ad', glow: '#d6285a', ink: '#fff0f3' },
    particles: { type: 'petals', colors: ['#ef6f9b', '#f7a8c2', '#d6285a', '#f2a93b'] },
    art: 'mayra',
  },
  {
    id: 'sangeet',
    day: 2, date: 'Monday, 25 January, evening',
    name: 'Sangeet',
    theme: 'Jhoom Barabar Jhoom',
    about: 'Disco balls, performances and the dance floor until our feet give up.',
    note: 'The wardrobe planner pairs a Tilak with the Sangeet. Its time will be added once confirmed.',
    time: '', venue: '', map: '',
    dress: {
      women: 'Gowns, sarees, lehengas',
      men: 'Stylish blazers, Indo-Western outfits',
      mood: 'Classy & glamorous',
      colors: ['#1f2350', '#5b3b8c', '#c9a24a', '#e3d4b4'],
    },
    palette: { bg: '#0c1130', accent: '#e2c06a', glow: '#5b3b8c', ink: '#f4eee2' },
    particles: { type: 'sparkles', colors: ['#f1d37f', '#fff4cf', '#c9a24a'] },
    art: 'sangeet',
  },
  {
    id: 'varmala',
    day: 3, date: 'Tuesday, 26 January',
    name: 'Varmala',
    theme: 'Band Baaja Baraat',
    about: 'The baraat dances in, garlands are exchanged, and Isha and Aman are married.',
    time: '', venue: '', map: '',
    dress: {
      women: 'Sarees, lehengas, ethnic suits',
      men: 'Bandhgalas, bundis',
      mood: 'Traditional attire',
      colors: ['#b8435f', '#e79aac', '#f0b98e', '#ece0cb'],
    },
    palette: { bg: '#420b14', accent: '#f2a7b6', glow: '#a3162b', ink: '#fff1ec' },
    particles: { type: 'petals', colors: ['#c21f3a', '#e8798f', '#f2b7c2'] },
    art: 'varmala',
    artPosition: '50% 100%',
  },
  {
    id: 'reception',
    day: 3, date: 'Tuesday, 26 January, evening',
    name: 'Reception',
    theme: 'Band Baaja Baraat',
    about: 'Dinner under the chandeliers to toast the newlyweds, and one last dance.',
    time: '', venue: '', map: '',
    dress: {
      women: 'Sarees, lehengas, ethnic suits',
      men: 'Bandhgalas, bundis',
      mood: 'Traditional attire',
      colors: ['#b8435f', '#e79aac', '#f0b98e', '#ece0cb'],
    },
    palette: { bg: '#2b0912', accent: '#ecd09a', glow: '#7a1a2a', ink: '#fbf1e4' },
    particles: { type: 'sparkles', colors: ['#f3dcaa', '#fff6de', '#e8b9a0'] },
    art: 'varmala',
    artPosition: '50% 100%',
    artVariant: 'evening', // same planner art as Varmala, mirrored and lit for the night
  },
];

export const DAY_NAMES = { 1: 'Day one', 2: 'Day two', 3: 'Day three' };

export const MOMENTS = [
  { src: 'cover', caption: 'Little closer to forever' },
  { src: '3w5a9840', caption: 'Sparklers by the sea' },
  { src: '3w5a9954', caption: 'Out on the water' },
  { video: 'boat', poster: 'boat-poster', caption: 'Two months to go' },
  { src: 'img_0100', caption: 'Swept off her feet' },
  { src: 'img_0179', caption: 'The question' },
  { src: 'img_0163', caption: 'Red on the deck' },
  { src: 'fifty-days', caption: 'Fifty days to go', width: 682 },
  { src: 'img_0255', caption: 'Painted walls' },
  { src: 'img_0271', caption: 'Through the old quarter' },
  { src: 'img_0281', caption: 'Folk & friends' },
  { src: 'img_0290', caption: 'Pink lane walk' },
];
