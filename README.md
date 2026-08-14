# pathguard-sdk (JS/Node)

Official JS/Node client for the [PathGuard](https://pathguard-v2.up.railway.app) API — a crypto transaction safety layer that catches scam addresses, formatting errors, clipboard hijacks, and decimal mistakes before you send.

## Install

```bash
npm install pathguard-sdk
```

(Not published to npm yet — for now, copy `src/index.js` into your project, or `npm install /path/to/this/folder` locally.)

Requires Node 18+ (uses native `fetch`). Also works in any modern browser bundler.

## Quick start

```js
const { PathGuardClient } = require("pathguard-sdk");

const client = new PathGuardClient(
  "pg_your_key_here",
  "https://pathguard-v2.up.railway.app"
);

const result = await client.check({
  address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976",
  amount: 0.5,
});
console.log(result);
// { risk_score: 4, flags: [], should_block: false }

if (result.should_block) {
  console.log("Don't send this one.");
}
```

## Batch scanning

```js
const batch = await client.checkBatch([
  { address: "0x71C7...8976", amount: 0.5 },
  { address: "0x9A8f...5678", amount: 1000 },
]);
batch.results.forEach((r) => console.log(r.address, r.risk_score));
```

## Reporting a scam address

```js
await client.report({ address: "0x1234...abcd", reason: "fake airdrop drainer" });
```

## Real-time alerts via webhook

```js
await client.setWebhook("https://yourapp.com/pathguard-alerts");
```

## Checking your plan usage

```js
const status = await client.billingStatus();
console.log(`${status.used_this_month} / ${status.monthly_quota} scans used`);
```

## Error handling

```js
const { PathGuardAPIError } = require("pathguard-sdk");

try {
  await client.check({ address: "not-a-real-address" });
} catch (e) {
  if (e instanceof PathGuardAPIError) {
    console.log(e.statusCode, e.message);
  }
}
```

## Full API reference

See the docs at your PathGuard deployment's `/docs.html` page for complete endpoint documentation, rate limits, and flag meanings.
