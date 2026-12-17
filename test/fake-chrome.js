// A small stand-in for the parts of Chrome the extension uses,
// so the tests can run without a browser.
export function createFakeChrome(saved = {}) {
  const state = { saved: { ...saved }, rules: [], alarms: {}, badge: "" };

  const chrome = {
    runtime: { getURL: (path) => `chrome-extension://test/${path}` },
    storage: {
      local: {
        get: async (defaults) => ({ ...defaults, ...state.saved }),
        set: async (changes) => void Object.assign(state.saved, changes),
      },
    },
    alarms: {
      create: async (name, options) => void (state.alarms[name] = options),
      clearAll: async () => void (state.alarms = {}),
    },
    action: { setBadgeText: async ({ text }) => void (state.badge = text) },
    declarativeNetRequest: {
      getSessionRules: async () => state.rules,
      updateSessionRules: async ({ removeRuleIds = [], addRules = [] }) => {
        const kept = state.rules.filter((rule) => !removeRuleIds.includes(rule.id));
        state.rules = [...kept, ...addRules];
      },
    },
  };

  return { chrome, state };
}
