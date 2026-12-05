import { matchesOrigin } from '../pattern.js';

const $ = (id) => document.getElementById(id);
const rulesEl = $('rules');
const ruleTemplate = $('rule-template');
const headerTemplate = $('header-template');

const newHeader = () => ({ enabled: true, type: 'request', operation: 'set', name: '', value: '' });
const newRule = () => ({ enabled: true, origin: '', headers: [newHeader()] });

const { config: stored, lastError } = await chrome.storage.local.get(['config', 'lastError']);
const config = stored || { enabled: true, rules: [] };

const setStatus = (text) => {
  $('status').textContent = text;
  if (text) setTimeout(() => ($('status').textContent = ''), 2000);
};

const showError = (error) => {
  $('error').textContent = error ? `Failed to apply rules: ${error}` : '';
};

const renderHeader = (rule, header, container) => {
  const row = headerTemplate.content.firstElementChild.cloneNode(true);
  const [enabled, type, operation, name, value] = [
    '.header-enabled', '.header-type', '.header-operation', '.header-name', '.header-value',
  ].map((s) => row.querySelector(s));

  enabled.checked = header.enabled;
  type.value = header.type;
  operation.value = header.operation || 'set';
  name.value = header.name;
  value.value = header.value;
  value.disabled = operation.value === 'remove';

  enabled.addEventListener('change', () => (header.enabled = enabled.checked));
  type.addEventListener('change', () => (header.type = type.value));
  operation.addEventListener('change', () => {
    header.operation = operation.value;
    value.disabled = operation.value === 'remove';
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
  const matched = config.rules.filter((r) => r.enabled && matchesOrigin(r.origin, url));
  $('test-result').textContent = matched.length
    ? `Matched: ${matched.map((r) => r.origin).join(', ')}`
    : 'No rule matches this URL';
};

const render = () => {
  rulesEl.replaceChildren();
  config.rules.forEach(renderRule);
  updateTestResult();
};

$('enabled').checked = config.enabled;
$('enabled').addEventListener('change', () => (config.enabled = $('enabled').checked));
$('add-rule').addEventListener('click', () => {
  config.rules.push(newRule());
  render();
});
$('save').addEventListener('click', async () => {
  await chrome.storage.local.set({ config });
  setStatus('Saved');
});
$('test-url').addEventListener('input', updateTestResult);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && 'lastError' in changes) showError(changes.lastError.newValue);
});

showError(lastError);
render();
