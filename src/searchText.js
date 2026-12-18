// Turning what a visitor typed or said into search words (used by the site search).

// Lower-case, and ignore accents in English text, so "Sree", "sree" and "SREE" all match
export const normalize = text => String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
// Little words that people say but that do not help to find anything ("দর্শনে আসুন" → "দর্শন",
// "where is the clinic" → "clinic"). Only dropped when other words remain.
const FILLER = new Set(('a an the is are of to in on for at me my i we you please show tell find where what when how which ' +
  'want can do does about there here open go see ' +
  'আসুন আসেন আসো দেখুন দেখাও দেখান বলুন বলো করুন করো চাই কোথায় কী কি কখন কেমন কিভাবে কীভাবে আছে আমি আমার আমাকে আমাদের এর একটু দয়া করে ' +
  'कहाँ क्या कब कैसे है हैं मुझे मेरा दिखाओ दिखाइए बताइए बताओ चाहिए का की के में और').split(' ').map(word => normalize(word)))
export function searchWords(query) {
  const all = normalize(query).replace(/[.,!?।॥"“”'‘’():;/-]+/g, ' ').split(/\s+/).filter(Boolean)
  const useful = all.filter(word => !FILLER.has(word))
  return useful.length ? useful : all
}
// A word and its shorter forms without common Bangla, Hindi and English endings, so that
// "দর্শনে" also finds "দর্শন", "মন্দিরের" finds "মন্দির" and "festivals" finds "festival".
const ENDINGS = ['গুলো', 'গুলি', 'দের', 'য়ের', 'ের', 'টির', 'টার', 'টি', 'টা', 'কে', 'তে', 'য়', 'র', 'ে', 'ও', 'ों', 'ें', 'ies', 'es', 's'].map(end => normalize(end))
export function wordForms(word) {
  const forms = [word]
  for (const end of ENDINGS) {
    if (word.endsWith(end) && word.length - end.length >= 2) forms.push(word.slice(0, -end.length))
  }
  return forms
}

