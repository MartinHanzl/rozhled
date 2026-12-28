// Prohlížeče brzdí časovače v neaktivních záložkách, ve workeru ne.
// Uživatel při hledání bývá jinde, takže konec musí zaznít včas.
setInterval(() => postMessage(0), 250);
