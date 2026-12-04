import * as express from "express";

export type Language = "en" | "zh";

interface IEntry {
	en: string;
	zh: string;
}

const uiStrings: { [key: string]: IEntry } = {
	"lang.other": { en: "中文", zh: "English" },
	"site.name": { en: "Armory", zh: "军械库" },
	"nav.back": { en: "Back to Armory", zh: "返回军械库" },
	"nav.character": { en: "Character", zh: "角色" },
	"nav.talents": { en: "Talents", zh: "天赋" },
	"nav.achievements": { en: "Achievements", zh: "成就" },
	"nav.pvp": { en: "PvP", zh: "PvP" },
	"nav.arena": { en: "Arena Ladder", zh: "竞技场排名" },
	"char.line": { en: "Level {level} {race} {class}", zh: "{level} 级 {race}{class}" },
	"char.online": { en: "Online", zh: "在线" },
	"char.offline": { en: "Offline", zh: "离线" },
	"char.professions": { en: "Professions", zh: "专业技能" },
	"char.equipment": { en: "Equipment", zh: "装备" },
	"slot.0": { en: "Head", zh: "头部" },
	"slot.1": { en: "Neck", zh: "项链" },
	"slot.2": { en: "Shoulders", zh: "肩部" },
	"slot.3": { en: "Shirt", zh: "衬衫" },
	"slot.4": { en: "Chest", zh: "胸部" },
	"slot.5": { en: "Waist", zh: "腰部" },
	"slot.6": { en: "Legs", zh: "腿部" },
	"slot.7": { en: "Feet", zh: "脚部" },
	"slot.8": { en: "Wrists", zh: "手腕" },
	"slot.9": { en: "Hands", zh: "手部" },
	"slot.10": { en: "Finger", zh: "戒指" },
	"slot.11": { en: "Finger", zh: "戒指" },
	"slot.12": { en: "Trinket", zh: "饰品" },
	"slot.13": { en: "Trinket", zh: "饰品" },
	"slot.14": { en: "Back", zh: "背部" },
	"slot.15": { en: "Main hand", zh: "主手" },
	"slot.16": { en: "Off hand", zh: "副手" },
	"slot.17": { en: "Ranged", zh: "远程" },
	"slot.18": { en: "Tabard", zh: "战袍" },
	"char.enable3d": { en: "Enable 3D viewer", zh: "启用 3D 模型" },
	"char.hideHelmet": { en: "Hide helmet", zh: "隐藏头盔" },
	"char.hideCloak": { en: "Hide cloak", zh: "隐藏披风" },
	"char.hideTabard": { en: "Hide tabard", zh: "隐藏战袍" },
	"char.hideTransmogs": { en: "Hide transmogrifications", zh: "隐藏幻化外观" },
	"char.transmogs": { en: "Transmogrifications", zh: "幻化" },
	"char.mounts": { en: "Mounts", zh: "坐骑" },
	"challenge.label": { en: "Challenge Modes", zh: "挑战模式" },
	"challenge.none": { en: "None", zh: "未启用" },
	"index.realm": { en: "Realm", zh: "服务器" },
	"index.col.name": { en: "Name", zh: "名字" },
	"index.col.guild": { en: "Guild", zh: "公会" },
	"index.col.level": { en: "Level", zh: "等级" },
	"index.col.class": { en: "Class", zh: "职业" },
	"index.col.race": { en: "Race", zh: "种族" },
	"index.col.online": { en: "Online", zh: "在线" },
	"index.col.challenge": { en: "Challenge", zh: "挑战模式" },
	"index.challenge": { en: "Challenge mode", zh: "挑战模式筛选" },
	"index.challenge.any": { en: "Any", zh: "全部" },
	"guild.master": { en: "Guild Master", zh: "公会会长" },
	"guild.members": { en: "{count} members", zh: "{count} 名成员" },
	"guild.faction.alliance": { en: "Alliance", zh: "联盟" },
	"guild.faction.horde": { en: "Horde", zh: "部落" },
	"guild.col.rank": { en: "Rank", zh: "职位" },
	"ach.recent": { en: "Recent Achievements", zh: "最近获得" },
	"ach.progress": { en: "Progress Overview", zh: "进度总览" },
	"ach.points": { en: "Achievement Points", zh: "成就点数" },
	"ach.summary": { en: "Summary", zh: "总览" },
	"ach.earned": { en: "Achievements Earned", zh: "已获得成就" },
	"talents.primary": { en: "Primary specialization", zh: "主天赋" },
	"talents.secondary": { en: "Secondary specialization", zh: "副天赋" },
	"talents.glyphs": { en: "Glyphs", zh: "雕文" },
	"arena.team": { en: "{type}v{type} Team, {realm}", zh: "{type}v{type} 战队，{realm}" },
	"arena.rating": { en: "Rating", zh: "积分" },
	"arena.games": { en: "Games", zh: "场次" },
	"arena.wins": { en: "Wins", zh: "胜利" },
	"arena.losses": { en: "Losses", zh: "失败" },
	"arena.winRate": { en: "Win Rate", zh: "胜率" },
	"arena.week": { en: "Week", zh: "本周" },
	"arena.season": { en: "Season", zh: "赛季" },
	"arena.members": { en: "Members", zh: "成员" },
	"arena.weekWins": { en: "Week Wins", zh: "本周胜利" },
	"arena.weekLosses": { en: "Week Losses", zh: "本周失败" },
	"arena.seasonWins": { en: "Season Wins", zh: "赛季胜利" },
	"arena.seasonLosses": { en: "Season Losses", zh: "赛季失败" },
	"pvp.totalKills": { en: "Total Kills", zh: "总击杀" },
	"pvp.killsToday": { en: "Kills Today", zh: "今日击杀" },
	"pvp.killsYesterday": { en: "Kills Yesterday", zh: "昨日击杀" },
	"pvp.team": { en: "{type}v{type} Team", zh: "{type}v{type} 战队" },
	"error.requestId": { en: "Request ID", zh: "请求 ID" },
	"error.homepage": { en: "{websiteName} Homepage", zh: "{websiteName} 首页" },
	"error.400.name": { en: "Bad Request", zh: "请求无效" },
	"error.401.name": { en: "Unauthorized", zh: "未授权" },
	"error.403.name": { en: "Forbidden", zh: "禁止访问" },
	"error.404.name": { en: "Not Found", zh: "找不到内容" },
	"error.500.name": { en: "Internal Server Error", zh: "服务器内部错误" },
	"error.400.description": { en: "Invalid request.", zh: "请求参数无效。" },
	"error.404.description": { en: "Sorry, we could not find what you were looking for.", zh: "抱歉，没有找到你要查找的内容。" },
	"error.500.description": {
		en: "An unexpected internal error has occurred. Please contact the site owner.",
		zh: "发生了未预期的内部错误，请联系站点管理员。",
	},
};

