(() => {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const API = `${local ? 'http://localhost:3000' : 'https://icaih-2026-production.up.railway.app'}/api/admin`;
  const $ = id => document.getElementById(id);
  let password = '';
  try { password = sessionStorage.getItem('icaihAdmin') || ''; } catch (_) { /* storage blocked */ }

  async function call(path, body) {
    let response;
    try {
      response = await fetch(API + path, {
        method: body ? 'POST' : 'GET',
        headers: { 'x-admin-password': encodeURIComponent(password), ...(body ? { 'Content-Type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined
      });
    } catch (_) {
      throw new Error('No connection. Please check the internet.');
    }
    if (response.ok) return response;
    const data = await response.json().catch(() => ({}));
    throw Object.assign(new Error(data.message || 'Something went wrong.'), { status: response.status });
  }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  async function refresh() {
    const data = await (await call('/summary')).json();
    $('total').textContent = data.registrations;
    $('today').textContent = data.enteredToday;
    $('excelBox').hidden = data.role !== 'admin';
    $('loginBox').hidden = true;
    $('panel').hidden = false;
    $('panel').style.display = 'grid';
    $('logout').hidden = false;
  }

  function logOut() {
    password = '';
    try { sessionStorage.removeItem('icaihAdmin'); } catch (_) { /* storage blocked */ }
    location.reload();
  }

  $('loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('loginError').textContent = '';
    password = $('password').value.trim();
    try {
      await refresh();
      try { sessionStorage.setItem('icaihAdmin', password); } catch (_) { /* storage blocked */ }
      $('password').value = '';
    } catch (error) {
      $('loginError').textContent = error.message;
    }
  });
  $('logout').addEventListener('click', logOut);

  $('excel').addEventListener('click', async () => {
    $('excel').disabled = true;
    $('excelError').textContent = '';
    try {
      const url = URL.createObjectURL(await (await call('/registrations.xlsx')).blob());
      const link = element('a');
      link.href = url;
      link.download = `ICAIH_2027_Registrations_${new Date().toLocaleDateString('en-CA')}.xlsx`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
    } catch (error) {
      $('excelError').textContent = error.message;
    } finally {
      $('excel').disabled = false;
    }
  });

  function showResult(kind, title, person) {
    const box = element('div', undefined, `result ${kind}`);
    box.append(element('h3', title));
    if (person) {
      box.append(element('p', person.name, 'name'));
      const list = element('dl');
      const rows = [
        ['ID', person.refId], ['Organization', person.organization], ['Category', person.category],
        ['Conference', person.attending === null ? '' : person.attending ? 'Attending' : 'Not attending – no conference fee'],
        ['Workshops', person.workshops], ['Competitions', person.competitions],
        ['Fee', person.feeAmount ? `₹${person.feeAmount} – ${person.paymentStatus || 'pending'}` : 'No fee'], ['UTR', person.utrNumber], ['Workshop fee type', person.workshopCategory], ['CCARE fee', person.ccarePayment]
      ];
      rows.filter(([, value]) => value).forEach(([label, value]) => list.append(element('dt', label), element('dd', value)));
      box.append(list);
    }
    $('result').replaceChildren(box);
  }

  let busy = false;
  async function enter(body) {
    if (busy) return;
    busy = true;
    try {
      const data = await (await call('/enter', body)).json();
      const { person } = data;
      if (!data.firstToday) showResult('warn', `Already entered today at ${data.enteredAt}`, person);
      else if (person.attending === false) showResult('warn', 'Entry saved – not registered for the conference', person);
      else showResult('ok', 'Entry saved', person);
      navigator.vibrate?.(data.firstToday ? 120 : [120, 80, 120]);
      refresh().catch(() => {});
    } catch (error) {
      showResult('bad', error.message);
      navigator.vibrate?.([250, 100, 250]);
    } finally {
      busy = false;
      if (body.refId) $('result').scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }

  $('usb').addEventListener('keydown', event => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const code = $('usb').value.trim();
    $('usb').value = '';
    if (code) enter({ code });
  });

  let stream = null;
  let lastCode = '';
  let lastTime = 0;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  function readFrame() {
    if (!stream) return;
    const video = $('video');
    if (video.readyState >= 2 && !busy) {
      const scale = Math.min(1, 640 / video.videoWidth);
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const image = context.getImageData(0, 0, canvas.width, canvas.height);
      const found = window.jsQR(image.data, image.width, image.height, { inversionAttempts: 'dontInvert' });
      const now = Date.now();
      // The same pass stays in view for some seconds: count it once.
      if (found?.data && found.data === lastCode && now - lastTime < 6000) lastTime = now;
      else if (found?.data) {
        lastCode = found.data;
        lastTime = now;
        enter({ code: found.data });
      }
    }
    setTimeout(() => requestAnimationFrame(readFrame), 120);
  }

  function stopCamera() {
    stream?.getTracks().forEach(track => track.stop());
    stream = null;
    $('cameraBox').hidden = true;
    $('camera').textContent = 'Start camera';
  }

  $('camera').addEventListener('click', async () => {
    $('cameraError').textContent = '';
    if (stream) return stopCamera();
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } } });
      $('video').srcObject = stream;
      $('cameraBox').hidden = false;
      $('camera').textContent = 'Stop camera';
      await $('video').play();
      readFrame();
    } catch (_) {
      stopCamera();
      $('cameraError').textContent = 'The camera could not open. Please allow the camera for this page in your browser.';
    }
  });

  $('searchForm').addEventListener('submit', async event => {
    event.preventDefault();
    $('searchError').textContent = '';
    $('people').replaceChildren();
    try {
      const { people } = await (await call('/search', { text: $('searchText').value })).json();
      if (!people.length) $('searchError').textContent = 'Nobody found.';
      $('people').append(...people.map(person => {
        const item = element('li');
        const text = element('span', person.name);
        text.append(element('small', `${person.ref_id} · ${person.organization} · ${person.phone}`));
        const button = element('button', 'Enter', 'light');
        button.type = 'button';
        button.setAttribute('aria-label', `Save entry for ${person.name}`);
        button.addEventListener('click', () => enter({ refId: person.ref_id }));
        item.append(text, button);
        return item;
      }));
    } catch (error) {
      $('searchError').textContent = error.message;
    }
  });

  if (password) refresh().catch(error => { if (error.status === 401) logOut(); else $('loginError').textContent = error.message; });
})();
