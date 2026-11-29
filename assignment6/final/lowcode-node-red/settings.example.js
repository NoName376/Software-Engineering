// Node-RED settings for the Assignment #06 low-code solution (local only).
module.exports = {
    uiPort: 1880,
    uiHost: "127.0.0.1",            // listen on localhost only
    flowFile: "flows.json",
    flowFilePretty: true,
    credentialSecret: false,        // the flow stores no credentials
    adminAuth: {                    // editor and admin API need a login
        type: "credentials",
        users: [{ username: "admin", password: "<bcrypt hash, see README>", permissions: "*" }]
    },
    functionExternalModules: false, // function nodes cannot load npm modules
    externalModules: { palette: { allowInstall: false }, modules: { allowInstall: false } },
    diagnostics: { enabled: false },
    telemetry: { enabled: false },
    editorTheme: { projects: { enabled: false }, tours: false },
    logging: { console: { level: "info", metrics: false, audit: false } }
};