const raceNames: { [key: number]: IEntry } = {
	1: { en: "Human", zh: "人类" },
	2: { en: "Orc", zh: "兽人" },
	3: { en: "Dwarf", zh: "矮人" },
	4: { en: "Night Elf", zh: "暗夜精灵" },
	5: { en: "Undead", zh: "亡灵" },
	6: { en: "Tauren", zh: "牛头人" },
	7: { en: "Gnome", zh: "侏儒" },
	8: { en: "Troll", zh: "巨魔" },
	10: { en: "Blood Elf", zh: "血精灵" },
	11: { en: "Draenei", zh: "德莱尼" },
};

const classNames: { [key: number]: IEntry } = {
	1: { en: "Warrior", zh: "战士" },
	2: { en: "Paladin", zh: "圣骑士" },
	3: { en: "Hunter", zh: "猎人" },
	4: { en: "Rogue", zh: "潜行者" },
	5: { en: "Priest", zh: "牧师" },
	6: { en: "Death Knight", zh: "死亡骑士" },
	7: { en: "Shaman", zh: "萨满祭司" },
	8: { en: "Mage", zh: "法师" },
	9: { en: "Warlock", zh: "术士" },
	11: { en: "Druid", zh: "德鲁伊" },
};

export class I18n {
	private static cookieName = "armory_lang";

	public static isLanguage(value: unknown): value is Language {
		return value === "en" || value === "zh";
	}

	public static getCookieLanguage(req: express.Request): Language | undefined {
		const cookie = (req.headers.cookie ?? "").split(";").find((part) => part.trim().startsWith(`${I18n.cookieName}=`));
		if (cookie === undefined) {
			return undefined;
		}

		const value = decodeURIComponent(cookie.trim().substring(I18n.cookieName.length + 1));
		return I18n.isLanguage(value) ? value : undefined;
	}

	public static rememberLanguage(res: express.Response, lang: Language): void {
		// One year, no SameSite/Secure so it also works over plain http on localhost
		res.setHeader("Set-Cookie", `${I18n.cookieName}=${lang}; Max-Age=31536000; Path=/`);
	}

	public static translate(key: string, lang: Language, vars?: { [name: string]: string | number }): string {
		const entry = uiStrings[key];
		if (entry === undefined) {
			return key;
		}

		let text = entry[lang];
		if (vars !== undefined) {
			for (const name of Object.keys(vars)) {
				text = text.split(`{${name}}`).join(String(vars[name]));
			}
		}
		return text;
	}

	public static dataTablesLanguage(lang: Language): { [key: string]: unknown } {
		if (lang !== "zh") {
			// DataTables merges the given keys over its own English defaults
			return {};
		}

		return {
			search: "搜索:",
			lengthMenu: "每页显示 _MENU_ 条",
			info: "显示第 _START_ 至 _END_ 项结果，共 _TOTAL_ 项",
			infoEmpty: "显示第 0 至 0 项结果，共 0 项",
			infoFiltered: "(从 _MAX_ 项结果中筛选)",
			zeroRecords: "没有匹配的结果",
			processing: "处理中...",
			paginate: { first: "首页", last: "末页", next: "下一页", previous: "上一页" },
		};
	}

	public static raceName(raceId: number, lang: Language): string {
		return raceNames[raceId]?.[lang] ?? `Race ${raceId}`;
	}

	public static className(classId: number, lang: Language): string {
		return classNames[classId]?.[lang] ?? `Class ${classId}`;
	}
}
