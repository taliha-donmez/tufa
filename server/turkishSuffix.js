const VOWELS = 'aeıioöuüAEIİOÖUÜ';
const HARD_CONSONANTS = 'fstkçşhpFSTKÇŞHP';

function toTurkishLower(str) {
  return String(str || '')
    .replace(/I\u0307/g, 'i')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'ı')
    .toLocaleLowerCase('tr-TR');
}

function getLastVowel(word) {
  const lower = toTurkishLower(word);
  for (let i = lower.length - 1; i >= 0; i--) {
    if (VOWELS.includes(lower[i])) {
      return lower[i];
    }
  }
  return 'e';
}

function getLastLetter(word) {
  const trimmed = String(word || '').trim();
  const lower = toTurkishLower(trimmed);
  for (let i = lower.length - 1; i >= 0; i--) {
    if (/[a-zçğıöşü]/.test(lower[i])) {
      return lower[i];
    }
  }
  return '';
}

function fourWayVowel(lastVowel) {
  if (lastVowel === 'a' || lastVowel === 'ı') return 'ı';
  if (lastVowel === 'e' || lastVowel === 'i') return 'i';
  if (lastVowel === 'o' || lastVowel === 'u') return 'u';
  if (lastVowel === 'ö' || lastVowel === 'ü') return 'ü';
  return 'i';
}

function twoWayVowel(lastVowel) {
  if ('aıou'.includes(lastVowel)) return 'a';
  return 'e';
}

function endsWithVowel(word) {
  const last = getLastLetter(word);
  return last !== '' && VOWELS.includes(last);
}

function endsWithHardConsonant(word) {
  const last = getLastLetter(word);
  return last !== '' && HARD_CONSONANTS.includes(last);
}

/**
 * Formats a Turkish question template by replacing player name tokens
 * with proper Turkish apostrophe suffixes.
 *
 * Supported tokens:
 *  {NAME}     -> Ahmet
 *  {NAME_IN}  -> Ahmet'in / Ayşe'nin / Burak'ın / Umut'un / Öykü'nün
 *  {NAME_A}   -> Ahmet'e  / Ayşe'ye  / Burak'a  / Arda'ya
 *  {NAME_I}   -> Ahmet'i  / Ayşe'yi  / Burak'ı  / Arda'yı
 *  {NAME_DA}  -> Ahmet'te / Ayşe'de  / Burak'ta / Arda'da
 *  {NAME_DAN} -> Ahmet'ten/ Ayşe'den / Burak'tan/ Arda'dan
 *  {NAME_LA}  -> Ahmet'le / Ayşe'yle / Burak'la / Arda'yla
 */
function formatQuestion(template, rawName) {
  const name = String(rawName || 'Oyuncu').trim() || 'Oyuncu';
  const lastVowel = getLastVowel(name);
  const v4 = fourWayVowel(lastVowel);
  const v2 = twoWayVowel(lastVowel);
  const vowelEnd = endsWithVowel(name);
  const hardEnd = endsWithHardConsonant(name);

  const forms = {
    '{NAME}': name,
    '{NAME_IN}': `${name}'${vowelEnd ? 'n' : ''}${v4}n`,
    '{NAME_A}': `${name}'${vowelEnd ? 'y' : ''}${v2}`,
    '{NAME_I}': `${name}'${vowelEnd ? 'y' : ''}${v4}`,
    '{NAME_DA}': `${name}'${hardEnd ? 't' : 'd'}${v2}`,
    '{NAME_DAN}': `${name}'${hardEnd ? 't' : 'd'}${v2}n`,
    '{NAME_LA}': `${name}'${vowelEnd ? 'y' : ''}l${v2}`,
  };

  let result = template;
  for (const [token, value] of Object.entries(forms)) {
    result = result.split(token).join(value);
  }
  return result;
}

/**
 * Normalizes Turkish answers for collision detection so
 * "İskender Kebap!", "ıskender kebap", "mantı" and "manti" all match.
 */
function normalizeAnswer(text) {
  return toTurkishLower(text)
    .normalize('NFKC')
    .replace(/ı/g, 'i')
    .replace(/ğ/g, 'g')
    .replace(/ş/g, 's')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/['’"`.,!?;:()\[\]{}\-_\/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

module.exports = {
  toTurkishLower,
  formatQuestion,
  normalizeAnswer,
};
