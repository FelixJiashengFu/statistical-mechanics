(() => {
  const { byId, setText, reveal } = LabKit;
  const rows = [...document.querySelectorAll('#glossary tbody tr')];
  const search = byId('term-search');
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let shown = 0;
    for (const row of rows) {
      row.hidden = !row.textContent.toLowerCase().includes(query);
      shown += !row.hidden;
    }
    setText('term-count', `${shown} / ${rows.length} 条`);
  });
  byId('print').addEventListener('click', () => window.print());
  setText('term-count', `${rows.length} 条`);
  reveal();
})();
