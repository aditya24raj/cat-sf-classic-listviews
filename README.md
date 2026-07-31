# Cat SF Classic-ListViews

Adds search box for various classic listviews

## Adding a supported page

Add an entry to `scripts/page-config.js`. The entry key is the configuration ID
sent to the service worker.

Each entry defines:

- `path`: Array of exact Salesforce Setup pathnames on which the search is displayed.
- `ui`: Search label, placeholder, width, and the container that receives it.
- `api`: `tooling-query`, `standard-query`, or `rest`, plus its SOQL or REST path.
- `option`: Record fields used as the option value and display label.
- `redirect`: Destination pathname, query parameters, and window target.

Redirect values can reference fields selected by the query:

```js
redirect: {
    pathname: '/lightning/setup/ExternalStrings/page',
    params: {
        address: '/{Id}',
    },
    target: '_blank',
}
```

Query APIs are paginated automatically when Salesforce returns a
`nextRecordsUrl`. A configured REST API must return either an array of records or
an object containing a `records` array.
