# Privacy Policy — Additional HTTP headers

**Last updated:** December 5, 2025  
**Extension:** Additional HTTP headers (Chrome extension, Manifest V3)

This privacy policy describes how the **Additional HTTP headers** extension (“the extension”, “we”) handles information when you install and use it.

## Summary

The extension is configured entirely by you. Your header rules and settings are stored **only on your device**. We do **not** operate a backend server for this extension, do **not** receive your configuration or browsing data, and do **not** use analytics or advertising SDKs in the extension code.

## Information the extension stores locally

When you use the extension, the following data may be saved in **Chrome local storage** (`chrome.storage.local`) on your computer:

- Whether header modification is enabled (master on/off switch)
- Your origin rules (patterns such as `https://*.example.com`)
- Per-rule settings: enabled/disabled state and rule order
- Header definitions you enter: name, value, request vs. response, set vs. remove, text vs. secret, and enabled/disabled state

This data exists so the extension can apply your rules after you close the browser or restart Chrome. **Secret** values are still stored as plain text in local storage (they are only masked in the options UI); anyone with access to your browser profile or dev tools could read them. Do not store credentials you are not willing to keep on that device.

## How your data is used

Local configuration is used **only** to:

1. Build Chrome `declarativeNetRequest` rules that add, set, or remove HTTP headers on requests and responses that match your origin patterns
2. Render and restore the options page

Header changes apply **only** when you turn on “Modify headers on matching requests” and only for rules you have saved (subject to each rule’s enabled state).

## Information we do not collect

The extension does **not**:

- Send your rules, header names, header values, or browsing history to the developer or any third party
- Sell or share personal data
- Use third-party analytics, crash reporting, or advertising libraries in the shipped extension
- Require an account or login

Network traffic from your browser still goes to the websites you visit; the extension may alter request/response headers on that traffic according to your rules. Those sites have their own privacy policies.

## Permissions

| Permission | Purpose |
|------------|---------|
| **storage** | Save your rules and on/off state on this device |
| **declarativeNetRequest** | Apply your header set/remove rules to matching network requests and responses |
| **Host access (`<all_urls>`)** | Let you target any origin you configure (e.g. localhost, staging, internal APIs). The extension does not modify traffic when disabled or when no rule matches |

## Data retention and deletion

Data remains on your device until you:

- Remove or change it in the extension options (and click **Save** where applicable), or
- Uninstall the extension, or
- Clear extension/site data for this extension in Chrome settings

Uninstalling the extension removes its local storage data associated with the extension.

## Children

The extension is a developer tool and is not directed at children under 13. We do not knowingly collect personal information from children.

## Changes to this policy

We may update this policy when the extension changes (for example, new features or permissions). The “Last updated” date at the top will change when we do. Continued use after an update means you accept the revised policy.

## Contact

For privacy questions about this extension, open an issue in the project repository where this policy is published, or contact the maintainer listed in that repository.