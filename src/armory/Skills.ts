export interface ISkillInfo {
	en: string;
	zh: string;
	icon?: string;
	kind: "primary" | "secondary";
}

// Skill ids are the Skills enum in the core's SharedDefines.h
export const skillInfo: { [key: number]: ISkillInfo } = {
	164: { en: "Blacksmithing", zh: "锻造", icon: "trade_blacksmithing", kind: "primary" },
	165: { en: "Leatherworking", zh: "制皮", icon: "trade_leatherworking", kind: "primary" },
	171: { en: "Alchemy", zh: "炼金术", icon: "trade_alchemy", kind: "primary" },
	182: { en: "Herbalism", zh: "草药学", icon: "trade_herbalism", kind: "primary" },
	186: { en: "Mining", zh: "采矿", icon: "trade_mining", kind: "primary" },
	197: { en: "Tailoring", zh: "裁缝", icon: "trade_tailoring", kind: "primary" },
	202: { en: "Engineering", zh: "工程学", icon: "trade_engineering", kind: "primary" },
	333: { en: "Enchanting", zh: "附魔", icon: "trade_engraving", kind: "primary" },
	393: { en: "Skinning", zh: "剥皮", icon: "inv_misc_pelt_wolf_01", kind: "primary" },
	755: { en: "Jewelcrafting", zh: "珠宝加工", icon: "inv_misc_gem_01", kind: "primary" },
	773: { en: "Inscription", zh: "铭文", icon: "inv_inscription_tradeskill01", kind: "primary" },
	129: { en: "First Aid", zh: "急救", icon: "inv_misc_bandage_15", kind: "secondary" },
	185: { en: "Cooking", zh: "烹饪", kind: "secondary" },
	356: { en: "Fishing", zh: "钓鱼", icon: "trade_fishing", kind: "secondary" },
	633: { en: "Lockpicking", zh: "开锁", kind: "secondary" },
	762: { en: "Riding", zh: "骑术", kind: "secondary" },
};

export interface IProfession {
	id: number;
	name: string;
	value: number;
	max: number;
	icon?: string;
	kind: "primary" | "secondary";
}

export interface ISkillRow {
	skill: number;
	value: number;
	max: number;
}

export function getProfessions(skills: ISkillRow[], lang: "en" | "zh"): IProfession[] {
	const professions = skills
		.filter((row) => skillInfo[row.skill] !== undefined)
		.map((row) => ({
			id: row.skill,
			name: skillInfo[row.skill][lang],
			value: row.value,
			max: row.max,
			icon: skillInfo[row.skill].icon,
			kind: skillInfo[row.skill].kind,
		}));

	professions.sort((a, b) => (a.kind === b.kind ? a.name.localeCompare(b.name) : a.kind === "primary" ? -1 : 1));

	return professions;
}
