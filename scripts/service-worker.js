// Event listener
function handleMessages(message, sender, sendResponse) {
    if (message.type !== 'query') return;

    chrome.cookies.get({ url: sender.url, name: "sid" })
        .then(async (cookie) => {
            try {
                const response = await fetch(
                    `https://${cookie.domain}/services/data/v67.0/tooling/query/?q=SELECT+Id,Name+FROM+CustomLabel`,
                    {
                        headers: {
                            Authorization: `Bearer ${cookie.value}`,
                        },
                    }
                );

                if (!response.ok) {
                    const error = await response.text();
                    sendResponse({ 'error': error });
                    return;
                }

                const data = await response.json();
                sendResponse({ 'data': data });
            } catch (error) {
                sendResponse({ 'error': error });
            }
        })
        .catch((error) => {
            sendResponse({ 'error': error });
        })

    // Since `fetch` is asynchronous, must return an explicit `true`
    return true;
}

chrome.runtime.onMessage.addListener(handleMessages);
