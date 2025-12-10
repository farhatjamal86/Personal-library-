// Farhat's Living Library — Rainlight Edition
(() => {
  const KEY = 'farhat_rainlight_v1';

  // sample starter books (you can add more)
  const starter = [
    { title: "Python for Everybody", author: "Charles Severance", category: "Python & Machine Learning", read: "https://www.py4e.com/book", pdf: "https://www.py4e.com/book", note: "", readFlag: false },
    { title: "Think Python (2e)", author: "Allen B. Downey", category: "Python & Machine Learning", read: "https://greenteapress.com/wp/think-python-2e/", pdf: "https://greenteapress.com/thinkpython2/thinkpython2.pdf", note: "", readFlag: false },
    { title: "Meditations", author: "Marcus Aurelius", category: "Philosophy & Deep Thinking", read: "https://www.gutenberg.org/ebooks/2680", pdf: "https://www.gutenberg.org/cache/epub/2680/pg2680-images.html", note: "", readFlag: false },
    { title: "Atomic Habits", author: "James Clear", category: "Self-Improvement & Productivity", read: "https://jamesclear.com/atomic-habits", pdf: "", note: "", readFlag: false },
    { title: "Mathematics for Machine Learning", author: "Deisenroth et al.", category: "Mathematics for ML", read: "https://mml-book.github.io/", pdf: "https://mml-book.github.io/book/mml-book.pdf", note: "", readFlag: false },
    { title: "Biomimicry", author: "Janine Benyus", category: "Biomimicry", read: "https://archive.org/details/biomimicryinnova00beny", pdf: "", note: "", readFlag: false },
    { title: "Deep Learning", author: "Ian Goodfellow", category: "AI & Research", read: "https://www.deeplearningbook.org/", pdf: "https://www.deeplearningbook.org/contents.pdf", note: "", readFlag: false },
    { title: "The Lean Startup", author: "Eric Ries", category: "Business & Startups", read: "https://archive.org/details/leanstartup0000ries", pdf: "https://archive.org/details/leanstartup0000ries", note: "", readFlag: false },
    { title: "Shaolin Kung Fu Training Manual", author: "Various", category: "Kung Fu & Martial Arts", read: "https://archive.org/details/ShaolinKungFuTrainingManual", pdf: "https://archive.org/download/ShaolinKungFuTrainingManual/ShaolinKungFuTrainingManual.pdf", note: "", readFlag: false },
    { title: "Tao Te Ching", author: "Lao Tzu", category: "Philosophy & Deep Thinking", read: "https://www.gutenberg.org/ebooks/216", pdf: "https://www.gutenberg.org/files/216/216-h/216-h.htm", note: "", readFlag: false }
  ];

  // DOM refs
  const searchBox = document.getElementById('searchBox');
  const catFilter = document.getElementById('categoryFilter');
  const libraryRoot = document.getElementById('libraryRoot');
  const addToggle = document.getElementById('addToggle');
  const addForm = document.getElementById('addForm');
  const addCancel = document.getElementById('addCancel');
  const rainToggle = document.getElementById('rainToggle');
  const rainAudio = document.getElementById('rainAudio');
  const readCountEl = document.getElementById('readCount');
  const totalCountEl = document.getElementById('totalCount');
  const progressFill = document.getElementById('progressFill');

  // storage helpers
  function load(){
    try{
      const raw = localStorage.getItem(KEY);
      if(!raw){ localStorage.setItem(KEY, JSON.stringify(starter)); return starter.slice(); }
      return JSON.parse(raw);
    }catch(e){ localStorage.setItem(KEY, JSON.stringify(starter)); return starter.slice(); }
  }
  function save(list){ localStorage.setItem(KEY, JSON.stringify(list)); }

  // library state
  let library = load();

  // utils
  function uniqueCategories(list){ return ['All', ...Array.from(new Set(list.map(b=>b.category||'Uncategorized'))).sort()]; }
  function matches(q, book){
    if(!q) return true;
    q = q.toLowerCase();
    return (book.title||'').toLowerCase().includes(q) || (book.author||'').toLowerCase().includes(q) || (book.category||'').toLowerCase().includes(q) || (book.note||'').toLowerCase().includes(q);
  }

  // render functions
  function render(){
    libraryRoot.innerHTML = '';
    const q = searchBox.value.trim();
    const selectedCat = catFilter.value || 'All';
    const cats = uniqueCategories(library);

    cats.forEach(cat=>{
      if(selectedCat !== 'All' && selectedCat !== cat) return;
      const books = library.filter(b => (b.category||'Uncategorized') === cat && matches(q, b));
      if(books.length === 0) return;

      const row = document.createElement('div');
      row.className = 'libraryRow';
      const titleRow = document.createElement('div');
      titleRow.className = 'catTitle';
      titleRow.innerHTML = `<div>${cat}</div><div class="hint">${books.length} book(s)</div>`;
      row.appendChild(titleRow);

      const grid = document.createElement('div');
      grid.className = 'cardGrid';

      books.forEach(b => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
          <h3>${escapeHtml(b.title)}</h3>
          <div class="meta"><em>${escapeHtml(b.author||'')}</em> — ${escapeHtml(b.category||'')}</div>
          <div class="links">
            ${b.read? `<a class="btn small" href="${b.read}" target="_blank">📖 Read Online</a>` : `<span class="btn small no-pdf">📖 N/A</span>`}
            ${b.pdf? `<a class="btn small" href="${b.pdf}" target="_blank">⬇️ Download PDF</a>` : `<span class="btn small no-pdf">⬇️ PDF N/A</span>`}
            <button class="btn small secondary markBtn">${b.readFlag ? '✓ Read' : 'Mark Read'}</button>
          </div>
          <div class="noteArea" contenteditable="true" data-title="${escapeHtml(b.title)}">${escapeHtml(b.note||'')}</div>
        `;
        // mark read
        card.querySelector('.markBtn').addEventListener('click', () => {
          toggleRead(b.title);
          render();
        });
        // note save on input
        const noteEl = card.querySelector('.noteArea');
        let noteTimer;
        noteEl.addEventListener('input', () => {
          clearTimeout(noteTimer);
          noteTimer = setTimeout(() => { saveNote(b.title, noteEl.innerText); updateProgressUI(); }, 700);
        });

        grid.appendChild(card);
      });

      row.appendChild(grid);
      libraryRoot.appendChild(row);
    });

    populateCategoryFilter();
    updateProgressUI();
  }

  function escapeHtml(s){ return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  // notes and read toggles
  function saveNote(title, text){
    const idx = library.findIndex(x=>x.title===title);
    if(idx>=0){ library[idx].note = text; save(library); }
  }
  function toggleRead(title){
    const idx = library.findIndex(x=>x.title===title);
    if(idx>=0){ library[idx].readFlag = !library[idx].readFlag; save(library); }
  }

  // add book
  addToggle.addEventListener('click', ()=> {
    addForm.classList.toggle('hidden');
    window.scrollTo({top:document.body.scrollHeight, behavior:'smooth'});
  });

  addCancel.addEventListener('click', ()=> addForm.classList.add('hidden'));

  addForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const fd = new FormData(addForm);
    const title = (fd.get('title')||'').trim();
    const author = (fd.get('author')||'').trim();
    const category = (fd.get('category')||'').trim() || 'Uncategorized';
    const read = (fd.get('read')||'').trim();
    const pdf = (fd.get('pdf')||'').trim();
    const note = (fd.get('note')||'').trim();

    if(!title){ alert('Please add a title'); return; }
    library.unshift({ title, author, category, read, pdf, note, readFlag:false });
    save(library);
    addForm.reset();
    addForm.classList.add('hidden');
    render();
  });

  // category filter population
  function populateCategoryFilter(){
    const cats = uniqueCategories(library);
    catFilter.innerHTML = '';
    cats.forEach(c => {
      const opt = document.createElement('option'); opt.value = c; opt.textContent = c;
      catFilter.appendChild(opt);
    });
  }

  // progress UI
  function updateProgressUI(){
    const total = library.length;
    const readCount = library.filter(b=>b.readFlag).length;
    totalCountEl.textContent = total;
    readCountEl.textContent = readCount;
    const pct = total === 0 ? 0 : Math.round((readCount/total)*100);
    progressFill.style.width = pct + '%';
  }

  // search & category events
  searchBox.addEventListener('input', ()=> render());
  catFilter.addEventListener('change', ()=> render());

  // rain toggle & persist
  rainToggle.addEventListener('change', () => {
    if(rainToggle.checked){ rainAudio.play().catch(()=>{}); localStorage.setItem('farhat_rain_on','1'); }
    else { rainAudio.pause(); localStorage.removeItem('farhat_rain_on'); }
  });
  // restore rain state


  // initial population and render
  populateCategoryFilter();
  render();

})();
