import createAction from "../actions/create.js";
import openAction from "../actions/open.js";
import {
	addComponent,
	addVue3Page,
	addVue3PageSetup,
	addStore,
} from "../actions/add.js";

//- add 子命令配置：key 为命令名，注册命令与 `kick add` 展示共用，避免两处重复维护
//- defaultDest 返回不传 -d 时的默认输出目录
const ADD_COMMANDS = {
	addc: {
		description: "添加 Vue3 组件",
		example: "kick addc NavBar -d src/components",
		defaultDest: name => `src/components/${name.toLowerCase()}`,
		action: addComponent,
	},
	addp: {
		description: "添加 Vue3 页面（Options API）",
		example: "kick addp Home -d src/views/home",
		defaultDest: name => `src/views/${name.toLowerCase()}`,
		action: addVue3Page,
	},
	addps: {
		description: "添加 Vue3 页面（setup 语法）",
		example: "kick addps Home -d src/views/home",
		defaultDest: name => `src/views/${name.toLowerCase()}`,
		action: addVue3PageSetup,
	},
	adds: {
		description: "添加 Pinia store",
		example: "kick adds favor -d src/stores/modules/favor",
		defaultDest: name => `src/stores/modules/${name.toLowerCase()}`,
		action: addStore,
	},
};

export default program => {
	program
		.command("c [template-name]")
		.description("创建模板，不带模板名时列出所有可用模板")
		.action(createAction);

	program
		.command("o <url-name>")
		.description("打开官方链接")
		.option("-r, --refresh", "先从远端同步最新书签")
		.action(openAction);

	program
		.command("add")
		.description("列出所有 add 相关命令及使用示例")
		.action(() => {
			const R = "\x1b[0m"; //- 重置
			const C = s => `\x1b[1;36m${s}${R}`; //- 青色粗体：标题
			const G = s => `\x1b[32m${s}${R}`; //- 绿色：命令
			const D = s => `\x1b[90m${s}${R}`; //- 灰色：示例

			const list = Object.entries(ADD_COMMANDS)
				.map(
					([command, { description, example }]) =>
						`  ${G(`kick ${command} <name> [-d dir]`)}
    ${description}
    ${D(`示例：${example}`)}`,
				)
				.join("\n\n");

			console.log(`${C("add 相关命令：")}\n\n${list}`);
		});

	//- 依据配置批量注册 add 子命令
	for (const [command, { description, defaultDest, action }] of Object.entries(
		ADD_COMMANDS,
	)) {
		program
			.command(`${command} <name>`)
			.description(description)
			.option("-d, --dest <dest>", "输出目录")
			.action((name, options) =>
				action(name, options.dest || defaultDest(name)),
			);
	}
};
