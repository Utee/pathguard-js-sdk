
class PathGuardAPIError extends Error {
  constructor(statusCode, message) {
    super(`[${statusCode}] ${message}`);
    this.name = "PathGuardAPIError";
    this.statusCode = statusCode;
  }
}

class PathGuardClient {
  /**
   * @param {string} apiKey - your PathGuard API key (starts with 'pg_')
   * @param {string} baseUrl - your PathGuard backend URL, e.g. https://pathguard-v2.up.railway.app
   */
  constructor(apiKey, baseUrl) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  async _request(method, path, body) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "x-api-key": this.apiKey,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new PathGuardAPIError(res.status, data.detail || "Unknown error");
    }
    return data;
  }

  /** Scan a single transaction. Returns { risk_score, flags, should_block }. */
  check({ address, chain = "EVM", amount = null, rawAmountInput = null }) {
    return this._request("POST", "/v1/check", {
      address,
      chain,
      amount,
      raw_amount_input: rawAmountInput,
    });
  }

  /** Scan up to 100 transactions in one call. items: [{ address, chain, amount }]. */
  checkBatch(items) {
    return this._request("POST", "/v1/check-batch", { items });
  }

  /** Flag an address as a scam. Returns report_count and confirmed_scam status. */
  report({ address, chain = "EVM", reason = null }) {
    return this._request("POST", "/v1/report", { address, chain, reason });
  }

  /** Register a URL to receive real-time alerts on high-risk scans. */
  setWebhook(webhookUrl) {
    return this._request("PUT", "/v1/webhook", { webhook_url: webhookUrl });
  }

  /** Check your current plan, quota, and usage this month. */
  billingStatus() {
    return this._request("GET", "/v1/billing/status");
  }
}

module.exports = { PathGuardClient, PathGuardAPIError };
