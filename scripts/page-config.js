globalThis.SALESFORCE_API_VERSION = 'v67.0';

globalThis.PAGE_CONFIGS = Object.freeze({
    customLabels: {
        path: ['/lightning/setup/ExternalStrings/home', '/lightning/setup/ExternalStrings/page'],
        ui: {
            label: 'Search custom labels',
            placeholder: 'Search custom labels',
            width: '300px',
            containerSelector: '#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight',
        },
        api: {
            type: 'tooling-query',
            soql: 'SELECT Id, Name FROM CustomLabel ORDER BY Name',
        },
        option: {
            valueField: 'Name',
            labelField: 'Name',
        },
        redirect: {
            pathname: '/lightning/setup/ExternalStrings/page',
            params: {
                address: '/{Id}',
            },
            target: '_blank',
        },
    },
    customSettings: {
        path: ['/lightning/setup/CustomSettings/home', '/lightning/setup/CustomSettings/page'],
        ui: {
            label: 'Search custom settings',
            placeholder: 'Search custom settings',
            width: '300px',
            containerSelector: '#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight',
        },
        api: {
            type: 'tooling-query',
            soql: 'SELECT DurableId, Label, DeveloperName FROM EntityDefinition WHERE IsCustomSetting = true ORDER BY Label',
        },
        option: {
            valueField: 'DeveloperName',
            labelField: 'Label',
        },
        redirect: {
            pathname: '/lightning/setup/CustomSettings/page',
            params: {
                address: '/{DurableId}'
            },
            target: '_blank',
        },
    },
    permissionSets: {
        path: ['/lightning/setup/PermSets/home', '/lightning/setup/PermSets/page'],
        ui: {
            label: 'Search permission sets',
            placeholder: 'Search permission sets',
            width: '300px',
            containerSelector: '#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight',
        },
        api: {
            type: 'tooling-query',
            soql: 'SELECT Id, Name, Label FROM PermissionSet WHERE NOT(Name LIKE \'X00%\') ORDER BY Label',
        },
        option: {
            valueField: 'Name',
            labelField: 'Label',
        },
        redirect: {
            pathname: '/lightning/setup/PermSets/page',
            params: {
                address: '/{Id}'
            },
            target: '_blank',
        },
    },
    staticResources: {
        path: ['/lightning/setup/StaticResources/home', '/lightning/setup/StaticResources/page'],
        ui: {
            label: 'Search static resources',
            placeholder: 'Search static resources',
            width: '300px',
            containerSelector: '#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight',
        },
        api: {
            type: 'tooling-query',
            soql: 'SELECT Id, Name FROM StaticResource ORDER BY Name',
        },
        option: {
            valueField: 'Name',
            labelField: 'Name',
        },
        redirect: {
            pathname: '/lightning/setup/StaticResources/page',
            params: {
                address: '/{Id}'
            },
            target: '_blank',
        },
    },
    Queues: {
        path: ['/lightning/setup/Queues/home', '/lightning/setup/Queues/page'],
        ui: {
            label: 'Search queues',
            placeholder: 'Search queues',
            width: '300px',
            containerSelector: '#setupComponent > div.slds-page-header.branding-setup.onesetupSetupHeader > div > div.bRight',
        },
        api: {
            type: 'tooling-query',
            soql: 'SELECT Id, Name, DeveloperName FROM Group WHERE Type = \'queue\'',
        },
        option: {
            valueField: 'DeveloperName',
            labelField: 'Name',
        },
        redirect: {
            pathname: '/lightning/setup/Queues/page',
            params: {
                address: '/p/own/Queue/d?id={Id}'
            },
            target: '_blank',
        },
    }
});
