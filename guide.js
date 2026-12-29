{
  const $ = (id) => document.getElementById(id);
  const PIECES = [
    { key: 'toot', name: 'عباية توت', tone: '#e6d9e2' },
    { key: 'katheeb', name: 'عباية كثيب', tone: '#eaddca' },
    { key: 'waha', name: 'عباية واحة', tone: '#d5e2d9' },
    { key: 'bahr', name: 'عباية بحر', tone: '#d3dde9' },
    { key: 'bunn', name: 'عباية بُن', tone: '#ecdcd3' },
  ];
  const HANGER =
    '<svg viewBox="-55 0 110 56" aria-hidden="true"><path d="M0 25C9 25 14 32 38 49Q41 53 36 53C20 45 12 39 0 39S-20 45-36 53Q-41 53-38 49C-14 32-9 25 0 25Z"/><path d="M0 26V20C0 14 7.5 14 7.5 7.5A7.5 7.5 0 1 0-7.5 7"/></svg>';

  /* ---- First screen: the abayas and their tones ---- */
  const wear = ({ key, name, tone }, button) => {
    document.documentElement.style.setProperty('--tone', tone);
    $('worn').src = `img/${key}-worn.webp`;
    $('worn').alt = `الموديل لابسة ${name} بخلفية شفافة`;
    $('hung').src = `img/${key}-hung.webp`;
    $('hung').alt = `${name} معلّقة بخلفية شفافة`;
    for (const b of $('dots').querySelectorAll('button')) b.setAttribute('aria-pressed', b === button);
    $('dots').querySelector('span').textContent = name;
  };
  PIECES.forEach((piece, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', piece.name);
    b.setAttribute('aria-pressed', i === 0);
    b.style.backgroundImage = `url(img/${piece.key}-hung.webp)`;
    b.onclick = () => wear(piece, b);
    $('dots').append(b);
  });
  $('dots').append(Object.assign(document.createElement('span'), { textContent: PIECES[0].name }));

  /* The hanger is sized from the photo's height. */
  const sizeHanger = () => $('hh').style.setProperty('--h', `${$('hh').parentElement.clientHeight / 1.0725}px`);
  const heroSize = new ResizeObserver(sizeHanger);
  heroSize.observe($('hh').parentElement);

  /* ---- Right and wrong crops. The dashed box is the photo's edge. ---- */
  const worn = 'img/toot-worn.webp';
  const hung = 'img/toot-hung.webp';
  const frame = (css, img, src) => `<div class="fr" style="${css}"><img src="${src}" alt="" style="${img}"></div>`;
  const HOOK = `<div class="hang one">${HANGER}</div>`;
  const HUNG = 'top:16.6%;height:74%';
  const SHOTS = [
    [1, 'الرأس عند أول الصورة، والقدم عند آخرها.', frame('bottom:11%;height:76%;aspect-ratio:289/960', '', worn) + '<hr>'],
    [0, 'فراغ تحت القدم: الموديل أصغر وتطفو فوق الأرض.', frame('bottom:11%;height:76%;aspect-ratio:330/960', 'height:74%;object-position:top', worn) + '<hr>'],
    [0, 'الخلفية ليست شفافة: يظهر مربع خلف الموديل.', frame('bottom:11%;height:76%;aspect-ratio:420/960;background:#f4f3f1', '', worn) + '<hr>'],
    [0, 'الجسم مقصوص: الموديل تظهر أكبر من غيرها.', frame('bottom:11%;height:76%;aspect-ratio:420/960;overflow:hidden', 'height:168%;object-position:top', worn) + '<hr>'],
    [1, 'الكتفان عند أول الصورة وفي منتصفها، بدون علّاقة.', HOOK + frame(`${HUNG};aspect-ratio:578/1200`, '', hung)],
    [0, 'العلّاقة باقية في الصورة: تظهر علّاقتان.', HOOK + `<div class="fr" style="${HUNG};aspect-ratio:578/1200"><svg class="old" viewBox="-55 0 110 56" aria-hidden="true">${HANGER.slice(HANGER.indexOf('<path'))}<img src="${hung}" alt="" style="height:87%;margin-top:13%;position:relative"></div>`],
    [0, 'فراغ فوق الكتفين: تنزل العباية عن العلّاقة.', HOOK + frame(`${HUNG};aspect-ratio:520/1200`, 'height:80%;margin-top:47%', hung)],
    [0, 'العباية بعيدة عن المنتصف: تبتعد عن العلّاقة.', HOOK + frame(`${HUNG};aspect-ratio:820/1200`, 'object-position:right', hung)],
  ];
  $('shots').innerHTML = SHOTS.map(
    ([ok, text, art]) => `<figure><div class="s">${art}</div><p class="v${ok ? '' : ' no'}"><span><b>${ok ? 'صح.' : 'خطأ.'}</b> ${text}</span></p></figure>`
  ).join('');

  /* ---- Tones ---- */
  const copy = async (text, node) => {
    const was = node.textContent;
    try {
      await navigator.clipboard.writeText(text);
      node.textContent = 'نُسخ';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(node);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      return;
    }
    setTimeout(() => (node.textContent = was), 1200);
  };
  for (const { name, tone } of PIECES) {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.background = tone;
    b.innerHTML = `<span>${name}</span><code>${tone.toUpperCase()}</code>`;
    b.onclick = () => copy(tone.toUpperCase(), b.lastChild);
    $('tonelist').append(b);
  }

  /* ---- Ticks, kept in this browser ---- */
  const ticks = [...$('ticks').querySelectorAll('input')];
  try {
    const saved = JSON.parse(localStorage.getItem('sada-ticks') || '{}');
    for (const t of ticks) t.checked = !!saved[t.id];
  } catch {}
  $('ticks').onchange = () => {
    try {
      localStorage.setItem('sada-ticks', JSON.stringify(Object.fromEntries(ticks.map((t) => [t.id, t.checked]))));
    } catch {}
  };

  /* ---- Photo check. Everything happens in this page; the photo is never sent. ---- */
  const LIMIT = { worn: [2000, 900, 600], hung: [1500, 1000, 650] }; // ideal, fine, least heights
  const kind = () => document.querySelector('input[name=kind]:checked').value;
  let photo = null; // { img, url, name, size, sample }

  /** Where the photo's content sits, and how much of it is see-through. */
  function measure(img) {
    const s = Math.min(1, 1000 / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * s));
    const h = Math.max(1, Math.round(img.naturalHeight * s));
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    const rows = new Uint32Array(h);
    const cols = new Uint32Array(w);
    let clear = 0;
    let solidCount = 0;
    let tinted = 0;
    let hx = 0;
    let hy = 0;
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const a = d[i + 3];
        if (a < 12) clear++;
        else if (a > 60) {
          rows[y]++;
          cols[x]++;
          solidCount++;
          const [r, g, b] = [d[i], d[i + 1], d[i + 2]];
          const max = Math.max(r, g, b);
          const span = max - Math.min(r, g, b);
          if (span > 14) {
            // the cloth's hue, richer colours counting for more than the pale trim
            const hue = ((max === r ? (g - b) / span : max === g ? (b - r) / span + 2 : (r - g) / span + 4) * Math.PI) / 3;
            hx += (Math.cos(hue) * span) / max;
            hy += (Math.sin(hue) * span) / max;
            tinted++;
          }
        }
      }
    const solid = (list, least) => [list.findIndex((n) => n > least), list.findLastIndex((n) => n > least)];
    const [top, bottom] = solid(rows, w * 0.006);
    const [left, right] = solid(cols, h * 0.004);
    const corner = (x0, y0) => {
      let n = 0;
      const cw = Math.ceil(w * 0.05);
      const ch = Math.ceil(h * 0.03);
      for (let y = y0 ? h - ch : 0, e = y + ch; y < e; y++)
        for (let x = x0 ? w - cw : 0, f = x + cw; x < f; x++) if (d[(y * w + x) * 4 + 3] > 128) n++;
      return n > cw * ch * 0.6;
    };
    const corners = [corner(0, 0), corner(1, 0), corner(0, 1), corner(1, 1)].filter(Boolean).length;
    // the garment's middle near its top, and how wide it is there
    let a = w;
    let b = -1;
    let hookWide = 0;
    const band = Math.max(1, Math.round((bottom - top) * 0.05));
    for (let y = top; y < top + band; y++) {
      let n = 0;
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 60) {
          if (x < a) a = x;
          if (x > b) b = x;
          n++;
        }
      hookWide = Math.max(hookWide, n);
    }
    return {
      W: img.naturalWidth,
      H: img.naturalHeight,
      clear: clear / (w * h),
      corners,
      box: { left: left / w, right: 1 - (right + 1) / w, top: top / h, bottom: 1 - (bottom + 1) / h },
      shape: (right - left + 1) / (bottom - top + 1),
      middle: (a + b) / 2 / w - 0.5,
      topWide: hookWide / (right - left + 1),
      hue: tinted > solidCount * 0.2 ? ((Math.atan2(hy, hx) * 180) / Math.PI + 360) % 360 : null,
    };
  }

  /** A light, calm tone of the cloth's own hue; near-black cloth gets the theme's default. */
  function toneFor(hue) {
    if (hue === null) return '#E8E4EA';
    const part = (n) => {
      const k = (n + hue / 30) % 12;
      return Math.round(255 * (0.87 - 0.034 * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0');
    };
    return `#${part(0)}${part(8)}${part(4)}`.toUpperCase();
  }

  const pc = (v) => `${Math.max(1, Math.round(v * 100))}%`;

  function verdicts(m, k, size) {
    const out = [];
    const [ideal, fine, least] = LIMIT[k];
    const opaque = m.clear < 0.03;
    if (opaque) out.push(['bad', 'الخلفية غير شفافة. أزلها واحفظ الصورة PNG أو WebP.']);
    else if (m.corners > 1) out.push(['mid', 'بقي جزء من الخلفية عند أطراف الصورة. امسحه.']);
    else out.push(['ok', 'الخلفية شفافة.']);

    if (m.H >= fine) out.push(['ok', `المقاس ${m.W}×${m.H} ${m.H >= ideal * 0.7 ? 'واضح' : `يكفي. الأفضل ارتفاع ${ideal}`}.`]);
    else if (m.H >= least) out.push(['mid', `المقاس ${m.W}×${m.H} مقبول. الأفضل ارتفاع ${ideal}.`]);
    else out.push(['bad', `المقاس ${m.W}×${m.H} صغير وتظهر الصورة مهزوزة. المناسب ارتفاع ${ideal}.`]);

    if (!opaque) {
      const { top, bottom, left, right } = m.box;
      const spare = [];
      if (top > 0.025) spare.push(`${pc(top)} ${k === 'worn' ? 'فوق الرأس' : 'فوق الكتفين'}`);
      if (bottom > 0.025) spare.push(`${pc(bottom)} ${k === 'worn' ? 'تحت القدم' : 'تحت العباية'}`);
      if (spare.length) out.push(['bad', `في الصورة فراغ ${spare.join(' و')}. قصّها على الحدود.`]);
      else out.push(['ok', 'مقصوصة على الحدود من فوق ومن تحت.']);

      if (k === 'worn') {
        if (Math.abs(left - right) > 0.12) out.push(['mid', 'الموديل ليست في منتصف الصورة. اقصص الجهتين بالتساوي.']);
        if (m.shape > 0.62) out.push(['mid', 'العرض كبير بالنسبة للطول. تأكد أن الجسم كامل من الرأس إلى القدم.']);
      } else {
        if (m.topWide < 0.12) out.push(['bad', 'العلّاقة ما زالت في الصورة. امسحها، فالثيم يرسم واحدة.']);
        else if (Math.abs(m.middle) > 0.04) out.push(['mid', 'أعلى العباية ليس في منتصف الصورة، فتبتعد عن العلّاقة.']);
        else out.push(['ok', 'أعلى العباية في منتصف الصورة.']);
      }
    }
    if (size) {
      const kb = Math.round(size / 1024);
      if (kb <= 500) out.push(['ok', `حجم الملف ${kb} كيلوبايت.`]);
      else out.push([kb > 1500 ? 'bad' : 'mid', `حجم الملف ${kb} كيلوبايت ويبطّئ أول شاشة. احفظها WebP أو صغّرها.`]);
    }
    return out;
  }

  const WORDS = { ok: 'تمام', mid: 'انتبه', bad: 'عدّلها' };
  let latest = null;

  function draw() {
    const k = kind();
    const p = photo ?? SAMPLES[k];
    if (!p.img) return;
    latest = measure(p.img);
    const tone = toneFor(latest.hue);
    $('box').style.setProperty('--see', tone);
    $('stage').innerHTML =
      k === 'worn'
        ? '<hr><div class="fr floor"><img alt=""></div>'
        : `<div class="bar"></div><div class="hang">${HANGER}<img alt=""></div>`;
    const shown = $('stage').querySelector('img');
    shown.src = p.url;
    shown.alt = photo ? 'صورتك كما يضعها الثيم' : 'صورة مثال كما يضعها الثيم';

    $('what').textContent = photo ? '' : 'هذه صورة مثال من متجر سدى التجريبي. اختر صورتك لفحصها.';
    if (photo) $('what').append(document.createTextNode('هذه صورتك كما يضعها الثيم.'));
    const list = verdicts(latest, k, p.size);
    $('out').replaceChildren(
      ...list.map(([level, text]) => {
        const li = document.createElement('li');
        li.className = level;
        li.append(Object.assign(document.createElement('em'), { textContent: WORDS[level] }), Object.assign(document.createElement('span'), { textContent: text }));
        return li;
      })
    );
    const li = document.createElement('li');
    const mark = Object.assign(document.createElement('em'), { textContent: 'لون' });
    mark.style.cssText = `background:${tone};color:#17161c`;
    const text = document.createElement('span');
    const btn = Object.assign(document.createElement('button'), { type: 'button', className: 'btn small', textContent: tone });
    btn.dir = 'ltr';
    btn.onclick = () => copy(tone, btn);
    text.append('خلفية مناسبة لهذه العباية:', btn);
    li.append(mark, text);
    $('out').append(li);

    const { top, bottom, left, right } = latest.box;
    $('cut').hidden = !photo || latest.clear < 0.03 || Math.max(top, bottom, left, right) < 0.012;
    $('cutbox').hidden = true;
  }

  function load(url, more) {
    return new Promise((done, fail) => {
      const img = new Image();
      img.onload = () => done({ img, url, ...more });
      img.onerror = fail;
      img.src = url;
    });
  }

  const SAMPLES = { worn: {}, hung: {} };
  for (const k of ['worn', 'hung']) load(`img/toot-${k}.webp`).then((p) => ((SAMPLES[k] = p), k === kind() && !photo && draw()));

  async function take(file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    try {
      const next = await load(url, { size: file.size });
      if (photo) URL.revokeObjectURL(photo.url);
      photo = next;
      draw();
    } catch {
      URL.revokeObjectURL(url);
      $('what').textContent = 'ما قدرنا نفتح هذا الملف. اختر صورة PNG أو WebP أو JPG.';
    }
  }
  $('choose').onclick = () => $('file').click();
  $('file').onchange = (e) => {
    take(e.target.files[0]);
    e.target.value = '';
  };
  for (const r of document.querySelectorAll('input[name=kind]')) r.onchange = draw;
  const box = $('box');
  box.ondragover = (e) => {
    e.preventDefault();
    box.classList.add('drop');
  };
  box.ondragleave = (e) => box.contains(e.relatedTarget) || box.classList.remove('drop');
  box.ondrop = (e) => {
    e.preventDefault();
    box.classList.remove('drop');
    take([...e.dataTransfer.files].find((f) => f.type.startsWith('image/')));
  };

  /** Crops to the content, no taller than the theme needs, ready to be saved from the page. */
  $('cut').onclick = () => {
    const { img } = photo;
    const { left, right, top, bottom } = latest.box;
    const sx = left * img.naturalWidth;
    const sy = top * img.naturalHeight;
    const sw = (1 - left - right) * img.naturalWidth;
    const sh = (1 - top - bottom) * img.naturalHeight;
    const s = Math.min(1, LIMIT[kind()][0] / sh);
    const c = document.createElement('canvas');
    c.width = Math.round(sw * s);
    c.height = Math.round(sh * s);
    const g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
    let url = c.toDataURL('image/webp', 0.9);
    const webp = url.startsWith('data:image/webp');
    if (!webp) url = c.toDataURL('image/png');
    $('cutimg').src = url;
    $('cuttext').textContent = `جاهزة: ${c.width}×${c.height} بكسل، ${webp ? 'WebP' : 'PNG'}، ${Math.round((url.length * 0.75) / 1024)} كيلوبايت. احفظها بضغطة مطوّلة على الصورة في الجوال، أو بالزر الأيمن ثم «حفظ الصورة» في الكمبيوتر.`;
    $('cutbox').hidden = false;
  };
}
