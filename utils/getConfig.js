const vscode = require('vscode');
const { ConfigName } = require('./Constant')
const getConfig = async () => {
    let configData
    //处理cjs和js文件
    const [jsFiles, cjsFiles] = await Promise.all([
        vscode.workspace.findFiles(`${ConfigName}.js`),
        vscode.workspace.findFiles(`${ConfigName}.cjs`)
    ])
    const allJsFiles = [...jsFiles, ...cjsFiles]
    if (allJsFiles.length > 0) {
        configData = require(allJsFiles[0].fsPath)
    }
    if (!configData) {
        //处理JSON
        const jsonFiles = await vscode.workspace.findFiles(`${ConfigName}.json`)
        if (jsonFiles.length > 0) {
            const data = await vscode.workspace.fs.readFile(jsonFiles[0])
            configData = JSON.parse(data.toString())
        }
    }

    return configData
}

module.exports = getConfig;