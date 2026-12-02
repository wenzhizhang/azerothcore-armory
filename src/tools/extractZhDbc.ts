import * as fs from "fs";
import * as path from "path";

const ZHCN_LANG = 4; // 3.3.5 Language enum: enUS, koKR, frFR, deDE, zhCN, zhTW, ...
const LANG_GROUP_SIZE = 16;

interface IDbcLayout {
	file: string;
	/** Column names taken from the matching aowow CSV dump shipped in data/. */
	csvColumns?: string;
	/** Localized column group: index of its first language slot. */
	langGroup?: { name: string; start: number };
	/** Tables without a CSV dump need their non-localized columns spelled out. */
	columns?: string[];
	/** Field count for tables whose columns are not all named. */
	fields?: number;
}

// WotLK 3.3.5 (12340). Field counts are checked while reading, so a DBC from another build fails loudly.
const layouts: { [key: string]: IDbcLayout } = {
	spell: { file: "Spell.dbc", csvColumns: "Spell_3.3.5_12340.csv" },
	spellItemEnchantment: { file: "SpellItemEnchantment.dbc", csvColumns: "SpellItemEnchantment_3.3.5_12340.csv" },
	spellDuration: { file: "SpellDuration.dbc", columns: ["ID", "Duration", "CastingTimeScale", "Phase"] },
	itemRandomProperties: { file: "ItemRandomProperties.dbc", langGroup: { name: "Name", start: 7 }, fields: 24 },
	itemRandomSuffix: { file: "ItemRandomSuffix.dbc", langGroup: { name: "Name", start: 1 }, fields: 29 },
	itemSet: { file: "ItemSet.dbc", langGroup: { name: "Name", start: 1 }, fields: 53 },
	itemClass: { file: "ItemClass.dbc", langGroup: { name: "ClassName", start: 3 }, fields: 20 },
	itemSubClass: { file: "ItemSubClass.dbc", langGroup: { name: "DisplayName", start: 10 }, columns: ["ClassID", "SubclassID"], fields: 44 },
};

// ItemRandomProperties: Enchantment[5] at 2, ItemGroup at 23. ItemRandomSuffix: Enchantment[5] at 19.
const randomPropertyEnchantOffset = 2;
const randomSuffixEnchantOffset = 19;
const itemSetItemsOffset = 18;
const itemSetSpellsOffset = 35;
const itemSetThresholdsOffset = 43;
const spellDurationMsField = 1;
const floatScratch = new DataView(new ArrayBuffer(4));

class BinaryDbc {
	public readonly recordCount: number;
	public readonly fieldCount: number;
	private fields: Uint32Array;
	private stringBlock: Buffer;
	private recordById: Map<number, number>;

	public constructor(filePath: string, expectedFields: number) {
		const raw = fs.readFileSync(filePath);
		const magic = raw.readUInt32LE(0);
		if (magic !== 0x1a434244 && magic !== 0x43424457) {
			// "DBC\x1a" or "WDBC"
			throw new Error(`${path.basename(filePath)}: not a DBC file (magic 0x${magic.toString(16)})`);
		}

		this.recordCount = raw.readUInt32LE(4);
		this.fieldCount = raw.readUInt32LE(8);
		const recordSize = raw.readUInt32LE(12);
		const stringBlockSize = raw.readUInt32LE(16);

		if (this.fieldCount !== expectedFields) {
			throw new Error(`${path.basename(filePath)}: expected ${expectedFields} fields for WotLK 3.3.5 (12340), found ${this.fieldCount}`);
		}
		if (recordSize !== this.fieldCount * 4) {
			throw new Error(`${path.basename(filePath)}: unexpected record size ${recordSize} for ${this.fieldCount} fields`);
		}

		const records = raw.subarray(20, 20 + this.recordCount * recordSize);
		this.fields = new Uint32Array(records.buffer, records.byteOffset, this.recordCount * this.fieldCount);
		this.stringBlock = raw.subarray(20 + this.recordCount * recordSize, 20 + this.recordCount * recordSize + stringBlockSize);

		this.recordById = new Map();
		for (let record = 0; record < this.recordCount; ++record) {
			this.recordById.set(this.id(record), record);
		}
	}

	public id(record: number): number {
		return this.fields[record * this.fieldCount];
	}

	public recordFor(id: number): number {
		return this.recordById.get(id) ?? -1;
	}

	public int(record: number, field: number): number {
		const value = this.fields[record * this.fieldCount + field];
		return value > 0x7fffffff ? value - 0x100000000 : value;
	}

	public uint(record: number, field: number): number {
		return this.fields[record * this.fieldCount + field];
	}

	public float(record: number, field: number): number {
		floatScratch.setUint32(0, this.uint(record, field));
		return floatScratch.getFloat32(0);
	}

	public text(record: number, field: number): string {
		const offset = this.fields[record * this.fieldCount + field];
		if (offset === 0 || offset >= this.stringBlock.length) {
			return "";
		}

		const end = this.stringBlock.indexOf(0, offset);
		return this.stringBlock.toString("utf8", offset, end < 0 ? this.stringBlock.length : end);
	}
}

