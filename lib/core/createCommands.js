import createAction from "../actions/create.js";
import openAction from "../actions/open.js";
import {
	addComponent,
	addVue3Page,
	addVue3PageSetup,
	addStore,
} from "../actions/add.js";

export default program => {
	program
		.command("c <template-name>")
		.description("创建模板")
		.action(createAction);

	program
		.command("o <url-name>")
		.description("打开官方链接")
		.option("-r, --refresh", "先从远端同步最新书签")
		.action(openAction);

	program
		.command("addcpn <name>")
		.description("添加 Vue3 组件")
		.option("-d, --dest <dest>", "输出目录")
		.action((name, options) => addComponent(name, options.dest || "src/components"));

	program
		.command("add3page <name>")
		.description("添加 Vue3 页面（Options API）")
		.option("-d, --dest <dest>", "输出目录")
		.action((name, options) =>
			addVue3Page(name, options.dest || `src/views/${name.toLowerCase()}`),
		);

	program
		.command("add3page_setup <name>")
		.description("添加 Vue3 页面（setup 语法）")
		.option("-d, --dest <dest>", "输出目录")
		.action((name, options) =>
			addVue3PageSetup(name, options.dest || `src/views/${name.toLowerCase()}`),
		);

	program
		.command("addstore <name>")
		.description("添加 Pinia store")
		.option("-d, --dest <dest>", "输出目录")
		.action((name, options) =>
			addStore(name, options.dest || `src/store/modules/${name.toLowerCase()}`),
		);
};
