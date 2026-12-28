import { TOPICS } from './topics.js';
import {
  addEntry, AREA_NAMES, areaCounts, challengeHash, createBackup, createSession, describe, dueEntries, finish, formatTime,
  mergeJournal, mergeQueue, normalizeCheck, normalizeEntry, normalizeJournal, normalizeQueue, parseBackup,
  parseChallenge, pause, pickTopic, pluralTopics, resolveTopic, resume, reviewed, REVIEW_DAYS, searchLinks, timeLeft,
} from './core.js';
import * as store from './store.js';

const $ = (id) => document.getElementById(id);
const DEFAULT_TITLE = document.title;
const IDLE_HEADING = $('topic').textContent;
const MAX_LIGHTS = 80;

let journal = normalizeJournal(store.read('journal', []));
let queue = normalizeQueue(store.read('queue', []));
let seen = store.read('seen', []);
let session = store.read('session', null);
let topic = session?.topic ?? null;
let audio = null;
let reviewId = null;
let checkAvailable = null;

// ---------- Zobrazení ----------

function show(view) {
  document.body.dataset.view = view;
  for (const name of ['idle', 'challenge', 'review', 'pick', 'run', 'done']) $(`view-${name}`).hidden = name !== view;
  $('clock').hidden = view !== 'run' && view !== 'done';
  $('kind').hidden = view === 'idle';
  if (session) $('sign').dataset.trail = session.minutes;
  else delete $('sign').dataset.trail;
  if (view === 'idle') renderIdle();
  if (view !== 'run' && view !== 'done') {
    document.title = DEFAULT_TITLE;
    setDay(0);
  }
}

function renderIdle() {
  const due = dueEntries(journal, Date.now()).length;
  $('due').hidden = due === 0;
  $('due-text').textContent = `K zopakování: ${pluralTopics(due)}`;
  $('queue').replaceChildren(...queue.map((item) => {
    const row = document.createElement('li');
    const open = element('button', item.text);
    open.type = 'button';
    open.addEventListener('click', () => setTopic(item));
    const remove = element('button', '×');
    remove.type = 'button';
    remove.setAttribute('aria-label', `Odebrat z fronty: ${item.text}`);
    remove.addEventListener('click', () => {
      dequeue(item.id);
      renderIdle();
      $('queue-input').focus();
    });
    row.append(open, remove);
    return row;
  }));
}

function setDay(value) {
  $('stage').style.setProperty('--day', value.toFixed(4));
}

function renderHeading() {
  const heading = $('topic');
  const text = topic?.text ?? IDLE_HEADING;
  heading.textContent = text;
  heading.lang = topic?.lang ?? 'cs';
  const longestWord = Math.max(...text.split(/[\s–-]/).map((word) => word.length));
  if (text.length <= 9) heading.dataset.length = 'short';
  else if (longestWord > 13 || text.length > 28) heading.dataset.length = 'long';
  else heading.dataset.length = 'medium';
  if (topic) $('kind').textContent = describe(topic);
}

function renderTime(ms) {
  const text = formatTime(ms);
  const el = $('time');
  if (el.dataset.value === text) return;
  el.dataset.value = text;
  // Každá číslice má pevnou šířku, aby odpočet neposkakoval.
  el.replaceChildren(...[...text].map((char) => element('span', char, char === ':' ? 'colon' : '')));
}

function renderJournalBadge() {
  $('journal-count').textContent = journal.length || '';
  $('lights').replaceChildren(...journal.slice(0, MAX_LIGHTS).map((_, i) => {
    const light = document.createElement('i');
    light.style.left = `${3 + ((i * 61.803) % 94)}%`;
    light.style.bottom = `${15 + ((i * 7.31) % 7)}%`;
    return light;
  }));
}

function element(tag, text, className) {
  const el = document.createElement(tag);
  el.textContent = text;
  if (className) el.className = className;
  return el;
}

