// ==================== MODUL KAMERA ====================
// Mengelola getUserMedia, resolusi, ganti kamera, zoom, dan fokus.

export async function initCamera(state) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Browser Anda tidak mendukung akses kamera.');
  }

  await loadCameras(state);
  await startStream(state, state.deviceId, state.facing);
}

export async function loadCameras(state) {
  const devices = await navigator.mediaDevices.enumerateDevices();
  const videoInputs = devices.filter((d) => d.kind === 'videoinput');

  if (videoInputs.length === 0) {
    throw new Error('Tidak ada kamera terdeteksi pada perangkat ini.');
  }

  const select = document.getElementById('camSelect');
  if (!select) return;

  select.innerHTML = '';
  videoInputs.forEach((d, i) => {
    const o = document.createElement('option');
    o.value = d.deviceId || '';
    o.textContent = (d.label || `Kamera ${i + 1}`) + (d.deviceId ? '' : '');
    select.appendChild(o);
  });

  select.addEventListener('change', async () => {
    state.deviceId = select.value || null;
    state.facing = state.deviceId ? null : 'user';
    await startStream(state, state.deviceId, state.facing);
  });

  // Default: pilih pertama jika belum ada deviceId
  if (!state.deviceId) {
    state.deviceId = '';
    state.facing = 'user';
  }
}

export async function startStream(state, deviceId, facing) {
  // Hentikan stream lama jika ada
  if (state.track) {
    state.track.stop();
    state.track = null;
  }
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop());
    state.stream = null;
  }

  const resList = [
    { width: { ideal: 3840 }, height: { ideal: 2160 } },
    { width: { ideal: 1920 }, height: { ideal: 1080 } },
    { width: { ideal: 1280 }, height: { ideal: 720 } },
    { width: { ideal: 640 }, height: { ideal: 480 } },
  ];

  let lastErr;
  for (const res of resList) {
    const constraints = {
      video: {
        ...res,
        frameRate: { ideal: 60, min: 30 },
        ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: facing } }),
      },
      audio: false,
    };

    try {
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      state.stream = stream;
      state.track = stream.getVideoTracks()[0];
      applySettings(state);
      attachStream(state, stream);
      return;
    } catch (e) {
      lastErr = e;
      continue;
    }
  }

  throw lastErr || new Error('Tidak dapat membuka kamera.');
}

function attachStream(state, stream) {
  const video = document.getElementById('video');
  if (!video) return;

  video.srcObject = stream;

  video.onloadedmetadata = () => {
    const v = video;
    state.width = v.videoWidth || 1280;
    state.height = v.videoHeight || 720;

    // Update chip resolusi di UI
    const resLabel = document.getElementById('resLabel');
    if (resLabel) {
      resLabel.textContent = `${state.width}×${state.height}`;
    }

    // Default mirror untuk kamera depan
    if (state.facing === 'user' || !state.deviceId) {
      state.mirror = true;
    }
    const mirrorToggle = document.getElementById('mirrorToggle');
    if (mirrorToggle) mirrorToggle.checked = state.mirror;

    // Resize canvas sesuai ukuran asli video
    const canvas = document.getElementById('preview');
    if (canvas) {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = state.width * dpr;
      canvas.height = state.height * dpr;
      canvas.style.width = state.width + 'px';
      canvas.style.height = state.height + 'px';
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }
  };
}

function applySettings(state) {
  if (!state.track) return;
  const cap = state.track.getCapabilities();
  const advanced = [];

  if ('zoom' in cap) {
    advanced.push({ zoom: Math.min(Math.max(state.zoom || 1, cap.min || 1), cap.max || 4) });
  }
  if ('focusMode' in cap) {
    advanced.push({
      focusMode: cap.focusMode.includes('continuous') ? 'continuous' : cap.focusMode[0],
    });
  }

  try {
    state.track.applyConstraints({ advanced });
  } catch (e) {
    // abaikan jika perangkat tidak mendukung
  }
}

export async function flipCamera(state) {
  state.facing = state.facing === 'user' ? 'environment' : 'user';
  state.deviceId = null;
  const select = document.getElementById('camSelect');
  if (select) select.value = '';
  await startStream(state, state.deviceId, state.facing);
}

export function applyZoom(state, value) {
  state.zoom = value;
  applySettings(state);
}

export function getStream() {
  return state.stream;
}

export function getTrack() {
  return state.track;
}

export function stopCamera(state) {
  if (state.track) {
    state.track.stop();
    state.track = null;
  }
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop());
    state.stream = null;
  }
}
