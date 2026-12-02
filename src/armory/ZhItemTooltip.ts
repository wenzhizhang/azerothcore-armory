import { Pool, RowDataPacket } from "mysql2/promise";
import { skillInfo } from "./Skills";
import { IItemSetBonus, IRandomPropertyText, ZhItemText } from "./data/ZhItemText";

export type TooltipLineClass =
	| "type"
	| "armor"
	| "damage"
	| "enchant"
	| "req"
	| "stat"
	| "socket"
	| "set"
	| "setbonus"
	| "spell"
	| "meta"
	| "flavor";

export interface ITooltipLine {
	cls: TooltipLineClass;
	text: string;
}

export interface IZhItemTooltip {
	entry: number;
	name: string;
	quality: number;
	ilvl: number;
	lines: ITooltipLine[];
}

export interface IZhItemTooltipParams {
	/** ItemRandomProperties id of the equipped instance, used for the name prefix. */
	randomPropertyId: number;
	/** SpellItemEnchantment ids applied to the instance, rendered as 附魔 lines. */
	enchantmentIds: number[];
}

interface IItemRow extends RowDataPacket {
	entry: number;
	class: number;
	subclass: number;
	InventoryType: number;
	Quality: number;
	ItemLevel: number;
	RequiredLevel: number;
	RequiredSkill: number;
	RequiredSkillRank: number;
	armor: number;
	block: number;
	delay: number;
	stat_type1: number;
	stat_type2: number;
	stat_type3: number;
	stat_type4: number;
	stat_type5: number;
	stat_type6: number;
	stat_type7: number;
	stat_type8: number;
	stat_type9: number;
	stat_type10: number;
	stat_value1: number;
	stat_value2: number;
	stat_value3: number;
	stat_value4: number;
	stat_value5: number;
	stat_value6: number;
	stat_value7: number;
	stat_value8: number;
	stat_value9: number;
	stat_value10: number;
	dmg_min1: number;
	dmg_max1: number;
	dmg_type1: number;
	dmg_min2: number;
	dmg_max2: number;
	dmg_type2: number;
	MaxDurability: number;
	socketColor_1: number;
	socketColor_2: number;
	socketColor_3: number;
	socketBonus: number;
	itemset: number;
	RandomProperty: number;
	RandomSuffix: number;
	ContainerSlots: number;
	bonding: number;
	spellid_1: number;
	spelltrigger_1: number;
	spellcooldown_1: number;
	spellcharges_1: number;
	spellid_2: number;
	spelltrigger_2: number;
	spellcooldown_2: number;
	spellcharges_2: number;
	spellid_3: number;
	spelltrigger_3: number;
	spellcooldown_3: number;
	spellcharges_3: number;
	spellid_4: number;
	spelltrigger_4: number;
	spellcooldown_4: number;
	spellcharges_4: number;
}

const statLabels: { [key: number]: string } = {
	0: "法力值",
	1: "生命值",
	3: "敏捷",
	4: "力量",
	5: "智力",
	6: "精神",
	7: "耐力",
	12: "防御等级",
	13: "躲闪等级",
	14: "招架等级",
	15: "格挡等级",
	16: "命中等级",
	17: "远程命中等级",
	18: "法术命中等级",
	19: "爆击等级",
	20: "远程爆击等级",
	21: "法术爆击等级",
	22: "被击中等级",
	23: "远程被击中等级",
	24: "法术被击中等级",
	25: "被爆击等级",
	26: "远程被爆击等级",
	27: "法术被爆击等级",
	28: "急速等级",
	29: "远程急速等级",
	30: "法术急速等级",
	31: "命中等级",
	32: "爆击等级",
	33: "被击中等级",
	34: "被爆击等级",
	35: "韧性等级",
	36: "急速等级",
	37: "精准等级",
	38: "攻击强度",
	39: "远程攻击强度",
	41: "法术伤害和治疗效果",
	42: "法术伤害",
	43: "法力回复",
	44: "护甲穿透等级",
	45: "法术强度",
	46: "生命回复",
	47: "法术穿透",
	48: "格挡值",
};

const slotLabels: { [key: number]: string } = {
	1: "头部",
	2: "颈部",
	3: "肩部",
	4: "胸部",
	5: "胸部",
	6: "腰部",
	7: "腿部",
	8: "脚部",
	9: "手腕",
	10: "手部",
	11: "手指",
	12: "饰品",
	13: "武器",
	14: "盾牌",
	15: "远程",
	16: "背部",
	17: "双手",
	18: "容器",
	19: "战袍",
	20: "胸部",
	21: "主手",
	22: "副手",
	23: "副手",
	24: "弹药",
	25: "投掷",
	26: "远程",
	27: "箭袋",
	28: "圣物",
};

