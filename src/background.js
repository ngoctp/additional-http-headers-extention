import { originPatternToRegex } from './pattern.js';

const { RuleActionType, HeaderOperation, ResourceType } = chrome.declarativeNetRequest;

const ALL_RESOURCE_TYPES = Object.values(ResourceType);

const toHeaderInfo = ({ name, value, operation }) =>
  operation === 'remove'
    ? { header: name.trim(), operation: HeaderOperation.REMOVE }
    : { header: name.trim(), operation: HeaderOperation.SET, value: value ?? '' };

// Rules higher in the list get a higher priority, so they win when several
// rules set the same header on the same request.
const buildDnrRules = (config, enabled) => {
  if (!enabled) return [];

  const rules = config?.rules || [];
  return rules.flatMap((rule, index) => {
    const regexFilter = originPatternToRegex(rule.origin);
    if (!rule.enabled || !regexFilter) return [];

    const headers = (rule.headers || []).filter((h) => h.enabled && h.name?.trim());
    const requestHeaders = headers.filter((h) => h.type !== 'response').map(toHeaderInfo);
    const responseHeaders = headers.filter((h) => h.type === 'response').map(toHeaderInfo);
    if (!requestHeaders.length && !responseHeaders.length) return [];

    return [{
      id: index + 1,
      priority: rules.length - index,
      action: {
        type: RuleActionType.MODIFY_HEADERS,
        ...(requestHeaders.length && { requestHeaders }),
        ...(responseHeaders.length && { responseHeaders }),
      },
      condition: {
        regexFilter,
        resourceTypes: ALL_RESOURCE_TYPES,
      },
    }];
  });
};

const applyRules = async () => {
  const { config, enabled = true } = await chrome.storage.local.get(['config', 'enabled']);
  const addRules = buildDnrRules(config, enabled);
  const existing = await chrome.declarativeNetRequest.getDynamicRules();

  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: existing.map((r) => r.id),
      addRules,
    });
    await chrome.storage.local.set({ lastError: null });
  } catch (error) {
    console.error('Failed to apply rules', error, addRules);
    await chrome.storage.local.set({ lastError: String(error?.message || error) });
  }
};

chrome.runtime.onInstalled.addListener(applyRules);
chrome.runtime.onStartup.addListener(applyRules);

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && (changes.config || changes.enabled)) applyRules();
});
