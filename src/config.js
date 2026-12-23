// ---- Edit this file to update contact details and work samples ----

// WhatsApp: put the number with country code, digits only, e.g. '8801XXXXXXXXX'.
// While it is empty, WhatsApp buttons show a short "coming soon" note instead.
export const WHATSAPP = '';

// Web3Forms access key: contact form messages are delivered to avnikdigital@gmail.com.
// This key is meant to be public (it only lets people send to that inbox).
// Change the key at web3forms.com. Leave it empty to fall back to the visitor's email app / WhatsApp.
export const WEB3FORMS_KEY = '7599e7f4-3e27-4094-a1a8-7be562328aa4';

// Work cards. The first 6 sit in the "Every ad needs a place to land" wheel;
// clicking one plays its video in a pop-up player.
//
// Videos live in /public/work/, one file per card, named after the topic:
//   product-ad.mp4, before-after-edit.mp4, ai-story-video.mp4,
//   landing-page.mp4, skincare-reel.mp4, food-promo.mp4
// To swap in a finished video, export it as MP4 (H.264, 1280x720 or smaller keeps it light)
// and save it over the file with the same name. No code change needed.
// A new topic: add the file, then add a line below with its name in `video`.
//
//   thumb: '/work/product-ad.jpg'  (optional cover image, portrait 3:4; empty shows the placeholder art)
export const WORK = [
  { en: 'Product ad', bn: 'প্রোডাক্ট অ্যাড', len: '30s', hue: 262, thumb: '', video: '/work/product-ad.mp4' },
  { en: 'Before / after edit', bn: 'আগে / পরে এডিট', len: '45s', hue: 228, thumb: '', video: '/work/before-after-edit.mp4' },
  { en: 'AI story video', bn: 'এআই স্টোরি ভিডিও', len: '60s', hue: 290, thumb: '', video: '/work/ai-story-video.mp4' },
  { en: 'Landing page', bn: 'ল্যান্ডিং পেজ', len: 'Web', hue: 210, thumb: '', video: '/work/landing-page.mp4' },
  { en: 'Skincare reel', bn: 'স্কিনকেয়ার রিল', len: '15s', hue: 318, thumb: '', video: '/work/skincare-reel.mp4' },
  { en: 'Food promo', bn: 'খাবারের প্রোমো', len: '20s', hue: 250, thumb: '', video: '/work/food-promo.mp4' },
  { en: 'Fashion ad', bn: 'ফ্যাশন অ্যাড', len: '25s', hue: 276, thumb: '', video: '' },
  { en: 'Launch teaser', bn: 'লঞ্চ টিজার', len: '15s', hue: 240, thumb: '', video: '' },
];

// ---- Services ----
// Each entry becomes a card in "What we make" and an option in the contact form.
// To add a service, copy one block, change the text, and pick an icon:
//   megaphone, film, layout, camera, palette, code, chart, sparkles, phone
// `hue` (0-360) sets the colour of the icon tile. Order here = order on the page.
export const SERVICES = [
  {
    id: 'ad-content', icon: 'megaphone', hue: 262,
    en: {
      title: 'Ad content',
      desc: 'Short ads for Facebook, Instagram and TikTok, scripted around one clear reason to buy.',
      items: ['Facebook and Instagram ads', 'Reels and TikTok', 'Scriptwriting', 'AI video'],
    },
    bn: {
      title: 'অ্যাড কনটেন্ট',
      desc: 'ফেসবুক, ইনস্টাগ্রাম আর টিকটকের জন্য ছোট অ্যাড, কেনার একটা পরিষ্কার কারণ ঘিরে স্ক্রিপ্ট করা।',
      items: ['ফেসবুক ও ইনস্টাগ্রাম অ্যাড', 'রিলস ও টিকটক', 'স্ক্রিপ্ট লেখা', 'এআই ভিডিও'],
    },
  },
  {
    id: 'video-editing', icon: 'film', hue: 228,
    en: {
      title: 'Video editing',
      desc: 'Send raw footage. We cut, color, caption and add sound so people keep watching past the first three seconds.',
      items: ['Cutting and pacing', 'Color grading', 'Captions and subtitles', 'Sound design'],
    },
    bn: {
      title: 'ভিডিও এডিটিং',
      desc: 'কাঁচা ফুটেজ পাঠান। আমরা কাট, কালার, ক্যাপশন আর সাউন্ড দিয়ে সাজাই, যাতে প্রথম তিন সেকেন্ডের পরেও মানুষ দেখতে থাকে।',
      items: ['কাট ও পেসিং', 'কালার গ্রেডিং', 'ক্যাপশন ও সাবটাইটেল', 'সাউন্ড ডিজাইন'],
    },
  },
  {
    id: 'landing-pages', icon: 'layout', hue: 198,
    en: {
      title: 'Landing pages',
      desc: 'A fast one-page site with your offer, proof and an order or WhatsApp button, built to match your ad.',
      items: ['Mobile-first design', 'Order or WhatsApp button', 'Fast loading', 'Pixel and analytics setup'],
    },
    bn: {
      title: 'ল্যান্ডিং পেজ',
      desc: 'আপনার অফার, প্রমাণ আর অর্ডার বা WhatsApp বাটনসহ দ্রুত লোড হওয়া এক পেজের সাইট, অ্যাডের সাথে মিলিয়ে বানানো।',
      items: ['মোবাইল-ফার্স্ট ডিজাইন', 'অর্ডার বা WhatsApp বাটন', 'দ্রুত লোড', 'পিক্সেল ও অ্যানালিটিক্স সেটআপ'],
    },
  },
];
