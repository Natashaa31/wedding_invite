/* ==================================================================
   EDIT HERE — every detail on the site lives in this file.
   Leave time / venue / map as '' and the page shows "to be confirmed".
   map: paste a Google Maps share link, e.g. https://maps.app.goo.gl/...
   ================================================================== */

export const COUPLE = {
  one: 'Isha',
  two: 'Aman',
  dates: '24–26 January 2027',
  hashtag: '#IAMinlove',
  instagram: 'https://www.instagram.com/iaminlove2601/',
  instagramHandle: '@iaminlove2601',
  start: [2027, 0, 24], // year, month (0 = January), day
  end: [2027, 0, 26],
  portrait: 'img_0255', // the photo revealed on the first scroll (from artifacts/photos)
  portraitFocus: '50% 30%',
};

/* ---------- The palace garden behind the invitation ----------
   Photographic garden, in two crops:
     artifacts/garden.jpg       portrait, used on phones and tall screens
     artifacts/garden-wide.jpg  landscape, used on desktop and wide screens
   (.png or .webp work too). `npm run dev` turns them into img/garden-*.webp.
   Set ready: true once the clean files are in place. Until then the drawn garden shows.
   If you only have one crop, delete the other entry and it is used everywhere.

   Every box below is in percent of that image:
     arch   the carved opening the invitation's arch dissolves into (spring/lobes shape its scallops)
     pool   the water; ripples never leave it. clip trims the box to the pool's shape
     title  where the names and dates sit (centre point)
     keep   the part that must always stay on screen (arch down to the pool)  */
export const GARDEN = {
  ready: true,
  alt: 'A sunlit palace garden seen through a carved sandstone arch: pillars in the foreground, a long reflecting pool, cypress trees and domed pavilions in the distance',
  images: [
    {
      file: 'garden', ratio: 756 / 1344,
      arch: { left: 21.8, top: 25.7, width: 56.5, height: 45, spring: .37, lobes: 5 },
      pool: { left: 31.3, top: 56, width: 37.5, height: 5, clip: 'polygon(27% 0, 73% 0, 73% 40%, 100% 42%, 100% 100%, 0 100%, 0 42%, 27% 40%)' },
      title: { x: 50.3, y: 33.5 },
      keep: { left: 21.8, top: 24, width: 56.5, height: 41 },
    },
    {
      file: 'garden-wide', ratio: 1344 / 756,
      arch: { left: 27.5, top: 16.1, width: 45.4, height: 75.2, spring: .4, lobes: 6 },
      pool: { left: 41.5, top: 58.1, width: 17.8, height: 9.7, clip: 'polygon(29.8% 0, 66.9% 0, 100% 100%, 0 100%)' },
      title: { x: 50, y: 27 },
      keep: { left: 27, top: 14, width: 46, height: 58 },
    },
  ],
  // the drawn stand-in: its water, in percent of the drawing
  drawnPool: { left: 38.19, top: 60, width: 23.61, height: 23.33, clip: 'polygon(31.9% 0, 68.1% 0, 100% 100%, 0 100%)' },
};

export const TRAVEL = {
  arriveBy: '12:00 PM',
  arriveDay: 'Sunday, 24 January',
  city: 'Siliguri',
  drive: 'About 1 hour',
  checkIn: '1:00 PM',
  hotel: 'Hotel Mechi Crown',
  hotelPlace: 'Mechinagar, Nepal',
  hotelMap: 'https://www.google.com/maps/place/Hotel+Mechi+Crown/@26.6612205,88.1103187,1016m/data=!3m2!1e3!4b1!4m9!3m8!1s0x39e5b3bf417998d1:0xec636da0a84115e5!5m2!4m1!1i2!8m2!3d26.6612205!4d88.1103187!16s%2Fg%2F11dyx70r6x',
  hotelCoords: [26.6612205, 88.1103187],
  borderHours: '6:30 AM to 7:30 PM',
  documents: ['Voter ID card', 'Passport', 'Birth certificate'],
  notAccepted: 'Aadhaar card is not accepted as a travel document',
  weather: { low: 10, high: 25 },
};

