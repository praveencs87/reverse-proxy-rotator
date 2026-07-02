# Reverse Proxy Rotator (Anti-Bot Bypass)

**Bypass Cloudflare and bot protections instantly. Submit any URL and get the raw HTML back through premium residential proxy rotation and TLS fingerprinting.**

Tired of getting 403 Forbidden or CAPTCHA pages when you try to scrape a simple URL? This actor acts as an API middleware. You pass it a URL, and it leverages `got-scraping` (which natively mimics real browser TLS fingerprints) and Apify's Residential Proxies to fetch the page successfully.

## What can this Actor do?

- ✅ **TLS Fingerprinting** - Built on `got-scraping` to perfectly mimic the TLS headers of a real Chrome/Firefox browser.
- ✅ **Residential Proxy Rotation** - Use residential IP addresses to completely hide your scraping footprint.
- ✅ **Geo-Targeting** - Supply a two-letter country code (e.g., `US` or `DE`) to fetch localized content.
- ✅ **Custom Headers** - Pass your own cookies or custom authentication headers.
- ✅ **Synchronous API Integration** - Designed to be used synchronously. You can hit this Actor via the Apify API and get the raw HTML/JSON response instantly back to your own application!

## Why use an Actor instead of just proxies?

Raw proxies can still get blocked if your HTTP client (like Node's `axios` or Python's `requests`) leaks that it is a bot via its TLS fingerprint. This actor combines the power of premium proxies with perfect browser-like headers to guarantee delivery.

## How to use it via API

You can call this actor directly from your own code and get the result immediately:

```bash
curl "https://api.apify.com/v2/acts/happitap~reverse-proxy-rotator/run-sync-get-dataset-items?token=YOUR_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://httpbin.org/headers",
    "method": "GET",
    "proxyGroup": "RESIDENTIAL",
    "countryCode": "US"
  }'
```

## How much does it cost?

This actor uses a **Pay-Per-Event (PPE)** pricing model.
- **$1.00 per 1,000 successful proxy requests.**

## Output Example

The actor will push the raw response body into the default **Key-Value Store** as the `OUTPUT` record, and push a summary to the Dataset:

```json
{
  "url": "https://httpbin.org/headers",
  "status": 200,
  "contentType": "application/json",
  "proxyUsed": "http://spxw...:password@proxy.apify.com:8000"
}
```
