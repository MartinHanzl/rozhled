// Čistá logika bez DOM, aby šla testovat v Node.

export const OWN_KIND = 'vlastni';
export const TIMES = [5, 10, 15, 30];
export const MAX_TOPIC = 80;
export const MAX_SUMMARY = 1500;

const KIND_LABELS = {
  cs: { obor: 'Obor', slovo: 'Slovo', spojeni: 'Slovní spojení', zkratka: 'Zkratka', tema: 'Téma' },
  en: { obor: 'Anglický obor', slovo: 'Anglické slovo', spojeni: 'Anglické slovní spojení', zkratka: 'Anglická zkratka', tema: 'Anglické téma' },
};

export const AREA_NAMES = {
  'z ekonomie': 'Ekonomie', 'z byznysu': 'Byznys', 'z informatiky': 'Informatika', 'z fyziky': 'Fyzika',
  'z chemie': 'Chemie', 'z astronomie': 'Astronomie', 'z biologie': 'Biologie', 'z medicíny': 'Medicína',
  'z psychologie': 'Psychologie', 'z filozofie': 'Filozofie', 'z historie': 'Historie', 'z politiky': 'Politika',
  'z práva': 'Právo', 'z geografie': 'Geografie', 'z techniky': 'Technika', 'z matematiky': 'Matematika',
  'z výtvarného umění': 'Výtvarné umění', 'z architektury': 'Architektura', 'z hudby': 'Hudba',
  'z literatury': 'Literatura', 'z filmu a médií': 'Film a média', 'z jazykovědy': 'Jazykověda',
  'z náboženství': 'Náboženství', 'z mytologie': 'Mytologie', 'z gastronomie': 'Gastronomie',
  'ze sportu': 'Sport', 'ze společnosti': 'Společnost',
};

export function describe(topic) {
  if (topic.kind === OWN_KIND) return 'Vlastní téma';
  return `${KIND_LABELS[topic.lang][topic.kind]} ${topic.area}`;
}

/**
 * Vybere náhodné téma; viděná témata vynechá, dokud nedojdou.
 * S `counts` losuje jen z oblastí, které mají v deníku nejmíň témat.
 */
export function pickTopic(topics, { lang = 'all', seen = [], currentId = null, counts = null, random = Math.random } = {}) {
  const pool = topics.filter((t) => lang === 'all' || t.lang === lang);
  const seenSet = new Set(seen);
  let candidates = pool.filter((t) => !seenSet.has(t.id) && t.id !== currentId);
  const exhausted = candidates.length === 0;
  if (exhausted) candidates = pool.filter((t) => t.id !== currentId);
  if (counts) {
    const least = Math.min(...candidates.map((t) => counts[t.area] ?? 0));
    candidates = candidates.filter((t) => (counts[t.area] ?? 0) === least);
  }
  return { topic: candidates[Math.floor(random() * candidates.length)], exhausted };
}

export function createSession(topic, minutes, now) {
  return { topic, minutes, endsAt: now + minutes * 60_000, pausedLeft: null, finishedLeft: null, notes: '', summary: '' };
}

export function timeLeft(session, now) {
  if (session.finishedLeft !== null) return session.finishedLeft;
  if (session.pausedLeft !== null) return session.pausedLeft;
  // Horní mez chrání před posunem systémových hodin zpět.
  return Math.min(session.minutes * 60_000, Math.max(0, session.endsAt - now));
}

export function pause(session, now) {
  return { ...session, pausedLeft: timeLeft(session, now) };
}

export function resume(session, now) {
  return { ...session, endsAt: now + session.pausedLeft, pausedLeft: null };
}

export function finish(session, now) {
  return { ...session, finishedLeft: timeLeft(session, now) };
}