function actionButton(label, onClick) {
  const button = element('button', label, 'quiet');
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function renderLinks(target) {
  target.replaceChildren(...searchLinks(topic).map(({ label, url }) => {
    const item = document.createElement('li');
    const link = element('a', label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link);
    return item;
  }));
}

function checkView(check) {
  const box = element('div', '', 'check');
  const section = (title, items) => {
    if (!items.length) return;
    const list = document.createElement('ul');
    list.append(...items.map((item) => element('li', item)));
    box.append(element('h4', title), list);
  };
  section('Sedí', check.correct);
  section('Oprav si', check.mistakes.map(({ claim, correction }) => `„${claim}“ ${correction}`));
  if (!check.mistakes.length) box.append(element('p', 'Věcnou chybu kontrola nenašla.'));
  section('Stojí za doplnění', check.missing);
  box.append(element('p', 'Kontroloval Claude. Může se splést, sporné věci si ověř.', 'hint'));
  return box;
}

function renderMap() {
  const counts = Object.entries(areaCounts(journal)).sort((a, b) => b[1] - a[1]);
  const most = Math.max(1, counts[0][1]);
  const covered = counts.filter(([, count]) => count > 0).length;
  $('map-title').textContent = `Mapa přehledu: ${covered} z ${counts.length} oblastí`;
  $('map-list').replaceChildren(...counts.map(([area, count]) => {
    const row = document.createElement('li');
    const track = element('span', '', 'track');
    if (count) {
      const bar = element('span', '', 'bar');
      bar.style.width = `${(count / most) * 100}%`;
      track.append(bar);
    }
    row.append(element('span', AREA_NAMES[area]), track, element('span', count, 'count'));
    return row;
  }));
}

function longDate(time) {
  return new Date(time).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });
}

function reviewNote({ due }) {
  if (due === null) return '';
  return due <= Date.now() ? 'Čeká na zopakování.' : `K zopakování ${longDate(due)}.`;
}

function renderJournal() {
  renderMap();
  $('journal-intro').textContent = journal.length
    ? `Máš za sebou ${pluralTopics(journal.length)}. Každé uložené téma rozsvítí v údolí jedno okno.`
    : 'Zatím prázdno. Vygeneruj si téma, a až ho prozkoumáš, ulož si ho sem.';
  $('journal-list').replaceChildren(...journal.map((entry) => {
    const item = document.createElement('li');
    const heading = element('h3', entry.topic.text);
    heading.lang = entry.topic.lang;
    item.append(heading, element('p', `${describe(entry.topic)}, ${longDate(entry.at)}. ${reviewNote(entry.review)}`, 'meta'));
    if (entry.summary) item.append(element('p', entry.summary));
    if (entry.notes) item.append(element('p', `Poznámky: ${entry.notes}`));
    if (entry.friend) item.append(element('p', `Kamarádovo vysvětlení: ${entry.friend}`));
    if (entry.check) item.append(checkView(entry.check));

    const row = element('div', '', 'row');
    if (!session) {
      row.append(actionButton('Projít znovu', () => {
        $('journal').close();
        setTopic(entry.topic);
      }));
    }
    row.append(actionButton('Vyzvat kamaráda', () => {
      share(entry.topic, entry.minutes, entry.summary, (message) => { $('journal-message').textContent = message; });
    }));
    row.append(actionButton('Smazat', () => {
      if (!confirm(`Smazat z deníku „${entry.topic.text}“ i s poznámkami?`)) return;
      journal = journal.filter((other) => other !== entry);
      store.write('journal', journal);
      renderJournal();
      renderJournalBadge();
      renderIdle();
      $('journal-close').focus();
    }));
    item.append(row);
    return item;
  }));
}

function say(text) {
  $('message').textContent = text;
}

// ---------- Průběh ----------

function setTopic(next) {
  topic = next;
  say('');
  renderHeading();
  const again = document.body.dataset.view === 'pick';
  if (topic.challenge) {
    const { minutes, summary } = topic.challenge;
    $('challenge-text').textContent = summary
      ? 'Zjisti o tématu co nejvíc. Až doběhne čas, uvidíš, jak ho vysvětluje kamarád.'
      : 'Zjisti o tématu co nejvíc ve stejném čase jako kamarád.';
    $('accept').textContent = `Začít, mám ${minutes} minut`;
    show('challenge');
  } else {
    show('pick');
  }
  if (!again) $('topic').focus({ preventScroll: true });
  turnSign();
}

function turnSign() {
  const sign = $('sign');
  sign.classList.remove('turning');
  void sign.offsetWidth; // restart animace
  sign.classList.add('turning');
}

function nextQueued() {
  if (document.body.dataset.view === 'idle') return queue[0];
  const index = queue.findIndex((item) => item.id === topic?.id);
  return index < 0 ? undefined : queue[index + 1];
}

function dequeue(id) {
  queue = queue.filter((item) => item.id !== id);
  store.write('queue', queue);
}

