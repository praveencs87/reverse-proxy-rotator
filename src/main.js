import { armKillSwitch, disarmKillSwitch } from './utils/timeoutManager.js';
import { Actor } from 'apify';
import { gotScraping } from 'got-scraping';

await Actor.init();

try {
    const input = await Actor.getInput();
    if (!input || !input.url) {
        throw new Error('URL input is required!');
    }

    const { 
        url, 
        method = 'GET', 
        headers = {}, 
        proxyGroup = 'RESIDENTIAL',
        countryCode
    } = input;
    
    Actor.log.info(`Received request to fetch: ${url} (Method: ${method})`);
    
    // Configure Apify Proxy
    let proxyConfiguration;
    
    if (proxyGroup === 'RESIDENTIAL') {
        const proxyOptions = { groups: ['RESIDENTIAL'] };
        if (countryCode && countryCode.length === 2) {
            proxyOptions.countryCode = countryCode.toUpperCase();
        }
        proxyConfiguration = await Actor.createProxyConfiguration(proxyOptions);
    } else if (proxyGroup === 'DATACENTER') {
        // Use default datacenter proxies
        proxyConfiguration = await Actor.createProxyConfiguration();
    } else {
        // Auto / Datacenter fallback
        proxyConfiguration = await Actor.createProxyConfiguration();
    }

    const proxyUrl = proxyConfiguration ? await proxyConfiguration.newUrl() : undefined;
    
    if (proxyUrl) {
        Actor.log.info(`Using Proxy: ${proxyUrl.split('@')[0]}@...`); // Log safely without password
    } else {
        Actor.log.warning(`No proxy URL generated! Proceeding without proxy.`);
    }

    // Fire request using got-scraping (automatically mimics browser TLS fingerprints)
    Actor.log.info('Firing HTTP request...');
    
    const response = await gotScraping({
        url,
        method,
        headers,
        proxyUrl,
        timeout: { request: 30000 },
        retry: { limit: 1 }
    });
    
    Actor.log.info(`✅ Request successful! Status Code: ${response.statusCode}`);
    
    // Save the raw response body into the default key-value store as OUTPUT
    // This allows run-sync API calls to return this exact payload
    const contentType = response.headers['content-type'] || 'text/plain';
    await Actor.setValue('OUTPUT', response.body, { contentType });
    
    // Push summary metadata to the dataset
    await Actor.pushData({
        url,
        status: response.statusCode,
        contentType,
        headers: response.headers,
        timestamp: new Date().toISOString()
    });

    // PPE Monetization: Charge for the successful request
    await Actor.charge({ eventName: 'proxy-request-success', count: 1 });
    
    log.info('Data saved and PPE charged successfully.');
} catch (error) {
    log.error('Actor failed to fetch URL:', error);
    
    // Save error output so API callers know it failed
    await Actor.setValue('OUTPUT', { error: error.message, code: error.code }, { contentType: 'application/json' });
    
    throw error;
}

await Actor.exit();