/*  Each celebration card.
    palette.wash   the pastel the card and the section tint take on
    palette.deep   a darker shade of that pastel, used for readable accents
    art            an illustration in /public/img (from artifacts/art)
    time           a string, or a list of strings for a function with more than one start time
    dress          null shows "dress note on its way"  */
export const FUNCTIONS = [
  {
    id: 'rang-lageya',
    day: 1, date: 'Sunday, 24 January',
    name: 'Carnival & Haldi',
    theme: 'Rang Lageya',
    about: 'A pastel poolside carnival: haldi, games and music as family bless the couple before the big days.',
    time: '1:00 PM onwards', venue: 'Poolside', map: '',
    dress: {
      theme: 'Florals & Pastels',
      women: 'Indo-Western dresses, suits',
      men: 'Shirts, kurtas',
      mood: 'Florals & pastels',
      colors: ['#fe98bf', '#fae0fb', '#cefdd3', '#cdebfa'], // sampled from the final wardrobe planner
    },
    palette: { wash: '#f6d9dd', deep: '#86476f' },
    art: 'haldi',
    artPosition: '50% 70%',
  },
  {
    id: 'welcome-dinner',
    day: 1, date: 'Sunday, 24 January, evening',
    name: 'Welcome Dinner',
    theme: 'Disco Deewane',
    about: 'Our first evening together. Settle in, find your people and raise a glass.',
    time: '7:00 PM onwards', venue: 'In front of Sagarmatha Hall', map: '',
    dress: {
      theme: 'Shades of Midnight',
      women: 'Dresses, gowns, western outfits',
      men: 'Shirts, blazers, formals',
      mood: 'Shades of midnight',
      colors: ['#2d0700', '#2b2c5d', '#5f1a2f', '#0c4f47'], // sampled from the final wardrobe planner
    },
    palette: { wash: '#dfe0ee', deep: '#2b2c5d' },
    art: 'welcome-dinner',
  },
  {
    id: 'mayra',
    day: 2, date: 'Monday, 25 January',
    name: 'Mayra',
    theme: 'Mama Tharo Mayro',
    about: 'The maternal family arrives with gifts and blessings, in the brightest colours we own.',
    time: '11:00 AM onwards', venue: 'Front Lawn', map: '',
    dress: {
      women: 'Lehengas, sarees, suits',
      men: 'Traditional ethnic wear, kurta pyjama',
      mood: 'Vibrant colours',
      colors: ['#d6285a', '#ef6f9b', '#ee7a3a', '#f2a93b'],
    },
    palette: { wash: '#fbdcc6', deep: '#a3452e' },
    art: 'mayra',
  },
  {
    id: 'sangeet',
    day: 2, date: 'Monday, 25 January, evening',
    name: 'Sangeet followed by Tilak',
    shortName: 'Sangeet & Tilak',
    theme: 'Jhoom Barabar Jhoom',
    about: 'Performances, disco balls and a packed dance floor, followed by the Tilak.',
    time: '6:00 PM onwards', venue: 'Back Lawn', map: '',
    dress: {
      women: 'Gowns, sarees, lehengas',
      men: 'Stylish blazers, Indo-Western outfits',
      mood: 'Classy & glamorous',
      colors: ['#1f2350', '#5b3b8c', '#c9a24a', '#e3d4b4'],
    },
    palette: { wash: '#e3d8f1', deep: '#5b4387' },
    art: 'sangeet',
  },
  {
    id: 'varmala',
    day: 3, date: 'Tuesday, 26 January',
    name: 'Varmala',
    theme: 'Band Baaja Baraat',
    about: 'The baraat dances in, and then the garlands are exchanged.',
    time: ['Baraat at 2:30 PM', 'Varmala at 4:30 PM'], venue: 'Front Lawn', map: '',
    dress: {
      women: 'Sarees, lehengas, ethnic suits',
      men: 'Bandhgalas, bundis',
      mood: 'Traditional attire',
      colors: ['#b8435f', '#e79aac', '#f0b98e', '#ece0cb'],
    },
    palette: { wash: '#f6d5d8', deep: '#983b50' },
    art: 'varmala',
    artPosition: '50% 100%',
  },
  {
    id: 'reception',
    day: 3, date: 'Tuesday, 26 January, evening',
    name: 'Reception & Pheras',
    theme: 'Band Baaja Baraat',
    about: 'An evening to toast the newlyweds, and the pheras: Isha and Aman’s seven rounds around the sacred fire.',
    time: '6:30 PM', venue: 'Front Lawn', map: '',
    dress: {
      women: 'Sarees, lehengas, ethnic suits',
      men: 'Bandhgalas, bundis',
      mood: 'Traditional attire',
      colors: ['#b8435f', '#e79aac', '#f0b98e', '#ece0cb'],
    },
    palette: { wash: '#d8e5f2', deep: '#3d5d84' },
    art: 'varmala',
    artPosition: '50% 100%',
    artVariant: 'evening', // same planner art as Varmala, mirrored and softened for the evening
  },
];

