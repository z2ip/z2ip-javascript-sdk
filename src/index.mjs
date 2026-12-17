export class Z2ipError extends Error {
  constructor(status, body) {
    super(`Z2IP API returned HTTP ${status}`);
    this.status = status;
    this.body = body;
  }
}

export class Z2ipClient {
  constructor(apiKey, { baseUrl = 'https://z2ip.com/api/v1', timeout = 60000, fetchImpl = globalThis.fetch } = {}) {
    this.apiKey = apiKey;
    this.baseUrl = baseUrl.replace(/\/$/, '');
    this.timeout = timeout;
    this.fetch = fetchImpl;
  }

  async request(method, path, body) {
    const response = await this.fetch(this.baseUrl + path, {
      method, headers: { 'X-API-Key': this.apiKey, 'Content-Type': 'application/json', Accept: 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(this.timeout),
    });
    const text = await response.text();
    if (!response.ok) throw new Z2ipError(response.status, text);
    return JSON.parse(text);
  }

  listIpRules() { return this.request('GET', '/resources/dynamic/ip-lists'); }

  addIpRules(body) { return this.request('POST', '/resources/dynamic/ip-lists/add', body); }

  deleteIpRules(body) { return this.request('POST', '/resources/dynamic/ip-lists/delete', body); }

  listBlockedDomains() { return this.request('GET', '/resources/dynamic/blocked-domains'); }

  addBlockedDomain(body) { return this.request('POST', '/resources/dynamic/blocked-domains/add', body); }

  deleteBlockedDomain(body) { return this.request('POST', '/resources/dynamic/blocked-domains/delete', body); }

  updateIpRemark(body) { return this.request('PATCH', '/resources/dynamic/ip-lists/remark', body); }

  updateDomainRemark(body) { return this.request('PATCH', '/resources/dynamic/blocked-domains/remark', body); }
}
