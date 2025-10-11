const canvas = document.getElementById("view");
const ctx = canvas.getContext("2d");

const controls = {
  strands: document.getElementById("strands"),
  density: document.getElementById("density"),
  twist: document.getElementById("twist"),
  pulse: document.getElementById("pulse"),
  drift: document.getElementById("drift")
};

const labels = {
  strands: document.getElementById("strandsVal"),
  density: document.getElementById("densityVal"),
  twist: document.getElementById("twistVal"),
  pulse: document.getElementById("pulseVal"),
  drift: document.getElementById("driftVal")
};

function syncLabels() {
  labels.strands.textContent = controls.strands.value;
  labels.density.textContent = controls.density.value;
  labels.twist.textContent = Number(controls.twist.value).toFixed(1);
  labels.pulse.textContent = Number(controls.pulse.value).toFixed(1);
  labels.drift.textContent = Number(controls.drift.value).toFixed(1);
}

function project(x, y, z, camera) {
  const dz = z - camera.z;
  const scale = camera.fov / (camera.fov + dz);
  return {
    x: x * scale + canvas.width / 2,
    y: y * scale + canvas.height / 2,
    scale
  };
}

function drawBackground(t) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#071226");
  grad.addColorStop(1, "#0b172b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 80; i += 1) {
    const x = (i * 193 + t * 0.02) % canvas.width;
    const y = (i * 97) % canvas.height;
    ctx.fillStyle = `rgba(167, 210, 255, ${0.03 + (i % 5) * 0.015})`;
    ctx.beginPath();
    ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
}

function render(ts) {
  const t = ts * 0.001;
  drawBackground(ts);

  const strands = Number(controls.strands.value);
  const density = Number(controls.density.value);
  const twist = Number(controls.twist.value);
  const pulse = Number(controls.pulse.value);
  const drift = Number(controls.drift.value);

  const camera = {
    z: -320 + Math.sin(t * 0.7) * 40,
    fov: 420
  };

  const depthMin = -220;
  const depthMax = 520;
  const total = density;

  for (let i = 0; i < total; i += 1) {
    const zNorm = i / Math.max(1, total - 1);
    const z = depthMin + zNorm * (depthMax - depthMin);

    for (let s = 0; s < strands; s += 1) {
      const phase = (s / strands) * Math.PI * 2;
      const angle = z * 0.025 * twist + t * (0.7 + drift * 0.55) + phase;
      const radius = 70 + Math.sin(z * 0.03 + t * 1.6) * 18 * pulse;

      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius + Math.sin(t + s) * 14;

      const p = project(x, y, z, camera);
      if (p.scale <= 0) continue;

      const hue = (200 + s * 70 + z * 0.05 + t * 50) % 360;
      const alpha = Math.min(0.95, Math.max(0.15, p.scale * 1.3));
      const r = Math.max(1, p.scale * 5.5);

      ctx.beginPath();
      ctx.fillStyle = `hsla(${hue}, 90%, 68%, ${alpha})`;
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  requestAnimationFrame(render);
}

for (const el of Object.values(controls)) {
  el.addEventListener("input", syncLabels);
}

syncLabels();
requestAnimationFrame(render);
