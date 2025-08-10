import { getWeek, endOfYear, startOfYear, differenceInWeeks } from "date-fns";
import { Plugin } from "obsidian";

const knownTemplates: Record<string, () => string> = {
	"{week}": () => getWeek(new Date()).toString(),
	// "{max_week}": () =>
	// 	differenceInWeeks(
	// 		endOfYear(new Date()),
	// 		startOfYear(new Date())
	// 	).toString(),
} as const;

const getEvaled = (s: string): number => {
	for (const [template, fn] of Object.entries(knownTemplates)) {
		let index = s.search(template);
		while (index !== -1) {
			s = s.replace(template, fn());
			index = s.search(template);
		}
	}

	if (!s.startsWith("eval_")) {
		return parseFloat(s);
	}

	s = s.replace("eval_", "");

	return eval(s);
};

const parseSource = (
	s: string
): { start: number; current: number; end: number } => {
	const [start, current, end] = s
		.split("#")
		.map((s) => s.trim())
		.map(getEvaled);

	return { start, current, end };
};

export default class ExamplePlugin extends Plugin {
	async onload() {
		this.registerMarkdownCodeBlockProcessor(
			"progress",
			(source, el, ctx) => {
				const { start, current, end } = parseSource(source);

				const percentage = Math.min(
					100,
					Math.max(
						0,
						Math.round(((current - start) / (end - start)) * 100)
					)
				);

				el.style.display = "flex";
				el.style.alignItems = "center";
				el.style.gap = "1rem";
				el.classList.add("text");

				const lTextNode = el.createEl("span");
				lTextNode.textContent = `${start}`;

				const container = el.createEl("div");
				container.classList.add("container");

				const innerContainer = container.createEl("div");
				innerContainer.classList.add("innerContainer");
				innerContainer.style.width = `${percentage}%`;

				const textNode = container.createEl("span");
				textNode.textContent = `${current} / ${percentage}%`;
				textNode.classList.add("textNode");

				const rTextNode = el.createEl("span");
				rTextNode.textContent = `${end}`;
			}
		);
	}
}