const handLabels: { [key: number]: string } = {
	13: "单手",
	15: "远程",
	17: "双手",
	21: "主手",
	22: "副手",
	23: "副手",
	25: "远程",
	26: "远程",
	28: "远程",
};

const socketLabels: { [key: number]: string } = {
	1: "环形凹槽",
	2: "红色凹槽",
	4: "黄色凹槽",
	8: "蓝色凹槽",
	15: "多彩凹槽",
};

const damageSchools: { [key: number]: string } = {
	1: "神圣",
	2: "火焰",
	3: "自然",
	4: "冰霜",
	5: "暗影",
	6: "奥术",
};

const bondingLabels: { [key: number]: string } = {
	1: "拾取绑定",
	2: "装备绑定",
	3: "使用绑定",
	4: "任务物品",
};

const triggerLabels: { [key: number]: string } = {
	0: "使用：",
	1: "装备：",
	2: "装备：",
	4: "使用：",
	5: "使用：",
	6: "学会：",
};

const wornPrefix = triggerLabels[1];

const ITEM_CLASS_CONTAINER = 1;
const ITEM_CLASS_WEAPON = 2;
const ITEM_CLASS_ARMOR = 4;
const ITEM_EFFECT_COUNT = 4;

export class ZhItemTooltip {
	private zh: ZhItemText;
	private worldDb: Pool;
	private dbQueryTimeout: number;

	public constructor(zh: ZhItemText, worldDb: Pool, dbQueryTimeout: number) {
		this.zh = zh;
		this.worldDb = worldDb;
		this.dbQueryTimeout = dbQueryTimeout;
	}

	public async build(entry: number, params: IZhItemTooltipParams): Promise<IZhItemTooltip> {
		const item = await this.getItem(entry);
		if (item === null) {
			return null;
		}

		const locale = await this.getLocalization(entry);
		const property = this.resolveProperty(params.randomPropertyId, item);
		const lines: ITooltipLine[] = [];

		const type = this.buildTypeLine(item);
		if (type !== null) {
			lines.push({ cls: "type", text: type });
		}

		if (item.armor > 0) {
			lines.push({ cls: "armor", text: `${item.armor} 护甲` });
		}
		for (const damage of this.buildDamageLines(item)) {
			lines.push({ cls: "damage", text: damage });
		}
		if (item.block > 0) {
			lines.push({ cls: "armor", text: `${item.block} 格挡` });
		}

		const suffixEnchantments = property !== null ? property.e : [];
		for (const enchantmentId of params.enchantmentIds.filter((id) => !suffixEnchantments.includes(id))) {
			const name = this.zh.enchantment(enchantmentId);
			if (name !== undefined && !this.hasUnresolved(name)) {
				lines.push({ cls: "enchant", text: `附魔 ${name}` });
			}
		}

		for (const requirement of this.buildRequirements(item)) {
			lines.push({ cls: "req", text: requirement });
		}
		for (const stat of this.buildStats(item)) {
			lines.push({ cls: "stat", text: stat });
		}
		if (property !== null) {
			for (const stat of this.buildPropertyStats(property)) {
				lines.push({ cls: "stat", text: stat });
			}
		}
		if (item.MaxDurability > 0) {
			lines.push({ cls: "stat", text: `耐久度 ${item.MaxDurability} 点` });
		}
		for (const socket of this.buildSockets(item)) {
			lines.push({ cls: "socket", text: socket });
		}

		const setName = item.itemset > 0 ? await this.getSetName(item.itemset) : null;
		if (setName !== null) {
			lines.push({ cls: "set", text: `套装：${setName}` });
		}

		for (const effect of this.buildItemSpells(item)) {
			lines.push({ cls: "spell", text: effect });
		}
		if (setName !== null) {
			for (const bonus of this.buildSetBonuses(item.itemset)) {
				lines.push({ cls: "setbonus", text: bonus });
			}
		}

		if (locale.description !== null && !this.hasUnresolved(locale.description)) {
			lines.push({ cls: "flavor", text: locale.description });
		}

		const meta = [`物品等级 ${item.ItemLevel}`];
		if (bondingLabels[item.bonding] !== undefined) {
			meta.push(bondingLabels[item.bonding]);
		}
		lines.push({ cls: "meta", text: meta.join(" · ") });

		return {
			entry,
			name: `${property !== null && !this.hasUnresolved(property.n) ? property.n : ""}${locale.name}`,
			quality: item.Quality,
			ilvl: item.ItemLevel,
			lines,
		};
	}

