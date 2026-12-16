import { NextResponse } from 'next/server';

const ALLOWED_LANGUAGES = new Set(['uz', 'ru', 'en']);
const MAX_BATCH_SIZE = 60;
const MAX_TEXT_LENGTH = 3500;
const MAX_CACHE_SIZE = 5000;
const CONCURRENCY_LIMIT = 6;

const translationCache = new Map<string, string>();

function setCache(key: string, value: string) {
  if (translationCache.size >= MAX_CACHE_SIZE) {
    const firstKey = translationCache.keys().next().value;
    if (firstKey !== undefined) translationCache.delete(firstKey);
  }
  translationCache.set(key, value);
}

async function translateViaGoogle(text: string, source: string, target: string): Promise<string | null> {
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(source)}&tl=${encodeURIComponent(target)}&dt=t&q=${encodeURIComponent(text)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const payload = await response.json();
    if (!Array.isArray(payload) || !Array.isArray(payload[0])) return null;
    const translated = payload[0]
      .map((segment: unknown) => (Array.isArray(segment) && typeof segment[0] === 'string' ? segment[0] : ''))
      .join('');
    return translated.trim() ? translated : null;
  } catch {
    return null;
  }
}

async function translateViaMyMemory(text: string, source: string, target: string): Promise<string | null> {
  if (text.length > 500) return null;
  const effectiveSource = source === 'auto' ? 'uz' : source;
  if (effectiveSource === target) return text;
  try {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(`${effectiveSource}|${target}`)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(6000),
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const payload = await response.json();
    const translated = payload?.responseData?.translatedText;
    if (typeof translated === 'string' && translated.trim() && payload?.responseStatus === 200) {
      return translated;
    }
    return null;
  } catch {
    return null;
  }
}

async function translateSingle(text: string, source: string, target: string): Promise<{ translated: string; ok: boolean }> {
  const leading = text.match(/^\s*/)?.[0] || '';
  const trailing = text.match(/\s*$/)?.[0] || '';
  const core = text.trim();
  if (!core) return { translated: text, ok: true };

  const cacheKey = `${source}:${target}:${core}`;
  const cached = translationCache.get(cacheKey);
  if (cached !== undefined) {
    return { translated: `${leading}${cached}${trailing}`, ok: true };
  }

  let result = await translateViaGoogle(core, source, target);
  if (!result) {
    result = await translateViaMyMemory(core, source, target);
  }
  if (!result) {
    return { translated: text, ok: false };
  }

  const normalized = result.trim();
  setCache(cacheKey, normalized);
  return { translated: `${leading}${normalized}${trailing}`, ok: true };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const target = typeof body?.target === 'string' ? body.target : '';
    const source = typeof body?.source === 'string' && ALLOWED_LANGUAGES.has(body.source) ? body.source : 'auto';
    const rawTexts = Array.isArray(body?.texts) ? body.texts : [];

    if (!ALLOWED_LANGUAGES.has(target)) {
      return NextResponse.json({ error: 'Noto‘g‘ri til tanlandi.' }, { status: 400 });
    }

    const filteredTexts: string[] = rawTexts
      .filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item: string) => item.slice(0, MAX_TEXT_LENGTH));
    const uniqueTexts: string[] = Array.from(new Set<string>(filteredTexts)).slice(0, MAX_BATCH_SIZE);

    const translations: Record<string, string> = {};
    let index = 0;

    async function worker() {
      while (index < uniqueTexts.length) {
        const currentIndex = index++;
        const text = uniqueTexts[currentIndex];
        const { translated, ok } = await translateSingle(text, source, target);
        if (ok) {
          translations[text] = translated;
        }
      }
    }

    await Promise.all(
      Array.from({ length: Math.min(CONCURRENCY_LIMIT, uniqueTexts.length) }, () => worker()),
    );

    return NextResponse.json({ translations });
  } catch {
    return NextResponse.json({ translations: {} }, { status: 200 });
  }
}
