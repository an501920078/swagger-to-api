const assert = require('node:assert/strict');
const vscode = require('vscode');

suite('Extension Test Suite', () => {
	test('Registers all swagger-to-api commands', async () => {
		const extension = vscode.extensions.getExtension('liujieqiang.swagger-to-api-files');
		assert.ok(extension, 'Extension should be present');
		await extension.activate();

		const commands = await vscode.commands.getCommands(true);
		assert.ok(commands.includes('swagger-to-api.transition'));
		assert.ok(commands.includes('swagger-to-api.addtemplates'));
		assert.ok(commands.includes('swagger-to-api.addconfig'));
	});
});
