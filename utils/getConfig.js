const vscode = require('vscode');
const getConfig = async () => {
    let configData = {}
    const files = await vscode.workspace.findFiles('swaggerToApiConfig.json')
    if (files.length > 0) {
        const data = await vscode.workspace.fs.readFile(files[0])
        configData = JSON.parse(data.toString())
    }
    return configData
}

module.exports = getConfig;