	private async getItem(entry: number): Promise<IItemRow> {
		const spellColumns: string[] = [];
		for (let i = 1; i <= ITEM_EFFECT_COUNT; ++i) {
			spellColumns.push(`spellid_${i}, spelltrigger_${i}, spellcooldown_${i}, spellcharges_${i}`);
		}

		const [rows] = await this.worldDb.query({
			sql: `
				SELECT entry, class, subclass, InventoryType, Quality, ItemLevel, RequiredLevel, RequiredSkill, RequiredSkillRank,
					armor, block, delay, dmg_min1, dmg_max1, dmg_type1, dmg_min2, dmg_max2, dmg_type2, MaxDurability,
					${Array.from({ length: 10 }, (_, i) => `stat_type${i + 1}, stat_value${i + 1}`).join(", ")},
					socketColor_1, socketColor_2, socketColor_3, socketBonus, itemset, RandomProperty, RandomSuffix,
					ContainerSlots, bonding, ${spellColumns.join(", ")}
				FROM item_template WHERE entry = ?
			`,
			values: [entry],
			timeout: this.dbQueryTimeout,
		});

		return (rows as IItemRow[]).length === 0 ? null : (rows as IItemRow[])[0];
	}

	private async getLocalization(entry: number): Promise<{ name: string; description: string }> {
		const [rows] = await this.worldDb.query({
			sql: `
				SELECT
					COALESCE(NULLIF(MAX(CASE WHEN locale = 'zhCN' THEN Name END), ''), NULLIF(MAX(CASE WHEN locale = 'zhTW' THEN Name END), '')) AS name,
					COALESCE(NULLIF(MAX(CASE WHEN locale = 'zhCN' THEN Description END), ''), NULLIF(MAX(CASE WHEN locale = 'zhTW' THEN Description END), '')) AS description
				FROM item_template_locale
				WHERE ID = ? AND locale IN ('zhCN', 'zhTW')
			`,
			values: [entry],
			timeout: this.dbQueryTimeout,
		});
		const row = (rows as RowDataPacket[])[0];

		let name = row && row.name ? row.name : null;
		let description = row && row.description ? row.description : null;
		if (name === null) {
			const [base] = await this.worldDb.query({
				sql: "SELECT name, description FROM item_template WHERE entry = ?",
				values: [entry],
				timeout: this.dbQueryTimeout,
			});
			name = (base as RowDataPacket[])[0].name;
			description = (base as RowDataPacket[])[0].description || null;
		}

		return { name, description };
	}

	private async getSetName(setId: number): Promise<string> {
		const [rows] = await this.worldDb.query({
			sql: `
				SELECT COALESCE(NULLIF(MAX(CASE WHEN locale = 'zhCN' THEN Name END), ''), NULLIF(MAX(CASE WHEN locale = 'zhTW' THEN Name END), '')) AS name
				FROM item_set_names_locale
				WHERE ID = ? AND locale IN ('zhCN', 'zhTW')
			`,
			values: [setId],
			timeout: this.dbQueryTimeout,
		});
		const row = (rows as RowDataPacket[])[0];
		const dbc = this.zh.itemSet(setId);

		if (row && row.name) {
			return row.name;
		}

		return dbc !== undefined ? dbc.n : null;
	}

	private buildTypeLine(item: IItemRow): string {
		const subClassName = this.zh.subClassName(item.class, item.subclass);

		if (item.class === ITEM_CLASS_WEAPON) {
			const hand = handLabels[item.InventoryType] ?? slotLabels[item.InventoryType];
			return [hand, subClassName ?? this.zh.className(item.class)].filter((part) => !!part).join(" ");
		}

		if (item.class === ITEM_CLASS_ARMOR) {
			const slot = slotLabels[item.InventoryType];
			return [subClassName ?? this.zh.className(item.class), slot].filter((part) => !!part).join(" ");
		}

		if (item.class === ITEM_CLASS_CONTAINER && item.ContainerSlots > 0) {
			return `${subClassName ?? this.zh.className(item.class)}（${item.ContainerSlots} 格）`;
		}

		return subClassName ?? this.zh.className(item.class) ?? null;
	}

