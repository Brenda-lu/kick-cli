import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import ejs from "ejs";

//- ejs 模板目录：add.js 位于 lib/actions，模板统一放在 lib/template
const TEMPLATE_DIR = path.resolve(
	path.dirname(fileURLToPath(import.meta.url)),
	"../template",
);

//- 任意分隔符 -> PascalCase，如 nav-bar -> NavBar，用于 store / 类型命名
const toPascalCase = name =>
	name
		.replace(/[-_\s]+(.)?/g, (_, c) => (c ? c.toUpperCase() : ""))
		.replace(/^./, c => c.toUpperCase());

//- 渲染模板时统一注入的基础变量
function templateData(name) {
	return {
		name,
		lowerName: name.toLowerCase(),
		pascalName: toPascalCase(name),
	};
}

//- 写文件：自动创建父目录；flag "wx" 保证文件已存在时直接失败，避免覆盖已有代码
async function writeTemplate(filePath, content) {
	await mkdir(path.dirname(filePath), { recursive: true });
	try {
		await writeFile(filePath, content, { flag: "wx" });
	} catch (error) {
		if (error.code === "EEXIST") {
			throw new Error(`文件已存在：${filePath}`);
		}
		throw error;
	}
}

//- 渲染模板并写入 dest 目录下的 filename，extra 用于注入 cpnPath / routePath 等额外变量
async function generate(templateFile, name, dest, filename, extra = {}) {
	const content = await ejs.renderFile(path.join(TEMPLATE_DIR, templateFile), {
		...templateData(name),
		...extra,
	});
	const filePath = path.join(dest, filename);
	await writeTemplate(filePath, content);
	console.log(`已生成：${filePath}`);
}

async function addComponent(name, dest) {
	await generate("component3_ts_su.vue.ejs", name, dest, `${name}.vue`);
}

//- 页面除 .vue 外还要生成对应的 router 文件：views 目录 -> 同级的 router 目录
async function addRouter(name, viewsDest) {
	const routerDest = viewsDest.replace("views", "router");
	//- 组件用 @ 别名导入（src -> @），路由 path 去掉 src/views 前缀
	const cpnPath = viewsDest.replace(/^src/, "@") + `/${name}.vue`;
	const routePath = viewsDest.startsWith("src/views")
		? viewsDest.replace(/^src\/views/, "")
		: `/${name.toLowerCase()}`;
	await generate("vue-router4.js.ejs", name, routerDest, `${name}.ts`, {
		cpnPath,
		routePath,
	});
}

async function addVue3Page(name, dest) {
	await generate("component3_ts.vue.ejs", name, dest, `${name}.vue`);
	await addRouter(name, dest);
}

async function addVue3PageSetup(name, dest) {
	await generate("component3_ts_su.vue.ejs", name, dest, `${name}.vue`);
	await addRouter(name, dest);
}

async function addStore(name, dest) {
	await generate("vue-store.js.ejs", name, dest, "index.ts");
	await generate("vue-types.js.ejs", name, dest, "types.ts");
}

export { addComponent, addVue3Page, addVue3PageSetup, addStore };