function generate() {
  const queued = nextQueued();
  if (queued) {
    setTopic(queued);
    return;
  }
  const lang = document.querySelector('input[name="lang"]:checked').value;
  const result = pickTopic(TOPICS, { lang, seen, currentId: topic?.id, counts: $('gaps').checked ? areaCounts(journal) : null });
  if (result.exhausted) seen = lang === 'all' ? [] : seen.filter((id) => !id.startsWith(`${lang}:`));
  seen = [...seen, result.topic.id];
  store.write('seen', seen);
  setTopic(result.topic);
  if (result.exhausted) say('Máš za sebou všechna témata, začínají se opakovat.');
}

function saveSession(next) {
  session = next;
  store.write('session', session);
}

function start(minutes) {
  unlockAudio();
  say('');
  saveSession(createSession(topic, minutes, Date.now()));
  dequeue(topic.id);
  $('notes').value = '';
  $('summary').value = '';
  enterRun();
  $('topic').focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function enterRun() {
  renderLinks($('links'));
  show('run');
  renderPause();
  tick();
}

function renderPause() {
  const paused = session.pausedLeft !== null;
  $('pause').textContent = paused ? 'Pokračovat' : 'Pozastavit';
  $('clock').classList.toggle('is-paused', paused);
}

function tick() {
  if (!session || session.finishedLeft !== null) return;
  const left = timeLeft(session, Date.now());
  renderTime(left);
  setDay(1 - left / (session.minutes * 60_000));
  document.title = `${session.pausedLeft !== null ? 'Pauza ' : ''}${formatTime(left)} ${topic.text}`;
  if (left === 0) {
    chime();
    complete();
  }
}

function complete() {
  saveSession(finish(session, Date.now()));
  enterDone();
  $('topic').focus({ preventScroll: true });
}

function enterDone() {
  show('done');
  $('code-form').hidden = true;
  $('friend').hidden = true;
  $('friend-reveal').hidden = !topic.challenge?.summary;
  renderCheckResult();
  offerCheck();
  $('clock').classList.remove('is-paused');
  renderTime(session.finishedLeft);
  setDay(1);
  document.title = session.finishedLeft > 0 ? DEFAULT_TITLE : `Čas vypršel: ${topic.text}`;
}

function openChallenge() {
  const challenge = parseChallenge(location.hash, TOPICS);
  if (!challenge) return;
  history.replaceState(null, '', location.pathname);
  // Ve frontě výzva přežije i zavření stránky.
  queue = [challenge, ...queue.filter((item) => item.id !== challenge.id)];
  store.write('queue', queue);
  if (session) say(`Výzva „${challenge.text}“ čeká ve frontě. Nejdřív dokonči rozdělané téma.`);
  else setTopic(challenge);
}

async function share(sharedTopic, minutes, summary, report) {
  const url = location.origin + location.pathname + challengeHash(sharedTopic, minutes, summary);
  if (navigator.share && matchMedia('(pointer: coarse)').matches) {
    try {
      await navigator.share({ title: 'Rozhled', text: `Výzva na ${minutes} minut: ${sharedTopic.text}`, url });
    } catch (error) {
      if (error.name !== 'AbortError') prompt('Zkopíruj odkaz a pošli ho kamarádovi:', url);
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(url);
    report(summary
      ? 'Odkaz je zkopírovaný. Tvé vysvětlení je v něm taky, kamarád ho uvidí až po svém pokusu.'
      : 'Odkaz je zkopírovaný, pošli ho kamarádovi.');
  } catch {
    prompt('Zkopíruj odkaz a pošli ho kamarádovi:', url);
  }
}

// ---------- Opakování ----------

function nextReview(message) {
  const [entry] = dueEntries(journal, Date.now());
  if (!entry) {
    reviewId = null;
    reset(message ? `${message} Pro dnešek máš zopakováno.` : '');
    return;
  }
  reviewId = entry.id;
  topic = entry.topic;
  renderHeading();
  $('review-ask').hidden = false;
  $('review-answer').hidden = true;
  show('review');
  turnSign();
  say(message);
  $('topic').focus({ preventScroll: true });
}

function revealReview() {
  const entry = journal.find((item) => item.id === reviewId);
  const box = $('review-entry');
  box.replaceChildren(element('p', entry?.summary || 'K tomuhle tématu nemáš vysvětlení. Oživ si ho přes odkazy níž.'));
  if (entry?.notes) box.append(element('p', `Poznámky: ${entry.notes}`));
  if (entry?.check) box.append(checkView(entry.check));
  renderLinks($('review-links'));
  $('review-ask').hidden = true;
  $('review-answer').hidden = false;
  box.focus({ preventScroll: true });
}

function gradeReview(remembered) {
  let next = null;
  journal = journal.map((entry) => {
    if (entry.id !== reviewId) return entry;
    next = reviewed(entry, remembered, Date.now());
    return next;
  });
  store.write('journal', journal);
  if (!next) nextReview('');
  else if (next.review.due === null) nextReview(`${next.topic.text} už si pamatuješ dlouhodobě.`);
  else nextReview(`${next.topic.text} se vrátí za ${REVIEW_DAYS[next.review.step]} dní.`.replace('za 3 dní', 'za 3 dny'));
}

// ---------- Kontrola pomocí AI ----------

/** Tlačítko se ukáže jen tam, kde běží serverová část s nastaveným klíčem. */
async function offerCheck() {
  if (checkAvailable === null) {
    try {
      const response = await fetch('/api/check');
      checkAvailable = response.ok && (await response.json()).available === true;
    } catch {
      checkAvailable = false;
    }
  }
  $('check').hidden = !checkAvailable;
}

function renderCheckResult() {
  const check = session?.check ?? null;
  $('check-result').hidden = !check;
  $('check-result').replaceChildren(...(check ? [checkView(check)] : []));
}

async function runCheck() {
  const summary = $('summary').value.trim();
  if (!summary) {
    say('Nejdřív napiš své vysvětlení.');
    $('summary').focus();
    return;
  }
  const code = store.read('code', '');
  $('code-form').hidden = Boolean(code);
  if (!code) {
    say('');
    $('code').focus();
    return;
  }

  const { endsAt } = session;
  $('check').disabled = true;
  say('Kontroluju, může to trvat i půl minuty.');
  let status = 0;
  let check = null;
  try {
    const response = await fetch('/api/check', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ topic: topic?.text, summary, code }),
      signal: AbortSignal.timeout(60_000),
    });
    status = response.status;
    if (response.ok) check = normalizeCheck(await response.json());
  } catch {
    // Výpadek sítě i vypršení řeší hláška níž.
  }
  $('check').disabled = false;
  if (session?.endsAt !== endsAt) return; // Mezitím je na řadě jiné téma.

  if (check) {
    say('');
    saveSession({ ...session, check });
    renderCheckResult();
    $('check-result').focus();
  } else if (status === 401) {
    store.write('code', '');
    $('code-form').hidden = false;
    $('code').focus();
    say('Přístupový kód nesedí. Zadej ho znovu.');
  } else if (status === 429) {
    say('Kontrol je teď moc najednou. Zkus to za minutu.');
  } else {
    say('Kontrola se nepovedla. Zkus to znovu, text zůstal zachovaný.');
  }
}

