importScripts('page-config.js');

function getErrorMessage(error) {
    return error instanceof Error ? error.message : String(error);
}

function getSenderUrl(message, sender) {
    const senderUrl = message.pageUrl || sender.url || sender.tab?.url;

    if (!senderUrl) {
        throw new Error('Unable to determine the Salesforce Setup page URL');
    }

    return senderUrl;
}

function getSalesforceApiOrigin(senderUrl) {
    const url = new URL(senderUrl);
    const setupDomainSuffix = '.salesforce-setup.com';

    if (
        url.protocol !== 'https:'
        || !url.hostname.endsWith(setupDomainSuffix)
    ) {
        throw new Error('The request did not come from a Salesforce Setup page');
    }

    const hostname = url.hostname.replace(
        /\.salesforce-setup\.com$/,
        '.salesforce.com'
    );

    return `https://${hostname}`;
}

function getApiPath(api) {
    switch (api.type) {
        case 'tooling-query':
            return `/services/data/${globalThis.SALESFORCE_API_VERSION}/tooling/query/?q=${encodeURIComponent(api.soql)}`;
        case 'standard-query':
            return `/services/data/${globalThis.SALESFORCE_API_VERSION}/query/?q=${encodeURIComponent(api.soql)}`;
        case 'rest':
            return api.path;
        default:
            throw new Error(`Unsupported API type '${api.type}'`);
    }
}

async function fetchJson(url, requestOptions) {
    const response = await fetch(url, requestOptions);

    if (!response.ok) {
        const responseText = await response.text();
        throw new Error(responseText || `Salesforce API returned ${response.status}`);
    }

    return response.json();
}

async function fetchAllRecords(origin, initialPath, requestOptions) {
    const records = [];
    let nextPath = initialPath;

    while (nextPath) {
        const data = await fetchJson(new URL(nextPath, origin), requestOptions);

        if (Array.isArray(data)) {
            records.push(...data);
            nextPath = null;
            continue;
        }

        if (!Array.isArray(data.records)) {
            throw new Error('Salesforce API response does not contain records');
        }

        records.push(...data.records);
        nextPath = data.nextRecordsUrl ?? null;
    }

    return records;
}

async function loadOptions(configId, senderUrl) {
    const config = globalThis.PAGE_CONFIGS[configId];
    if (!config) {
        throw new Error(`Unknown page configuration '${configId}'`);
    }

    const cookie = await chrome.cookies.get({
        url: senderUrl,
        name: 'sid',
    });

    if (!cookie) {
        throw new Error('Salesforce session cookie was not found');
    }

    const origin = getSalesforceApiOrigin(senderUrl);
    const requestOptions = {
        method: config.api.method ?? 'GET',
        headers: {
            Authorization: `Bearer ${cookie.value}`,
            ...config.api.headers,
        },
    };

    const records = await fetchAllRecords(
        origin,
        getApiPath(config.api),
        requestOptions
    );

    return { records };
}

function handleMessages(message, sender, sendResponse) {
    if (message.type !== 'load-options') {
        return false;
    }

    let senderUrl;
    try {
        senderUrl = getSenderUrl(message, sender);
    } catch (error) {
        sendResponse({ error: getErrorMessage(error) });
        return false;
    }

    loadOptions(message.configId, senderUrl)
        .then((data) => sendResponse({ data }))
        .catch((error) => sendResponse({ error: getErrorMessage(error) }));

    return true;
}

chrome.runtime.onMessage.addListener(handleMessages);
