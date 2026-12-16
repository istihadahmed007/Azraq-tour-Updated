# Nexus integration

1. Verify the SDK contract, domain and existing successful enquiry responses.
2. Load one asynchronous SDK, guard native submits and use confirmed server references for the React flows.
3. Test success, duplicate submissions, failures, and privacy using isolated requests. Check production assets without creating real leads.

## Production setup
Use https://digi.vartualtutor.com/api/integrations/sdk/nexus.js on https://www.azraqtrips.com only. Set VITE_NEXUS_API_KEY to a browser-approved key restricted to that origin before building. If the travel integration requires a resource ID, set VITE_NEXUS_RESOURCE_ID for that resource. Rebuild after changing either variable. Vite exposes these values in the browser.

Without a key, the SDK script loads and the existing Azraq requests still work, but no leads are sent. Confirm receipt in Nexus against an approved real reference. Never enter test customers on production. The SDK uses the Azraq request reference as event_id. Suppression is per page and reference, with no persistent retry queue.
