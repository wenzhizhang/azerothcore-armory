import { Pool } from "mysql2/promise";

import { Language } from "./i18n";

// mod-challenge-modes keeps one character_settings row per character, source 'mod-challenge-modes',
// holding a space separated uint32 for each entry of the ChallengeModeSettings enum.
const settingsSource = "mod-challenge-modes";
const hardcoreDeadSetting = 8;

type BadgeTone = "danger" | "warning" | "info" | "dead";

interface IChallengeModeInfo {
	key: string;
	// Names match the Shrine of Challenge gossip menu, which is what players see in game
	en: string;
	zh: string;
	shortEn: string;
	shortZh: string;
	ruleEn: string;
	ruleZh: string;
	tone: BadgeTone;
}

const challengeModeInfo: IChallengeModeInfo[] = [
	{
		key: "hardcore",
		en: "Hardcore",
		zh: "极限模式",
		shortEn: "Hardcore",
		shortZh: "极限",
		ruleEn:
			"Death is meant to be final: releasing the ghost marks the character as dead and disconnects it, and any resurrection kills it again.",
		ruleZh: "死亡本应终结一切：释放灵魂会被标记为阵亡并强制下线，复活时角色会被再次击杀。",
		tone: "danger",
	},
	{
		key: "semiHardcore",
		en: "Semi-Hardcore",
		zh: "半极限模式",
		shortEn: "Semi",
		shortZh: "半极限",
		ruleEn: "Every death costs all equipped gear and all gold carried.",
		ruleZh: "每次死亡都会失去全部穿戴装备与随身金币。",
		tone: "warning",
	},
	{
		key: "selfCrafted",
		en: "Self-Crafted",
		zh: "自制装备模式",
		shortEn: "Crafted",
		shortZh: "自制",
		ruleEn: "Only gear crafted by this character may be worn.",
		ruleZh: "只能穿戴这个角色自己制作的装备。",
		tone: "info",
	},
	{
		key: "itemQuality",
		en: "Low Quality Gear",
		zh: "低品质装备模式",
		shortEn: "Common",
		shortZh: "低品质",
		ruleEn: "Only poor and common gear may be worn.",
		ruleZh: "只能穿戴粗糙与普通品质的装备。",
		tone: "info",
	},
	{
		key: "slowXp",
		en: "Slow XP",
		zh: "慢速经验模式",
		shortEn: "Slow XP",
		shortZh: "慢经验",
		ruleEn: "Experience gain is halved.",
		ruleZh: "经验获取为正常的 0.5 倍。",
		tone: "info",
	},
	{
		key: "verySlowXp",
		en: "Very Slow XP",
		zh: "极慢经验模式",
		shortEn: "V. Slow XP",
		shortZh: "极慢经验",
		ruleEn: "Experience gain is reduced to a quarter.",
		ruleZh: "经验获取为正常的 0.25 倍。",
		tone: "info",
	},
	{
		key: "questXpOnly",
		en: "Quest XP Only",
		zh: "任务经验专属模式",
		shortEn: "Quest XP",
		shortZh: "任务经验",
		ruleEn: "Experience can only be gained from quests.",
		ruleZh: "只能通过任务获得经验。",
		tone: "info",
	},
	{
		key: "ironMan",
		en: "Iron Man",
		zh: "铁人模式",
		shortEn: "Iron Man",
		shortZh: "铁人",
		ruleEn: "Resurrection is answered with an immediate kill, talent points are cleared, enchantments and groups are forbidden.",
		ruleZh: "复活会被立即击杀、天赋点被清空，且禁止附魔与组队。",
		tone: "danger",
	},
];

export interface IChallengeBadge {
	key: string;
	name: string;
	tag: string;
	rule: string;
	tone: BadgeTone;
}

function modeName(info: IChallengeModeInfo, lang: Language): string {
	return lang === "zh" ? info.zh : info.en;
}

function toBadge(info: IChallengeModeInfo, lang: Language): IChallengeBadge {
	return {
		key: info.key,
		name: modeName(info, lang),
		tag: lang === "zh" ? info.shortZh : info.shortEn,
		rule: lang === "zh" ? info.ruleZh : info.ruleEn,
		tone: info.tone,
	};
}

const deadBadge: IChallengeModeInfo = {
	key: "dead",
	en: "Died",
	zh: "曾阵亡",
	shortEn: "Died",
	shortZh: "阵亡",
	ruleEn: "This character died once in Hardcore. The flag is cleared at level 80, when Hardcore stops applying.",
	ruleZh: "这个角色曾在极限模式中阵亡一次。极限模式在 80 级后失效时，该标记会被清除。",
	tone: "dead",
};

function parseValues(data: string): number[] {
	// A mode switched off in game is written back as 0 rather than dropped, and the vector only
	// grows as far as the highest setting the character ever touched.
	return data
		.trim()
		.split(/\s+/)
		.filter((value) => value !== "")
		.map((value) => parseInt(value, 10) || 0);
}

function badgesFor(values: number[], lang: Language): IChallengeBadge[] {
	const badges = challengeModeInfo.filter((info, index) => (values[index] ?? 0) !== 0).map((info) => toBadge(info, lang));
	if ((values[hardcoreDeadSetting] ?? 0) !== 0) {
		badges.push(toBadge(deadBadge, lang));
	}
	return badges;
}

export async function loadChallengeBadges(db: Pool, guid: number, timeout: number, lang: Language): Promise<IChallengeBadge[]> {
	const [rows] = await db.query({
		sql: "SELECT `data` FROM `character_settings` WHERE `source` = ? AND `guid` = ?",
		values: [settingsSource, guid],
		timeout,
	});

	const row = (rows as { data: string }[])[0];
	return row === undefined ? [] : badgesFor(parseValues(row.data), lang);
}

// character_settings is a core table, but an older or trimmed down characters database may not
// have it at all; reading it per request would then turn every page into a 500. Returns null when
// the table can be read, otherwise the reason it could not.
export async function checkChallengeSettingsTable(db: Pool, timeout: number): Promise<string | null> {
	try {
		await db.query({ sql: "SELECT 1 FROM `character_settings` LIMIT 1", timeout });
		return null;
	} catch (err) {
		return err instanceof Error ? err.message : String(err);
	}
}

function escapeAttribute(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function renderChallengeBadges(data: string | null, lang: Language): string {
	if (data === null) {
		return "";
	}

	return badgesFor(parseValues(data), lang)
		.map(
			(badge) => `<span class="challenge-badge challenge-badge-${badge.tone}" title="${escapeAttribute(badge.rule)}">${badge.tag}</span>`,
		)
		.join(" ");
}

export function listChallengeModes(lang: Language): { key: string; name: string }[] {
	return [...challengeModeInfo, deadBadge].map((info) => ({ key: info.key, name: modeName(info, lang) }));
}

// The character_settings join is optional, so data is trimmed and padded before picking the
// requested slot out: a character that never touched a higher setting has a shorter vector.
export function challengeModeWhere(key: string): string | null {
	const index = [...challengeModeInfo, deadBadge].findIndex((info) => info.key === key);
	if (index < 0) {
		return null;
	}

	const padded = "CONCAT(TRIM(`character_settings`.`data`), ' 0 0 0 0 0 0 0 0 0 0')";
	return `CAST(SUBSTRING_INDEX(SUBSTRING_INDEX(${padded}, ' ', ${index + 1}), ' ', -1) AS UNSIGNED) = 1`;
}

// character_settings keeps one row per source, so joining it has to pick the module's row out
export const challengeModesJoinWhere = `AND \`character_settings\`.\`source\` = '${settingsSource}'`;
