export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(`rozhled.${key}`)) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Vrací false, když prohlížeč uložení odmítne (plné nebo zakázané úložiště). */
export function write(key, value) {
  try {
    localStorage.setItem(`rozhled.${key}`, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
