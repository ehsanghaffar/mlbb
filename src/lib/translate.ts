// translate text to Farsi with rapid-api deep-translate

export interface TranslateResponse {
  data: TranslatedData;
}

export interface TranslatedData {
  translations: Translations;
}

export interface Translations {
  translatedText: string[];
}

const RAPID_API_KEY = process.env.RAPID_API_KEY;

// Translation cache to avoid redundant API calls
const translationCache = new Map<string, string>();
const LOCAL_STORAGE_KEY = 'translationCache';

/**
 * Initialize and load translation cache from localStorage
 * Safely handles server-side rendering environments
 */
function initializeTranslationCache(): void {
  if (typeof window === 'undefined') return;

  try {
    const storedCache = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (storedCache) {
      const parsedCache: [string, string][] = JSON.parse(storedCache);
      parsedCache.forEach(([key, value]) => translationCache.set(key, value));
    }
  } catch (error) {
    console.error('Error loading translation cache from localStorage:', error);
    localStorage.removeItem(LOCAL_STORAGE_KEY); // Clear corrupted cache
  }
}

/**
 * Persist translation cache to localStorage
 */
function persistTranslationCache(): void {
  if (typeof window === 'undefined') return;

  try {
    const cacheArray = Array.from(translationCache.entries());
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cacheArray));
  } catch (error) {
    console.error('Error persisting translation cache to localStorage:', error);
  }
}

// Initialize cache on module load
initializeTranslationCache();

// Skill translations mapping for optimized translation
const SKILL_TYPE_TRANSLATIONS: Record<string, string> = {
  'Passive': 'منفعل',
  'Active': 'فعال',
  'Ultimate': 'جادوی نهایی',
  'Skill': 'مهارت',
};

export async function translateToFarsi(text: string): Promise<string> {
  // Check cache first
  if (translationCache.has(text)) {
    return translationCache.get(text)!;
  }

  // Check hardcoded mappings for skill types
  if (SKILL_TYPE_TRANSLATIONS[text]) {
    return SKILL_TYPE_TRANSLATIONS[text];
  }

  const url = 'https://deep-translate1.p.rapidapi.com/language/translate/v2';

  const options = {
    method: 'POST' as const,
    headers: {
      'content-type': 'application/json',
      'X-RapidAPI-Key': RAPID_API_KEY!,
      'X-RapidAPI-Host': 'deep-translate1.p.rapidapi.com'
    },
    body: JSON.stringify({
      q: text,
      source: 'en',
      target: 'fa'
    })
  };

  try {
    const response = await fetch(url, options);
    console.log(await response.json());
    const data: TranslateResponse = await response.json();
    const translatedText = data.data.translations.translatedText[0];

    // Cache the translation
    translationCache.set(text, translatedText);
    persistTranslationCache();

    return translatedText;
  } catch (error) {
    console.error('Error translating text:', error);
    return text; // Return original text in case of error
  }
}

/**
 * Translate skill data including name, type, and description
 * Batch translate to optimize API calls
 */
export async function translateSkillData(skillData: {
  skill_name: string;
  skill_type: string;
  skill_description: string;
}): Promise<{
  translated_name: string;
  translated_type: string;
  translated_description: string;
}> {
  // Translate in parallel where possible
  const [translated_name, translated_type, translated_description] = await Promise.all([
    translateToFarsi(skillData.skill_name),
    translateToFarsi(skillData.skill_type),
    translateToFarsi(skillData.skill_description),
  ]);

  return {
    translated_name,
    translated_type,
    translated_description,
  };
}

/**
 * Clear the translation cache (useful for testing or manual cache reset)
 */
export function clearTranslationCache(): void {
  translationCache.clear();
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  }
}