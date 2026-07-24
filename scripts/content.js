function main() {
    // Add a search box on page
    const search = document.createElement("input");
    search.placeholder = "search custom labels";
    search.style.width = "300px";
    search.id = "search-custom-labels"

    if (document.getElementById(search.id) != null) {
        return;
    }

    const search_container = document.querySelector("#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight");
    if (search_container == null) {
        return;
    }

    search_container.appendChild(search);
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


const observer = new MutationObserver(debounce(
    main,
    250
));

observer.observe(document.querySelector("body"), { childList: true, subtree: true });

