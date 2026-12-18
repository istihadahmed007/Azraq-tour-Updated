# Travelpayouts reporting

1. Revoke the old Travelpayouts API token and generate a replacement. Remove the old value from any legacy AVIASALES_TOKEN settings. The old value remains in Git history.
2. In the hosting provider's private server environment, set `TRAVELPAYOUTS_TOKEN` and restart the Node application. Never use a VITE_ variable, a client-side tag or a White Label template for this credential. Set it only on a server that runs reporting or fare lookups.
3. Sign in as admin or owner and open /admin → Travelpayouts. Choose 7, 30 or 90 calendar days including today (UTC). Compare the same dates with All projects stats in Travelpayouts. Allow five minutes for the local cache to expire.
4. No token means reports are unavailable. Public affiliate markers and the hosted White Label are independent. The report uses only aggregate Statistics API fields, with USD preferred and EUR as a fallback. Confirmed actions may include paid clicks. These numbers are not payout balances.

[Travelpayouts statistics API](https://support.travelpayouts.com/hc/en-us/articles/360019864079)
