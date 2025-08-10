import { Plugin } from "obsidian";

const parseSource = (
	s: string
): { start: number; current: number; end: number } => {
	const [start, current, end] = s
		.split(",")
		.map((s) => s.trim())
		.map(parseFloat);
	return { start, current, end };
};

export default class ExamplePlugin extends Plugin {
	async onload() {
		this.registerMarkdownCodeBlockProcessor(
			"progress",
			(source, el, ctx) => {
				const { start, current, end } = parseSource(source);

				const container = el.createEl("div");
				container.classList.add("container");

				const percentage = Math.min(
					100,
					Math.max(
						0,
						Math.round(((current - start) / (end - start)) * 100)
					)
				);

				const innerContainer = container.createEl("div");
				innerContainer.classList.add("innerContainer");
				innerContainer.style.width = `${percentage}%`;

				const textNode = container.createEl("span");
				textNode.textContent = `${percentage}%`;
				textNode.classList.add("textNode");
			}
		);
	}
}
