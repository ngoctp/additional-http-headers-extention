const updateRules = async (rules) => {
    const data = await chrome.declarativeNetRequest.getDynamicRules();
    console.log("Current rules: ", data);
    chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: rules.map((data) => data.id), // remove existing rules
    addRules: rules,
  });
};

const getRules = async () => {
  const rules = [
    {
        id: 1,
        priority: 1,
        action: {
          type: chrome.declarativeNetRequest.RuleActionType.MODIFY_HEADERS,
          requestHeaders: [
            {
              operation: chrome.declarativeNetRequest.HeaderOperation.SET,
              header: 'x-test-request-header',
              value: 'test-value',
            },
          ]
        },
        condition: {
          urlFilter: '|*',
        }
      },
      {
        id: 2,
        priority: 1,
        action: {
          type: chrome.declarativeNetRequest.RuleActionType.MODIFY_HEADERS,
          responseHeaders: [
            {
              operation: chrome.declarativeNetRequest.HeaderOperation.SET,
              header: 'x-test-response-header',
              value: 'test-value',
            },
          ]
        },
        condition: {
          urlFilter: '|*',
        }
      },
  ];

  return rules;
};

const applyRules = async () => {
  const rules = await getRules();
  await updateRules(rules);
};

chrome.storage.onChanged.addListener((changes, namespace) => {
  for (let [key, { oldValue, newValue }] of Object.entries(changes)) {
    console.log(
      `Storage key "${key}" in namespace "${namespace}" changed.`,
      `Old value was "${oldValue}", new value is "${newValue}".`
    );
  }
});

// Watch for changes to the user's options & apply them
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && changes.options?.newValue) {
    const debugMode = Boolean(changes.options.newValue.debug);
    console.log('enable debug mode?', debugMode);
    setDebugMode(debugMode);
  }
});


