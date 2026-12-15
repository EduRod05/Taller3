/** @file Lógica de la interfaz web. */

const STATUSES = ['Quarantined', 'Scanning', 'Cataloged', 'Decommissioned'];
const PROPERTIES = ['Radioactive', 'Organic', 'Crystalline', 'Volatile'];

const $ = (selector) => document.querySelector(selector);
const form = $('#sample-form');
const filters = {
  status: $('#filter-status'),
  sector: $('#filter-sector'),
  property: $('#filter-property'),
};

let editingId = null;

/** Devuelve el cliente de la API seleccionada. */
const api = () => ($('#protocol').value === 'rest' ? restApi : graphqlApi);

/** Crea un elemento con texto (sin innerHTML, para evitar XSS). */
function element(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function fillSelect(select, values, emptyLabel) {
  if (emptyLabel) select.add(new Option(emptyLabel, ''));
  values.forEach((value) => select.add(new Option(value, value)));
}

function showMessage(text, isError = false) {
  $('#message').textContent = text;
  $('#message').className = isError ? 'error' : '';
}

/** Ejecuta una acción, informa el resultado y recarga la lista. */
async function run(action, successText) {
  try {
    await action();
    await refresh();
    showMessage(successText);
  } catch (error) {
    showMessage(error.message, true);
  }
}

/** Consulta las muestras aplicando los filtros activos. */
async function refresh() {
  const filter = Object.fromEntries(
    Object.entries(filters)
      .filter(([, select]) => select.value)
      .map(([name, select]) => [name, select.value]),
  );
  const samples = await api().list(filter);
  $('#samples').replaceChildren(...samples.map(renderSample));
  if (!samples.length) $('#samples').append(element('li', 'Sin resultados.'));
}

function renderSample(sample) {
  const item = element('li');
  const properties = sample.properties.join(', ') || 'ninguna';
  const edit = element('button', 'Editar');
  const remove = element('button', 'Eliminar');
  remove.className = 'danger';
  edit.addEventListener('click', () => startEditing(sample));
  remove.addEventListener('click', () => {
    if (!confirm(`¿Eliminar "${sample.title}"?`)) return;
    if (sample.id === editingId) resetForm();
    run(() => api().remove(sample.id), 'Muestra eliminada.');
  });
  item.append(
    element('h3', sample.title),
    element('p', sample.description),
    element('p', `${sample.status} · ${sample.sector} · Propiedades: ${properties}`),
    element('small', `Recolectada: ${sample.collectedAt.slice(0, 10)} · ${sample.id}`),
    element('br'),
    edit,
    remove,
  );
  return item;
}

function startEditing(sample) {
  editingId = sample.id;
  for (const name of ['title', 'description', 'status', 'sector']) {
    form.elements[name].value = sample[name];
  }
  form.elements.collectedAt.value = sample.collectedAt.slice(0, 10);
  form.querySelectorAll('[name=properties]').forEach((box) => {
    box.checked = sample.properties.includes(box.value);
  });
  $('#form-title').textContent = 'Editar muestra';
  $('#cancel').hidden = false;
  form.scrollIntoView();
}

function resetForm() {
  editingId = null;
  form.reset();
  $('#form-title').textContent = 'Nueva muestra';
  $('#cancel').hidden = true;
}

function readForm() {
  const data = new FormData(form);
  return { ...Object.fromEntries(data), properties: data.getAll('properties') };
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  run(async () => {
    const input = readForm();
    await (editingId ? api().update(editingId, input) : api().create(input));
    resetForm();
  }, 'Muestra guardada.');
});

$('#cancel').addEventListener('click', resetForm);
[$('#protocol'), ...Object.values(filters)].forEach((select) =>
  select.addEventListener('change', () =>
    run(async () => {}, `Consultado con ${$('#protocol').value.toUpperCase()}.`),
  ),
);

fillSelect(form.elements.status, STATUSES);
fillSelect(form.elements.sector, Object.values(SECTORS));
fillSelect(filters.status, STATUSES, 'Todos');
fillSelect(filters.sector, Object.values(SECTORS), 'Todos');
fillSelect(filters.property, PROPERTIES, 'Todas');
PROPERTIES.forEach((property) => {
  const label = element('label');
  const box = Object.assign(document.createElement('input'), {
    type: 'checkbox',
    name: 'properties',
    value: property,
  });
  label.append(box, ` ${property} `);
  $('#properties').append(label);
});

run(async () => {}, '');
