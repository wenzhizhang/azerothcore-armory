import * as fs from "fs";
import * as path from "path";
import { Logger } from "winston";

export interface ISpellText {
	n: string;
	d: string;
	a: string;
	dur: number;
	u: number;
}

export interface IRandomPropertyText {
	n: string;
	e: number[];
}

export interface IItemSetBonus {
	spell: number;
	count: number;
}

export interface IItemSetText {
	n: string;
	items: number[];
	bonuses: IItemSetBonus[];
}

/**
 * Chinese item text extracted from a 3.3.5 client by src/tools/extractZhDbc.ts.
 * The files are generated and gitignored, so everything degrades to "no Chinese tooltips" when absent.
 */
export class ZhItemText {
	private spells: { [key: string]: ISpellText } = {};
	private enchantments: { [key: string]: string } = {};
	private randomProperties: { [key: string]: IRandomPropertyText } = {};
	private randomSuffixes: { [key: string]: IRandomPropertyText } = {};
	private itemSets: { [key: string]: IItemSetText } = {};
	private itemClasses: { [key: string]: string } = {};
	private itemSubClasses: { [key: string]: string } = {};
	private ready: boolean;

	private constructor() {
		this.ready = false;
	}

	public static load(logger: Logger): ZhItemText {
		const text = new ZhItemText();
		const dir = path.join(process.cwd(), "data", "i18n-zh");
		const targets: { [name: string]: (data: unknown) => void } = {
			spell: (data) => (text.spells = data as ZhItemText["spells"]),
			enchantment: (data) => (text.enchantments = data as ZhItemText["enchantments"]),
			randomProperties: (data) => (text.randomProperties = data as ZhItemText["randomProperties"]),
			randomSuffix: (data) => (text.randomSuffixes = data as ZhItemText["randomSuffixes"]),
			itemSet: (data) => (text.itemSets = data as ZhItemText["itemSets"]),
			itemClass: (data) => (text.itemClasses = data as ZhItemText["itemClasses"]),
			itemSubClass: (data) => (text.itemSubClasses = data as ZhItemText["itemSubClasses"]),
		};

		const missing = [];
		for (const name of Object.keys(targets)) {
			const file = path.join(dir, `${name}.json`);
			if (!fs.existsSync(file)) {
				missing.push(name);
				continue;
			}

			try {
				targets[name](JSON.parse(fs.readFileSync(file, "utf8")));
			} catch (e) {
				missing.push(name);
			}
		}

		if (missing.length !== 0) {
			logger.warn(
				`Chinese item text unavailable (missing ${missing.join(", ")}). Item tooltips stay on aowow. ` +
					'Run "npm run extractzh -- --dbc <client dbc dir>" to enable them.',
			);
		} else {
			text.ready = true;
			logger.info("Chinese item text loaded.");
		}

		return text;
	}

	public isReady(): boolean {
		return this.ready;
	}

	public spell(id: number): ISpellText {
		return this.spells[id];
	}

	public enchantment(id: number): string {
		return this.enchantments[id];
	}

	public randomProperty(id: number): IRandomPropertyText {
		return this.randomProperties[id];
	}

	public randomSuffix(id: number): IRandomPropertyText {
		return this.randomSuffixes[id];
	}

	public itemSet(id: number): IItemSetText {
		return this.itemSets[id];
	}

	public className(classId: number): string {
		return this.itemClasses[classId];
	}

	public subClassName(classId: number, subclassId: number): string {
		return this.itemSubClasses[`${classId}_${subclassId}`];
	}

	/**
	 * Chinese description of a spell, preferring the aura text used by permanent item effects.
	 * Returns null when the client resolves tokens this extraction cannot, so the caller can drop the line.
	 */
	public spellEffect(id: number, preferAura: boolean): string {
		const spell = this.spells[id];
		if (spell === undefined) {
			return null;
		}

		const candidates = preferAura ? [spell.a, spell.d] : [spell.d, spell.a];
		for (const candidate of candidates) {
			const text = this.fillDuration(candidate ?? "", spell.dur);
			if (text !== null && text !== "" && !/\$\{[^}]*\}|\$[a-zA-Z0-9_@]+|%[sd]/.test(text)) {
				return text;
			}
		}

		return null;
	}

	private fillDuration(text: string, durationMs: number): string {
		if (text.indexOf("$d") < 0) {
			return text;
		}

		if (durationMs === -1) {
			return text.replace(/\$d/g, "永久");
		} else if (durationMs <= 0) {
			return null;
		}

		return text.replace(/\$d/g, ZhItemText.formatDuration(durationMs));
	}

	private static formatDuration(ms: number): string {
		const units: [number, string][] = [
			[86400000, "天"],
			[3600000, "小时"],
			[60000, "分钟"],
			[1000, "秒"],
		];
		for (const [size, label] of units) {
			if (ms % size === 0) {
				return `${ms / size}${label}`;
			}
		}

		return `${ms}毫秒`;
	}
}
