import { matchesOrigin } from '../pattern.js';

const $ = (id) => document.getElementById(id);
const rulesEl = $('rules');
const ruleTemplate = $('rule-template');
const headerTemplate = $('header-template');

const newHeader = () => ({ enabled: true, type: 'request', operation: 'set', name: '', valueType: 'text', value: '' });
const newRule = () => ({ enabled: true, origin: '', headers: [newHeader()] });

const { config: stored, enabled, lastError } = await chrome.storage.local.get(['config', 'enabled', 'lastError']);
const config = stored || { rules: [] };

// Headers saved as secret stay secret: switching back to text would reveal the value.
const savedSecrets = new WeakSet();
const lockSavedSecrets = () => {
  config.rules.forEach((rule) => rule.headers.forEach((header) => {
    if (header.valueType === 'secret') savedSecrets.add(header);
  }));
};
lockSavedSecrets();

const setStatus = (text) => {
  $('status').textContent = text;
  if (text) setTimeout(() => ($('status').textContent = ''), 2000);
};

const showError = (error) => {
  $('error').textContent = error ? `Failed to apply rules: ${error}` : '';
};

const renderHeader = (rule, header, container) => {
  const row = headerTemplate.content.firstElementChild.cloneNode(true);
  const [enabled, type, operation, name, valueType, value] = [
    '.header-enabled', '.header-type', '.header-operation', '.header-name', '.header-value-type', '.header-value',
  ].map((s) => row.querySelector(s));

  const locked = savedSecrets.has(header);
  if (locked) valueType.title = 'Saved secrets cannot be changed back to text';

  const setValueDisabled = (disabled) => {
    value.disabled = disabled;
    valueType.disabled = disabled || locked;
  };

  enabled.checked = header.enabled;
  type.value = header.type;
  operation.value = header.operation || 'set';
  name.value = header.name;
  valueType.value = header.valueType || 'text';
  value.type = valueType.value === 'secret' ? 'password' : 'text';
  value.value = header.value;
  setValueDisabled(operation.value === 'remove');

  enabled.addEventListener('change', () => (header.enabled = enabled.checked));
  type.addEventListener('change', () => (header.type = type.value));
  operation.addEventListener('change', () => {
    header.operation = operation.value;
    setValueDisabled(operation.value === 'remove');
  });
  valueType.addEventListener('change', () => {
    header.valueType = valueType.value;
    value.type = valueType.value === 'secret' ? 'password' : 'text';
  });
  name.addEventListener('input', () => (header.name = name.value));
  value.addEventListener('input', () => (header.value = value.value));
  row.querySelector('.remove-header').addEventListener('click', () => {
    rule.headers.splice(rule.headers.indexOf(header), 1);
    render();
  });

  container.appendChild(row);
};

const moveRule = (index, delta) => {
  const target = index + delta;
  if (target < 0 || target >= config.rules.length) return;
  [config.rules[index], config.rules[target]] = [config.rules[target], config.rules[index]];
  render();
};

const renderRule = (rule, index) => {
  const el = ruleTemplate.content.firstElementChild.cloneNode(true);
  const enabled = el.querySelector('.rule-enabled');
  const origin = el.querySelector('.origin');
  const headersEl = el.querySelector('.headers');

  el.querySelector('.rule-index').textContent = `#${index + 1}`;
  el.classList.toggle('disabled', !rule.enabled);
  enabled.checked = rule.enabled;
  origin.value = rule.origin;

  enabled.addEventListener('change', () => {
    rule.enabled = enabled.checked;
    el.classList.toggle('disabled', !rule.enabled);
    updateTestResult();
  });
  origin.addEventListener('input', () => {
    rule.origin = origin.value;
    updateTestResult();
  });
  el.querySelector('.move-up').addEventListener('click', () => moveRule(index, -1));
  el.querySelector('.move-down').addEventListener('click', () => moveRule(index, 1));
  el.querySelector('.remove-rule').addEventListener('click', () => {
    const label = rule.origin.trim() || '(empty origin)';
    if (!confirm(`Delete rule #${index + 1} ${label}?`)) return;
    config.rules.splice(index, 1);
    render();
  });
  el.querySelector('.add-header').addEventListener('click', () => {
    rule.headers.push(newHeader());
    render();
  });

  rule.headers.forEach((header) => renderHeader(rule, header, headersEl));
  rulesEl.appendChild(el);
};

const updateTestResult = () => {
  const url = $('test-url').value.trim();
  if (!url) {
    $('test-result').textContent = '';
    return;
  }
  const matched = config.rules
    .map((r, i) => ({ ...r, index: i + 1 }))
    .filter((r) => r.enabled && matchesOrigin(r.origin, url));
  $('test-result').textContent = matched.length
    ? `Matched: ${matched.map((r) => `#${r.index} ${r.origin}`).join(', ')}`
    : 'No rule matches this URL';
};

const render = () => {
  rulesEl.replaceChildren();
  config.rules.forEach(renderRule);
  if (!config.rules.length) {
    rulesEl.innerHTML = '<tr><td colspan="4" class="empty">No rules yet. Click "+ Add origin rule" to create one.</td></tr>';
  }
  updateTestResult();
};

const setEnabled = (value) => {
  $('enabled').checked = value;
  document.body.classList.toggle('off', !value);
};
setEnabled(enabled ?? true);
$('enabled').addEventListener('change', async () => {
  setEnabled($('enabled').checked);
  await chrome.storage.local.set({ enabled: $('enabled').checked });
  setStatus($('enabled').checked ? 'Enabled' : 'Disabled');
});
$('add-rule').addEventListener('click', () => {
  config.rules.push(newRule());
  render();
});
$('save').addEventListener('click', async () => {
  await chrome.storage.local.set({ config });
  lockSavedSecrets();
  render();
  setStatus('Saved');
});
$('test-url').addEventListener('input', updateTestResult);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'lastError' in changes) showError(changes.lastError.newValue);
});

showError(lastError);
render();
