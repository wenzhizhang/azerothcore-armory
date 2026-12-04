import * as express from "express";

import { Utils } from "../Utils";
import { Armory } from "../Armory";
import { I18n, Language } from "../i18n";
import { DataTablesSsp, IColumnJoin, IColumnSettings } from "../DataTablesSsp";
import { challengeModeWhere, challengeModesJoinWhere, listChallengeModes, renderChallengeBadges } from "../ChallengeModes";

export class IndexController {
	private armory: Armory;

	public constructor(armory: Armory) {
		this.armory = armory;
	}

	public async index(req: express.Request, res: express.Response): Promise<void> {
		const lang = (res.locals.lang as Language) ?? "en";

		res.render("index.hbs", {
			title: I18n.translate("site.name", lang),
			realms: this.armory.config.realms.map((r) => r.name),
			dtLanguage: I18n.dataTablesLanguage(lang),
			showChallengeModes: this.armory.config.challengeModesModule,
			challengeModes: this.armory.config.challengeModesModule ? listChallengeModes(lang) : [],
		});
	}

	public async search(req: express.Request, res: express.Response, next: express.NextFunction): Promise<void> {
		const realmName = req.query.realm as string;
		const realm = realmName === undefined ? this.armory.config.realms[0] : this.armory.config.realms.find((r) => r.name === realmName);
		if (realm === undefined) {
			return next(400);
		}

		const lang = (res.locals.lang as Language) ?? "en";
		const db = this.armory.getCharactersDb(realm.name);
		const charSet = await this.armory.getDatabaseCharset(realm.name);

		// DataTablesSsp puts the extra data columns behind the displayed ones, so the gender slot the
		// race icon needs depends on how many display columns this realm gets.
		let genderIndex = 6;
		const columns: IColumnSettings[] = [
			{ name: "name", collation: `${charSet}_general_ci` },
			{ table: "guild", name: "name" },
			{ name: "level" },
			{ name: "class", formatter: (cls) => Utils.classNames[cls] },
			{ name: "race", formatter: (race, row) => `${Utils.raceNames[race]}_${row[genderIndex] === 0 ? "male" : "female"}` },
			{ name: "online", formatter: (online) => online === 1 },
		];
		const joins: IColumnJoin[] = [
			{ table1: "characters", column1: "guid", table2: "guild_member", column2: "guid", kind: "LEFT" },
			{ table1: "guild_member", column1: "guildid", table2: "guild", column2: "guildid", kind: "LEFT" },
		];

		if (this.armory.config.challengeModesModule) {
			columns.push({
				table: "character_settings",
				name: "data",
				formatter: (data) => renderChallengeBadges(data as string | null, lang),
			});
			joins.push({
				table1: "characters",
				column1: "guid",
				table2: "character_settings",
				column2: "guid",
				kind: "LEFT",
				// character_settings keeps one row per source, so the join has to pick the module's row
				where: challengeModesJoinWhere,
			});
		}
		genderIndex = columns.length;

		let ssp = new DataTablesSsp(req.query, db, "characters", "guid", columns);
		ssp.joins = joins;
		ssp.extraDataColumns = ["`characters`.`gender`"];

		if (this.armory.config.hideGameMasters) {
			ssp.joins.push({
				table1: "characters",
				column1: "account",
				table2: "account_access",
				column2: "id",
				database2: realm.authDatabase,
				kind: "LEFT",
				where: `AND \`account_access\`.\`RealmID\` IN (-1, ${realm.realmId}) AND \`account_access\`.\`gmlevel\` > 0`,
			});
			ssp = ssp.where("`account_access`.`id` IS NULL");
		}

		const challengeWhere = this.armory.config.challengeModesModule ? challengeModeWhere(String(req.query.challenge ?? "")) : null;
		if (challengeWhere !== null) {
			ssp = ssp.where(challengeWhere);
		}

		const result = await ssp.where("`deleteInfos_Account` IS NULL").run(this.armory.config.dbQueryTimeout);

		res.json({
			...result,
			realm: realm.name,
		});
	}
}