	private buildDamageLines(item: IItemRow): string[] {
		const lines: string[] = [];
		const speed = item.delay > 0 ? item.delay / 1000 : 0;
		for (const index of [1, 2] as const) {
			const min = item[`dmg_min${index}`];
			const max = item[`dmg_max${index}`];
			if (min <= 0 || max <= 0) {
				continue;
			}

			const school = damageSchools[item[`dmg_type${index}`]];
			const parts = [`${min} - ${max}`, school !== undefined ? `${school}伤害` : "伤害"];
			if (index === 1 && item.class === ITEM_CLASS_WEAPON) {
				if (speed > 0) {
					parts.push(`速度 ${speed.toFixed(2).replace(/\.?0+$/, "")}`);
					parts.push(`(${((min + max) / 2 / speed).toFixed(2)} 每秒伤害)`);
				}
			}

			lines.push(parts.join(" "));
		}

		return lines;
	}

	private buildRequirements(item: IItemRow): string[] {
		const lines: string[] = [];
		if (item.RequiredLevel > 0) {
			lines.push(`需要 等级 ${item.RequiredLevel}`);
		}
		if (item.RequiredSkill > 0 && item.RequiredSkillRank > 0) {
			const skill = skillInfo[item.RequiredSkill];
			if (skill !== undefined) {
				lines.push(`需要 ${skill.zh} ${item.RequiredSkillRank}`);
			}
		}

		return lines;
	}

	private buildStats(item: IItemRow): string[] {
		const lines: string[] = [];
		for (let i = 1; i <= 10; ++i) {
			const type = item[`stat_type${i}`];
			const value = item[`stat_value${i}`];
			const label = statLabels[type];
			if (label !== undefined && value !== 0) {
				lines.push(`${value > 0 ? "+" : ""}${value} ${label}`);
			}
		}

		return lines;
	}

	private buildSockets(item: IItemRow): string[] {
		const sockets: string[] = [];
		for (const column of ["socketColor_1", "socketColor_2", "socketColor_3"] as const) {
			const label = socketLabels[item[column]];
			if (label !== undefined) {
				sockets.push(label);
			}
		}

		const lines: string[] = [];
		if (sockets.length !== 0) {
			lines.push(`凹槽：${sockets.join("、")}`);
		}
		if (item.socketBonus > 0) {
			const bonus = this.zh.spellEffect(item.socketBonus, true);
			if (bonus !== null) {
				lines.push(`镶槽奖励：${bonus}`);
			}
		}

		return lines;
	}

	private buildItemSpells(item: IItemRow): string[] {
		const lines: string[] = [];
		for (let i = 1; i <= ITEM_EFFECT_COUNT; ++i) {
			const spellId = item[`spellid_${i}`];
			if (spellId <= 0) {
				continue;
			}

			const trigger = triggerLabels[item[`spelltrigger_${i}`]] ?? "装备：";
			const text = this.zh.spellEffect(spellId, item[`spelltrigger_${i}`] === 1);
			if (text === null) {
				continue;
			}

			const suffix: string[] = [];
			const cooldown = item[`spellcooldown_${i}`];
			if (cooldown > 0) {
				suffix.push(`${Math.round(cooldown / 1000)}秒冷却`);
			}
			const charges = item[`spellcharges_${i}`];
			if (charges > 0) {
				suffix.push(`最多 ${charges} 次`);
			}

			lines.push(`${trigger}${text}${suffix.length > 0 ? `（${suffix.join("，")}）` : ""}`);
		}

		return lines;
	}

	private buildSetBonuses(setId: number): string[] {
		const set = this.zh.itemSet(setId);
		if (set === undefined) {
			return [];
		}

		const bonuses: { bonus: IItemSetBonus; text: string }[] = [];
		for (const bonus of set.bonuses) {
			const text = this.zh.spellEffect(bonus.spell, true);
			if (text !== null) {
				bonuses.push({ bonus, text });
			}
		}
		bonuses.sort((a, b) => a.bonus.count - b.bonus.count);

		return bonuses.map(({ bonus, text }) => {
			// The client prefixes worn set effects, but the extracted text may already carry it
			return `(${bonus.count}) 套装：${text.startsWith(wornPrefix) ? text.substring(wornPrefix.length) : text}`;
		});
	}

	private resolveProperty(randomPropertyId: number, item: IItemRow): IRandomPropertyText {
		return (
			this.zh.randomProperty(randomPropertyId > 0 ? randomPropertyId : item.RandomProperty) ??
			this.zh.randomSuffix(item.RandomSuffix) ??
			null
		);
	}

	private buildPropertyStats(property: IRandomPropertyText): string[] {
		if (property === null) {
			return [];
		}

		return property.e
			.map((enchantmentId) => this.zh.enchantment(enchantmentId))
			.filter((name) => name !== undefined && !this.hasUnresolved(name)) as string[];
	}

	private hasUnresolved(text: string): boolean {
		return /\$\{[^}]*\}|\$[a-zA-Z0-9_@]+|%[sd]/.test(text);
	}
}