function columnCount(fileName: string): string[] {
	const firstLine = fs.readFileSync(path.join(process.cwd(), "data", fileName), "utf8").split(/\r?\n/, 1)[0];
	return firstLine.split(",");
}

/**
 * Picks the language slot actually holding Chinese text: client packs do not always fill the slot their
 * build nominally uses, and a wrong guess silently yields English or traditional Chinese tooltips.
 */
function findLangSlot(dbc: BinaryDbc, groupStart: number): number {
	let best = -1;
	let bestHits = 0;

	for (let slot = 0; slot < LANG_GROUP_SIZE; ++slot) {
		let hits = 0;
		for (let record = 0; record < dbc.recordCount; ++record) {
			if (/[㐀-䶿一-鿿豈-﫿]/.test(dbc.text(record, groupStart + slot))) {
				++hits;
			}
		}
		if (hits > bestHits) {
			bestHits = hits;
			best = slot;
		}
	}

	if (best < 0) {
		throw new Error(`No Chinese text found in the localized group starting at field ${groupStart}`);
	}
	if (best !== ZHCN_LANG) {
		console.warn(`Chinese text found in lang slot ${best} rather than ${ZHCN_LANG}; using slot ${best}`);
	}

	return best;
}

function openTable(key: string, dbcDir: string): { dbc: BinaryDbc; columns: string[]; langSlot: number } {
	const layout = layouts[key];
	const columns = layout.csvColumns ? columnCount(layout.csvColumns) : layout.columns;
	const expectedFields = layout.fields ?? columns.length;
	const dbc = new BinaryDbc(path.join(dbcDir, layout.file), expectedFields);

	const groupStart = layout.langGroup ? layout.langGroup.start : columns.indexOf("Name_lang[0]");
	if (groupStart < 0) {
		return { dbc, columns, langSlot: -1 };
	}

	return { dbc, columns, langSlot: findLangSlot(dbc, groupStart) };
}

/** Replaces the effect values a spell description interpolates in the client. */
function substituteEffectValues(dbc: BinaryDbc, record: number, columns: string[], description: string): string {
	const effectValue = (index: number): number => {
		const base = columns.indexOf(`EffectBasePoints[${index}]`);
		const perLevel = columns.indexOf(`EffectRealPointsPerLevel[${index}]`);
		if (base < 0) {
			return 0;
		}

		// EffectRealPointsPerLevel is a float column, so it must not be read as an int
		const value = dbc.int(record, base) + 1 + (perLevel >= 0 ? dbc.float(record, perLevel) : 0);
		return Math.round(value);
	};

	// $s1..$s4 are the effect values, $o1..$o3 the periodic ones; both read the same effect base
	return description.replace(/\$[so]([1-4])/g, (_match, digit: string) => String(effectValue(parseInt(digit, 10) - 1)));
}

function hasUnresolvedTokens(...texts: string[]): boolean {
	// $d (duration), $m (mana), ${...} expressions and anything else the client resolves differently
	return /\$\{[^}]*\}|\$[a-zA-Z0-9_@]+|%[sd]/.test(texts.join(""));
}

function extractSpells(dbcDir: string): { [key: number]: unknown } {
	const { dbc, columns, langSlot } = openTable("spell", dbcDir);
	const { dbc: durations } = openTable("spellDuration", dbcDir);

	const nameStart = columns.indexOf("Name_lang[0]");
	const descriptionStart = columns.indexOf("Description_lang[0]");
	const auraStart = columns.indexOf("AuraDescription_lang[0]");
	const durationField = columns.indexOf("DurationIndex");

	const result: { [key: number]: unknown } = {};
	for (let record = 0; record < dbc.recordCount; ++record) {
		const name = dbc.text(record, nameStart + langSlot);
		const description = substituteEffectValues(dbc, record, columns, dbc.text(record, descriptionStart + langSlot));
		const aura = auraStart >= 0 ? substituteEffectValues(dbc, record, columns, dbc.text(record, auraStart + langSlot)) : "";
		if (name === "" && description === "" && aura === "") {
			continue;
		}

		let durationMs = 0;
		const durationIndex = durationField >= 0 ? dbc.int(record, durationField) : -1;
		if (durationIndex >= 0) {
			const durationRecord = durations.recordFor(durationIndex);
			if (durationRecord >= 0) {
				durationMs = durations.int(durationRecord, spellDurationMsField);
			}
		}

		result[dbc.id(record)] = {
			n: name,
			d: description,
			a: aura,
			dur: durationMs,
			u: hasUnresolvedTokens(description, aura) ? 1 : 0,
		};
	}

	return result;
}

function extractEnchantments(dbcDir: string): { [key: number]: string } {
	const { dbc, columns, langSlot } = openTable("spellItemEnchantment", dbcDir);
	const nameStart = columns.indexOf("Name_lang[0]");

	const result: { [key: number]: string } = {};
	for (let record = 0; record < dbc.recordCount; ++record) {
		const name = dbc.text(record, nameStart + langSlot);
		if (name !== "") {
			result[dbc.id(record)] = name;
		}
	}

	return result;
}