export const DAY_NAMES = { 1: 'Day one', 2: 'Day two', 3: 'Day three' };

/* Moments: the cursor trail (desktop) and the tap-to-reveal gallery (mobile). */
export const MOMENTS = [
  { src: '3w5a9840', caption: 'Sparklers by the sea' },
  { src: '3w5a9954', caption: 'Out on the water' },
  { src: 'img_0100', caption: 'Swept off her feet' },
  { video: 'boat', poster: 'boat-poster', caption: 'Two months to go' },
  { src: 'img_0179', caption: 'The question' },
  { src: 'img_0163', caption: 'Red on the deck' },
  { src: 'cover', caption: 'Little closer to forever' },
  { src: 'fifty-days', caption: 'Fifty days to go', width: 682 },
  { src: 'footer', caption: 'Through the old quarter' }, // the same photo as the footer (artifacts/footer.JPG)
  { src: 'img_0281', caption: 'Folk & friends' },
  { src: 'img_0290', caption: 'Pink lane walk' },
];

/* The #IAMinlove photo hunt, under Moments. Ticks are saved on the guest's device only.
   Changing an id resets that mission for anyone who already ticked it. */
export const HUNT = {
  intro: 'Nine photo missions. Three wedding days. Share your favourites with #IAMinlove.',
  days: [
    {
      date: '24 Jan', events: 'Carnival & Haldi / Welcome Dinner',
      palette: { wash: '#f6d9dd', deep: '#86476f' },
      missions: [
        { id: 'pastel-plot-twist', name: 'The Pastel Plot Twist', text: 'Find three people dressed like scoops of strawberry, pistachio, and blueberry ice cream. Pose together like a triple scoop.' },
        { id: 'haldi-evidence', name: 'Haldi Evidence', text: 'Catch the face someone makes the instant they realise the next dab of haldi is coming for them.' },
        { id: 'royal-family-portrait', name: 'The Royal Family Portrait', text: 'At dinner, get your table to pose like a very serious royal family. One person has to be dramatically offended.' },
      ],
    },
    {
      date: '25 Jan', events: 'Mayra / Sangeet followed by Tilak',
      palette: { wash: '#e3d8f1', deep: '#5b4387' },
      missions: [
        { id: 'mayra-side-eye', name: 'The Mayra Side-Eye', text: 'Spot two relatives having an entire conversation with just one look. Catch the look or get them to recreate it.' },
        { id: 'sangeet-album-cover', name: 'Sangeet Album Cover', text: 'Grab three people, find the best lighting, and pose like you’re about to drop the wedding’s biggest hit.' },
        { id: 'dance-floor-plot-twist', name: 'The Dance Floor Plot Twist', text: 'Catch the person who said “I’m not dancing tonight” doing the most on the dance floor.' },
      ],
    },
    {
      date: '26 Jan', events: 'Baraat / Varmala / Reception & Pheras',
      palette: { wash: '#f6d5d8', deep: '#983b50' },
      missions: [
        { id: 'baraat-formation', name: 'Baraat Formation', text: 'Get three dancers mid-move in the same frame: one pointing at the sky, one doing shoulder moves, and one completely in their own world.' },
        { id: 'varmala-reaction-cam', name: 'Varmala Reaction Cam', text: 'When the garlands go on, turn your camera toward the crowd and catch the person celebrating like India just won a final.' },
        { id: 'one-photo-we-forgot', name: 'The One Photo We Forgot', text: 'At the reception, find someone you’ve spent all weekend with but somehow have zero photos with. Take the most dramatic reunion picture possible.' },
      ],
    },
  ],
};