export function formatTime(ms) {
  const total = Math.ceil(ms / 1000);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function pluralTopics(n) {
  if (n === 1) return '1 téma';
  if (n >= 2 && n <= 4) return `${n} témata`;
  return `${n} témat`;
}

export function searchLinks(topic) {
  const q = encodeURIComponent(topic.text);
  const links = [{ label: 'Wikipedie', url: `https://${topic.lang}.wikipedia.org/w/index.php?search=${q}` }];
  if (topic.lang === 'en') {
    links.push({ label: 'Česká Wikipedie', url: `https://cs.wikipedia.org/w/index.php?search=${q}` });
  }
  links.push(
    { label: 'Google', url: `https://www.google.com/search?q=${q}` },
    { label: 'YouTube', url: `https://www.youtube.com/results?search_query=${q}` },
  );
  return links;
}

/** Najde téma v seznamu, jinak z textu udělá vlastní. */
export function resolveTopic(text, topics, lang = 'cs') {
  const clean = text.trim().replace(/\s+/g, ' ').slice(0, MAX_TOPIC);
  if (!clean) return null;
  const key = clean.toLocaleLowerCase('cs');
  return topics.find((t) => t.text.toLocaleLowerCase('cs') === key)
    ?? { id: `own:${key}`, text: clean, area: '', lang: lang === 'en' ? 'en' : 'cs', kind: OWN_KIND };
}

// ---------- Opakování ----------

/** Za kolik dní se téma vrátí po uložení a po každém úspěšném vybavení. */
export const REVIEW_DAYS = [3, 14, 60];

function dayAfter(now, days) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

export function reviewed(entry, remembered, now) {
  const step = remembered ? entry.review.step + 1 : 0;
  const due = step < REVIEW_DAYS.length ? dayAfter(now, REVIEW_DAYS[step]) : null;
  return { ...entry, review: { step, due }, changedAt: now };
}

export function dueEntries(journal, now) {
  return journal
    .filter((entry) => entry.review.due !== null && entry.review.due <= now)
    .sort((a, b) => a.review.due - b.review.due);
}

// ---------- Deník ----------

const text = (value, max) => (typeof value === 'string' ? value.slice(0, max) : '');
const isTime = (value) => Number.isFinite(value) && value > 0;

function normalizeTopic(raw) {
  if (!raw || typeof raw.text !== 'string' || !raw.text.trim()) return null;
  const lang = raw.lang === 'en' ? 'en' : 'cs';
  const known = Object.hasOwn(AREA_NAMES, raw.area) && Object.hasOwn(KIND_LABELS[lang], raw.kind);
  return {
    id: typeof raw.id === 'string' ? raw.id : `own:${raw.text.toLocaleLowerCase('cs')}`,
    text: raw.text.trim().slice(0, MAX_TOPIC),
    area: known ? raw.area : '',
    lang,
    kind: known ? raw.kind : OWN_KIND,
  };
}

export function normalizeCheck(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const strings = (list) => (Array.isArray(list) ? list.filter((item) => typeof item === 'string' && item.trim()) : []);
  return {
    correct: strings(raw.correct),
    mistakes: (Array.isArray(raw.mistakes) ? raw.mistakes : [])
      .filter((m) => typeof m?.claim === 'string' && typeof m?.correction === 'string')
      .map(({ claim, correction }) => ({ claim, correction })),
    missing: strings(raw.missing),
  };
}

/** Doplní starší záznamy a odmítne poškozené. Používá se pro úložiště i zálohu. */
export function normalizeEntry(raw) {
  const topic = normalizeTopic(raw?.topic);
  if (!topic || !isTime(raw.at)) return null;
  const { step, due } = raw.review ?? {};
  const validReview = Number.isInteger(step) && step >= 0 && (due === null || isTime(due));
  return {
    id: `${raw.at}:${topic.id}`,
    topic,
    minutes: TIMES.includes(raw.minutes) ? raw.minutes : TIMES[0],
    summary: text(raw.summary, 20_000),
    notes: text(raw.notes, 100_000),
    friend: text(raw.friend, MAX_SUMMARY),
    check: normalizeCheck(raw.check),
    at: raw.at,
    review: validReview ? { step, due } : { step: 0, due: dayAfter(raw.at, REVIEW_DAYS[0]) },
    changedAt: isTime(raw.changedAt) ? raw.changedAt : raw.at,
  };
}

export const normalizeJournal = (raw) => (Array.isArray(raw) ? raw.map(normalizeEntry).filter(Boolean) : []);

/** Přidá záznam. Starší záznam téhož tématu se přestane připomínat, ať se neptáme dvakrát. */
export function addEntry(journal, entry) {
  return [entry, ...journal.map((old) => (
    old.topic.id === entry.topic.id && old.review.due !== null
      ? { ...old, review: { ...old.review, due: null }, changedAt: entry.at }
      : old))];
}

export function areaCounts(journal) {
  const counts = Object.fromEntries(Object.keys(AREA_NAMES).map((area) => [area, 0]));
  // Téma prošlé dvakrát se počítá jednou.
  const unique = new Map(journal.map((entry) => [entry.topic.id, entry.topic.area]));
  for (const area of unique.values()) if (area) counts[area] += 1;
  return counts;
}

// ---------- Výzva odkazem ----------

/** Data jsou za #, takže se neposílají na server. */
export function challengeHash(topic, minutes, summary) {
  return `#${new URLSearchParams({ vyzva: minutes, t: topic.text, l: topic.lang, ...(summary && { s: summary }) })}`;
}

export function parseChallenge(hash, topics) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  if (!params.has('vyzva')) return null;
  const topic = resolveTopic(params.get('t') ?? '', topics, params.get('l'));
  if (!topic) return null;
  const minutes = Number(params.get('vyzva'));
  return {
    ...topic,
    challenge: { minutes: TIMES.includes(minutes) ? minutes : 10, summary: text(params.get('s'), MAX_SUMMARY).trim() },
  };
}

// ---------- Fronta a záloha ----------

export function normalizeQueue(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => {
    const topic = normalizeTopic(item);
    if (!topic || !item.challenge) return topic;
    const { minutes, summary } = item.challenge;
    return { ...topic, challenge: { minutes: TIMES.includes(minutes) ? minutes : 10, summary: text(summary, MAX_SUMMARY) } };
  }).filter(Boolean);
}

export function mergeQueue(a, b) {
  const known = new Set(a.map((t) => t.id));
  return [...a, ...b.filter((t) => !known.has(t.id) && known.add(t.id))];
}

export function createBackup({ journal, queue, seen }, now) {
  return JSON.stringify({ app: 'rozhled', version: 1, savedAt: now, journal, queue, seen }, null, 2);
}

/** Vrátí null, když soubor není záloha Rozhledu. */
export function parseBackup(source) {
  let data;
  try {
    data = JSON.parse(source);
  } catch {
    return null;
  }
  if (data?.app !== 'rozhled' || !Array.isArray(data.journal)) return null;
  return {
    journal: normalizeJournal(data.journal),
    queue: normalizeQueue(data.queue),
    seen: Array.isArray(data.seen) ? data.seen.filter((id) => typeof id === 'string') : [],
  };
}

/** Sloučí deníky; u stejného záznamu vyhraje novější stav opakování. */
export function mergeJournal(current, incoming) {
  const merged = new Map(current.map((entry) => [entry.id, entry]));
  for (const entry of incoming) {
    const own = merged.get(entry.id);
    if (!own || entry.changedAt > own.changedAt) merged.set(entry.id, entry);
  }
  return [...merged.values()].sort((a, b) => b.at - a.at);
}