function extractRandomProps(dbcDir: string): { [key: string]: { [key: number]: unknown } } {
	const result: { [key: string]: { [key: number]: unknown } } = {};

	for (const key of ["itemRandomProperties", "itemRandomSuffix"] as const) {
		const { dbc, langSlot } = openTable(key, dbcDir);
		const groupStart = layouts[key].langGroup.start;
		const enchantStart = key === "itemRandomProperties" ? randomPropertyEnchantOffset : randomSuffixEnchantOffset;

		const props: { [key: number]: unknown } = {};
		for (let record = 0; record < dbc.recordCount; ++record) {
			const name = dbc.text(record, groupStart + langSlot);
			if (name === "") {
				continue;
			}

			const enchantments: number[] = [];
			for (let i = 0; i < 5; ++i) {
				const enchantment = dbc.int(record, enchantStart + i);
				if (enchantment > 0) {
					enchantments.push(enchantment);
				}
			}

			props[dbc.id(record)] = { n: name, e: enchantments };
		}

		result[key] = props;
	}

	return result;
}

function extractItemSets(dbcDir: string): { [key: number]: unknown } {
	const { dbc, langSlot } = openTable("itemSet", dbcDir);
	const groupStart = layouts.itemSet.langGroup.start;

	const result: { [key: number]: unknown } = {};
	for (let record = 0; record < dbc.recordCount; ++record) {
		const name = dbc.text(record, groupStart + langSlot);
		if (name === "") {
			continue;
		}

		const itemIds: number[] = [];
		for (let i = 0; i < 17; ++i) {
			const itemId = dbc.int(record, itemSetItemsOffset + i);
			if (itemId > 0) {
				itemIds.push(itemId);
			}
		}

		const bonuses: { spell: number; count: number }[] = [];
		for (let i = 0; i < 8; ++i) {
			const spell = dbc.int(record, itemSetSpellsOffset + i);
			const count = dbc.int(record, itemSetThresholdsOffset + i);
			if (spell > 0 && count > 0) {
				bonuses.push({ spell, count });
			}
		}

		result[dbc.id(record)] = { n: name, items: itemIds, bonuses };
	}

	return result;
}

function extractClasses(dbcDir: string): { [key: number]: string } {
	const { dbc, langSlot } = openTable("itemClass", dbcDir);
	const groupStart = layouts.itemClass.langGroup.start;

	const result: { [key: number]: string } = {};
	for (let record = 0; record < dbc.recordCount; ++record) {
		const name = dbc.text(record, groupStart + langSlot);
		if (name !== "") {
			result[dbc.id(record)] = name;
		}
	}

	return result;
}

function extractSubClasses(dbcDir: string): { [key: string]: string } {
	const { dbc, langSlot } = openTable("itemSubClass", dbcDir);
	const groupStart = layouts.itemSubClass.langGroup.start;

	const result: { [key: string]: string } = {};
	for (let record = 0; record < dbc.recordCount; ++record) {
		const name = dbc.text(record, groupStart + langSlot);
		if (name === "") {
			continue;
		}

		result[
			`${dbc.int(record, layouts.itemSubClass.columns.indexOf("ClassID"))}_${dbc.int(
				record,
				layouts.itemSubClass.columns.indexOf("SubclassID"),
			)}`
		] = name;
	}

	return result;
}

async function main(): Promise<void> {
	const args = process.argv.slice(2);
	const dbcArg = args.indexOf("--dbc");
	if (dbcArg < 0 || dbcArg === args.length - 1) {
		console.log("Usage: npm run extractzh -- --dbc <directory with the Chinese 3.3.5 client DBCs> [--out <directory>]");
		process.exit(1);
	}

	const dbcDir = path.resolve(args[dbcArg + 1]);
	const outArg = args.indexOf("--out");
	const outDir = path.resolve(outArg >= 0 ? args[outArg + 1] : path.join(process.cwd(), "data", "i18n-zh"));
	fs.mkdirSync(outDir, { recursive: true });

	const randomProps = extractRandomProps(dbcDir);
	const data: { [file: string]: unknown } = {
		spell: extractSpells(dbcDir),
		enchantment: extractEnchantments(dbcDir),
		randomProperties: randomProps.itemRandomProperties,
		randomSuffix: randomProps.itemRandomSuffix,
		itemSet: extractItemSets(dbcDir),
		itemClass: extractClasses(dbcDir),
		itemSubClass: extractSubClasses(dbcDir),
	};

	for (const [name, payload] of Object.entries(data)) {
		const file = path.join(outDir, `${name}.json`);
		await fs.promises.writeFile(file, JSON.stringify(payload), "utf8");
		console.log(`${name}: ${Object.keys(payload as object).length} entries -> ${file}`);
	}

	console.log(`\nChinese item text extracted from ${dbcDir} into ${outDir}`);
	console.log("Restart the armory to pick it up. These files come from a game client: keep them local, do not publish them.");
}

main().catch((err) => {
	console.error(err instanceof Error ? err.message : err);
	process.exit(1);
});
