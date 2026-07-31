const SEARCH_ROOT_ID = 'classic-listview-search-root';
const DATA_LIST_ID = 'classic-listview-search-datalist';
const SEARCH_ID = 'classic-listview-search';

const recordsByConfig = new Map();
const pendingLoadsByConfig = new Map();
const failedLoadsByConfig = new Set();

let activePath;
let routeVersion = 0;
let initializationPromise = null;
let initializationRequested = false;

function findPageConfig(pathname) {
    return Object.entries(globalThis.PAGE_CONFIGS)
        .find(([, config]) => config.path.includes(pathname));
}

function removeSearch() {
    document.getElementById(SEARCH_ROOT_ID)?.remove();
}

function loadOptions(configId) {
    if (recordsByConfig.has(configId)) {
        return Promise.resolve(recordsByConfig.get(configId));
    }

    if (failedLoadsByConfig.has(configId)) {
        return Promise.resolve(null);
    }

    if (pendingLoadsByConfig.has(configId)) {
        return pendingLoadsByConfig.get(configId);
    }

    const loadPromise = chrome.runtime.sendMessage({
        type: 'load-options',
        configId,
        pageUrl: window.location.href,
    }).then((response) => {
        if (response?.error) {
            throw new Error(response.error);
        }

        const records = response?.data?.records;
        if (!Array.isArray(records)) {
            throw new Error('The options API returned an invalid response');
        }

        recordsByConfig.set(configId, records);
        failedLoadsByConfig.delete(configId);
        return records;
    }).catch((error) => {
        failedLoadsByConfig.add(configId);
        throw error;
    }).finally(() => {
        pendingLoadsByConfig.delete(configId);
    });

    pendingLoadsByConfig.set(configId, loadPromise);
    return loadPromise;
}

function interpolate(template, record) {
    return template.replace(/\{([^}]+)\}/g, (_, fieldName) => {
        const value = record[fieldName];
        if (value == null) {
            throw new Error(`Redirect field '${fieldName}' is missing`);
        }

        return String(value);
    });
}

function buildRedirectUrl(redirect, record) {
    const url = new URL(redirect.pathname, window.location.origin);

    Object.entries(redirect.params ?? {}).forEach(([name, template]) => {
        url.searchParams.set(name, interpolate(template, record));
    });

    return url;
}

function renderSearch(config, records, searchContainer) {
    const root = document.createElement('div');
    root.id = SEARCH_ROOT_ID;

    const label = document.createElement('label');
    label.htmlFor = SEARCH_ID;
    label.textContent = config.ui.label;
    label.className = 'slds-assistive-text';

    const datalist = document.createElement('datalist');
    datalist.id = DATA_LIST_ID;

    records.forEach((record) => {
        const value = record[config.option.valueField];
        if (value == null) {
            return;
        }

        const option = document.createElement('option');
        option.value = String(value);

        const displayLabel = record[config.option.labelField];
        if (displayLabel != null) {
            option.label = String(displayLabel);
        }

        datalist.appendChild(option);
    });

    const search = document.createElement('input');
    search.id = SEARCH_ID;
    search.placeholder = config.ui.placeholder;
    search.style.width = config.ui.width;
    search.setAttribute('list', DATA_LIST_ID);

    search.addEventListener('change', (event) => {
        const selectedValue = event.target.value;
        if (!selectedValue) {
            return;
        }

        const selectedRecord = records.find(
            (record) => String(record[config.option.valueField]) === selectedValue
        );

        if (!selectedRecord) {
            alert(`Failed to find '${selectedValue}'`);
            return;
        }

        try {
            const redirectUrl = buildRedirectUrl(config.redirect, selectedRecord);
            event.target.value = '';
            window.open(redirectUrl.href, config.redirect.target);
        } catch (error) {
            alert(error.message);
        }
    });

    root.appendChild(label);
    root.appendChild(search);
    root.appendChild(datalist);
    searchContainer.appendChild(root);
}

function main() {
    if (initializationPromise) {
        initializationRequested = true;
        return initializationPromise;
    }

    initializationPromise = initialize()
        .catch((error) => {
            console.error('Failed to initialize list-view search:', error);
        })
        .finally(() => {
            initializationPromise = null;

            if (initializationRequested) {
                initializationRequested = false;
                main();
            }
        });

    return initializationPromise;
}

async function initialize() {
    const pathname = window.location.pathname;

    if (pathname !== activePath) {
        activePath = pathname;
        routeVersion += 1;
        removeSearch();
    }

    const pageEntry = findPageConfig(pathname);
    if (!pageEntry) {
        removeSearch();
        return;
    }

    const [configId, config] = pageEntry;
    const currentRouteVersion = routeVersion;
    let searchContainer = document.querySelector(config.ui.containerSelector);

    if (!searchContainer || document.getElementById(SEARCH_ROOT_ID)) {
        return;
    }

    const records = await loadOptions(configId);
    if (!records) {
        return;
    }

    if (
        currentRouteVersion !== routeVersion
        || !config.path.includes(window.location.pathname)
    ) {
        return;
    }

    searchContainer = document.querySelector(config.ui.containerSelector);
    if (!searchContainer || document.getElementById(SEARCH_ROOT_ID)) {
        return;
    }

    renderSearch(config, records, searchContainer);
}

const debounce = (callback, wait) => {
    let timeoutId = null;
    return (...args) => {
        window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
            callback.apply(null, args);
        }, wait);
    };
};

main();

const observer = new MutationObserver(debounce(main, 500));
observer.observe(document.body, { childList: true, subtree: true });

window.addEventListener('popstate', main);
window.addEventListener('hashchange', main);