function reset(message) {
  saveSession(null);
  topic = null;
  renderHeading();
  show('idle');
  say(message);
  $('generate').focus({ preventScroll: true });
}

// ---------- Zvuk ----------

function unlockAudio() {
  try {
    audio ??= new AudioContext();
    audio.resume().catch(() => {});
  } catch {
    audio = null; // bez zvuku appka funguje dál
  }
}

function chime() {
  if (!audio) return;
  [523.25, 659.25, 783.99].forEach((frequency, i) => {
    const at = audio.currentTime + i * 0.28;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.frequency.value = frequency;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.4);
    osc.connect(gain).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 1.5);
  });
}

// ---------- Události ----------

$('generate').addEventListener('click', generate);
$('another').addEventListener('click', generate);
document.querySelectorAll('[data-minutes]').forEach((button) => {
  button.addEventListener('click', () => start(Number(button.dataset.minutes)));
});
$('pause').addEventListener('click', () => {
  unlockAudio();
  saveSession(session.pausedLeft === null ? pause(session, Date.now()) : resume(session, Date.now()));
  renderPause();
  tick();
});
$('end').addEventListener('click', complete);
$('notes').addEventListener('input', () => saveSession({ ...session, notes: $('notes').value }));
$('summary').addEventListener('input', () => saveSession({ ...session, summary: $('summary').value }));
$('save').addEventListener('click', () => {
  const entry = normalizeEntry({
    topic,
    minutes: session.minutes,
    summary: session.summary.trim(),
    notes: session.notes.trim(),
    friend: topic.challenge?.summary,
    check: session.check,
    at: Date.now(),
  });
  const next = addEntry(journal, entry);
  if (!store.write('journal', next)) {
    say('Prohlížeč uložení odmítl. Povol této stránce ukládání dat a zkus to znovu, text zatím zůstává tady.');
    return;
  }
  journal = next;
  renderJournalBadge();
  reset(`Uloženo do deníku: ${entry.topic.text}`);
});
$('discard').addEventListener('click', () => {
  const written = session.summary.trim() || session.notes.trim();
  if (written && !confirm('Zahodit téma i s tím, co máš napsané?')) return;
  reset('');
});
$('accept').addEventListener('click', () => start(topic.challenge.minutes));
$('decline').addEventListener('click', () => {
  dequeue(topic.id);
  reset('');
});
$('queue-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const added = resolveTopic($('queue-input').value, TOPICS);
  if (!added) return;
  queue = mergeQueue(queue, [added]);
  store.write('queue', queue);
  $('queue-input').value = '';
  renderIdle();
});
$('review').addEventListener('click', () => nextReview(''));
$('reveal').addEventListener('click', revealReview);
$('remembered').addEventListener('click', () => gradeReview(true));
$('forgotten').addEventListener('click', () => gradeReview(false));
document.querySelectorAll('[data-stop-review]').forEach((button) => button.addEventListener('click', () => reset('')));
$('check').addEventListener('click', runCheck);
$('code-form').addEventListener('submit', (event) => {
  event.preventDefault();
  store.write('code', $('code').value.trim());
  $('code').value = '';
  runCheck();
});
$('friend-reveal').addEventListener('click', () => {
  $('friend').replaceChildren(element('h3', 'Kamarádovo vysvětlení'), element('p', topic.challenge.summary));
  $('friend').hidden = false;
  $('friend-reveal').hidden = true;
  $('friend').focus();
});
$('share').addEventListener('click', () => share(topic, session.minutes, session.summary.trim(), say));
$('export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([createBackup({ journal, queue, seen }, Date.now())], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `rozhled-zaloha-${new Date().toLocaleDateString('sv-SE')}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
});
$('import').addEventListener('click', () => $('import-file').click());
$('import-file').addEventListener('change', async () => {
  const [file] = $('import-file').files;
  if (!file) return;
  const backup = parseBackup(await file.text());
  $('import-file').value = '';
  if (!backup) {
    $('journal-message').textContent = 'Tohle není záloha z Rozhledu. Vyber soubor rozhled-zaloha-….json.';
    return;
  }
  const merged = mergeJournal(journal, backup.journal);
  if (!store.write('journal', merged)) {
    $('journal-message').textContent = 'Prohlížeč uložení odmítl, deník zůstal beze změny.';
    return;
  }
  const added = merged.length - journal.length;
  journal = merged;
  queue = mergeQueue(queue, backup.queue);
  seen = [...new Set([...seen, ...backup.seen])];
  store.write('queue', queue);
  store.write('seen', seen);
  renderJournal();
  renderJournalBadge();
  renderIdle();
  $('journal-message').textContent = added ? `Záloha načtena, přibylo: ${pluralTopics(added)}.` : 'Záloha načtena, nic nového v ní nebylo.';
});
$('journal-open').addEventListener('click', () => {
  $('journal-message').textContent = '';
  renderJournal();
  $('journal').showModal();
});
$('journal-close').addEventListener('click', () => $('journal').close());
$('journal').addEventListener('click', (event) => {
  // Klik mimo panel míří na samotný dialog, ale vlevo od jeho okraje.
  if (event.target === $('journal') && event.clientX < $('journal').getBoundingClientRect().left) $('journal').close();
});
const savedLang = store.read('lang', 'all');
document.querySelectorAll('input[name="lang"]').forEach((input) => {
  input.checked = input.value === savedLang;
  input.addEventListener('change', () => store.write('lang', input.value));
});
$('gaps').checked = store.read('gaps', false) === true;
$('gaps').addEventListener('change', () => store.write('gaps', $('gaps').checked));
document.addEventListener('visibilitychange', () => {
  tick();
  if (document.body.dataset.view === 'idle') renderIdle();
});
window.addEventListener('hashchange', openChallenge);

// ---------- Start ----------

new Worker('ticker.js').addEventListener('message', tick);
renderJournalBadge();
if (session) {
  // Obnovení stránky odpočet nezastaví ani nesmaže poznámky.
  renderHeading();
  $('notes').value = session.notes;
  $('summary').value = session.summary;
  if (session.finishedLeft !== null) enterDone();
  else enterRun();
} else {
  renderIdle();
}
openChallenge();
