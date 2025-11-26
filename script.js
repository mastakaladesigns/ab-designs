const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const colorPicker = document.getElementById('color-picker');
const swatches = document.querySelectorAll('.swatch');
const brushSize = document.getElementById('brush-size');
const brushSizeValue = document.getElementById('brush-size-value');
const toolButtons = document.querySelectorAll('.tool');
const themeSelector = document.getElementById('theme-selector');
const clearButton = document.getElementById('clear-canvas');
const saveButton = document.getElementById('save-canvas');

let drawing = false;
let activeTool = 'pen';
let lastPoint = { x: 0, y: 0 };

const getCanvasBg = () => getComputedStyle(document.body).getPropertyValue('--canvas-bg').trim();
const getStrokeColor = () => (activeTool === 'eraser' ? getCanvasBg() : colorPicker.value);

function captureSnapshot() {
  const snapshot = document.createElement('canvas');
  snapshot.width = canvas.width;
  snapshot.height = canvas.height;
  const snapshotCtx = snapshot.getContext('2d');
  snapshotCtx.drawImage(canvas, 0, 0);
  return snapshot;
}

function setBrushSizeLabel() {
  brushSizeValue.textContent = `${brushSize.value}px`;
}

function setUpCanvas(options = {}) {
  const { preserve } = options;
  const snapshot = preserve ? captureSnapshot() : null;
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * ratio;
  canvas.height = rect.height * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.fillStyle = getCanvasBg();
  ctx.fillRect(0, 0, rect.width, rect.height);

  if (snapshot) {
    ctx.drawImage(snapshot, 0, 0, rect.width, rect.height);
  }
}

function getCanvasPosition(event) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  return { x, y };
}

function handlePointerDown(event) {
  drawing = true;
  const { x, y } = getCanvasPosition(event);
  lastPoint = { x, y };
  ctx.beginPath();
  ctx.moveTo(x, y);
  event.preventDefault();
}

function handlePointerMove(event) {
  if (!drawing) return;
  const { x, y } = getCanvasPosition(event);
  ctx.strokeStyle = getStrokeColor();
  ctx.lineWidth = Number(brushSize.value);
  ctx.beginPath();
  ctx.moveTo(lastPoint.x, lastPoint.y);
  ctx.lineTo(x, y);
  ctx.stroke();
  lastPoint = { x, y };
}

function stopDrawing() {
  drawing = false;
}

function setTheme(theme) {
  document.body.className = `${theme}-theme`;
  repaintBackground();
}

function handleThemeChange(event) {
  setTheme(event.target.value);
}

function handleToolSelect(event) {
  const { tool } = event.target.dataset;
  if (!tool) return;
  activeTool = tool;
  toolButtons.forEach((btn) => btn.classList.toggle('active', btn.dataset.tool === tool));
}

function clearCanvas() {
  const rect = canvas.getBoundingClientRect();
  ctx.fillStyle = getCanvasBg();
  ctx.fillRect(0, 0, rect.width, rect.height);
}

function saveCanvas() {
  const link = document.createElement('a');
  link.download = 'inhouse-sketch.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

function handleSwatchClick(event) {
  const color = event.target.dataset.color;
  if (!color) return;
  colorPicker.value = color;
}

function styleSwatches() {
  swatches.forEach((swatch) => {
    swatch.style.backgroundColor = swatch.dataset.color;
  });
}

function bindEvents() {
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', stopDrawing);
  canvas.addEventListener('pointerleave', stopDrawing);
  canvas.addEventListener('pointercancel', stopDrawing);

  themeSelector.addEventListener('change', handleThemeChange);
  toolButtons.forEach((btn) => btn.addEventListener('click', handleToolSelect));
  clearButton.addEventListener('click', clearCanvas);
  saveButton.addEventListener('click', saveCanvas);
  swatches.forEach((swatch) => swatch.addEventListener('click', handleSwatchClick));
  brushSize.addEventListener('input', setBrushSizeLabel);
  window.addEventListener('resize', () => setUpCanvas({ preserve: true }));
}

function repaintBackground() {
  const ratio = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const prev = ctx.globalCompositeOperation;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = getCanvasBg();
  ctx.fillRect(0, 0, rect.width, rect.height);
  ctx.globalCompositeOperation = prev;
}

setBrushSizeLabel();
setUpCanvas();
bindEvents();
styleSwatches();
repaintBackground();
