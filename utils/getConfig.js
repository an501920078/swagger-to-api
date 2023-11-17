const vscode = require('vscode');
const { JsonName } = require('./Constant')
const getConfig = async () => {
    let configData = {}
    const files = await vscode.workspace.findFiles(JsonName)
    if (files.length > 0) {
        const data = await vscode.workspace.fs.readFile(files[0])
        configData = JSON.parse(data.toString())
    }
    return configData
}

module.exports = getConfig;