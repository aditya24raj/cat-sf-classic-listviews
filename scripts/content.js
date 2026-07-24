const DATA_LIST_ID = 'custom-labels-datalist';
const SEARCH_ID = 'custom-labels-search';

let customlabels;

async function main() {
    const search_container = document.querySelector("#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight");
    if (search_container == null) {
        return;
    }

    if (document.getElementById(SEARCH_ID) != null) {
        return;
    }

    // fetch all custom labels
    if (!customlabels) {
        const response = await chrome.runtime.sendMessage({ 'type': 'query' });

        if (response.error) {
            console.log(`failed to fetch custom labels : ${response.error}`);
            customlabels = null;
            return;
        }

        customlabels = response.data;
    }

    const datalist = document.createElement('datalist');
    datalist.id = DATA_LIST_ID;

    customlabels.records.forEach(element => {
        const option = document.createElement('option');
        option.value = element.Name;
        datalist.appendChild(option);
    });


    // Add a search box on page
    const search = document.createElement("input");
    search.placeholder = "search custom labels";
    search.style.width = "300px";
    search.id = SEARCH_ID;
    search.setAttribute('list', DATA_LIST_ID);

    search.addEventListener('change', (event) => {
        const customlabel = event.target.value;
        if (!customlabel) {
            return;
        }

        try {
            const customlabelId = customlabels.records.filter((i) => i.Name === customlabel)[0].Id;
            if (customlabelId) {
                window.open(`/lightning/setup/ExternalStrings/page?address=/${customlabelId}`);
            }
        } catch (error) {
            alert(`failed to find '${customlabel}'`);
        }
    });

    search_container.appendChild(search);
    search_container.appendChild(datalist);
}

const debounce = (callback, wait) => {
    let timeoutId = null;
    return (...args) => {
        window.clearTimeout(timeoutId);
        timeoutId = window.setTimeout(() => {
            callback.apply(null, args);
        }, wait);
    };
}

main();

const observer = new MutationObserver(debounce(
    main,
    500
));

observer.observe(document.querySelector("body"), { childList: true, subtree: true });

