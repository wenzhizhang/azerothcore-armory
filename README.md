<!-- SHIELDS -->
[![Build](https://github.com/r-o-b-o-t-o/azerothcore-armory/actions/workflows/build.yml/badge.svg)](https://github.com/r-o-b-o-t-o/azerothcore-armory/actions/workflows/build.yml)
[![Stargazers][stars-shield]][stars-url]
[![Forks][forks-shield]][forks-url]
[![Issues][issues-shield]][issues-url]
[![MIT License][license-shield]][license-url]


<!-- SUMMARY -->
<div align="center">
	<h1 align="center">AzerothCore Armory</h1>
	<p align="center">
		A website to view your <a href="https://github.com/azerothcore/azerothcore-wotlk">AzerothCore</a> server's characters
		<br />
		<a href="https://github.com/r-o-b-o-t-o/azerothcore-armory/issues/new?assignees=&labels=bug&template=bug_report.yml">Report a Bug</a>
		·
		<a href="https://github.com/r-o-b-o-t-o/azerothcore-armory/issues/new?assignees=&labels=enhancement&template=feature_request.yml">Suggest a Feature</a>
		·
		<a href="https://github.com/r-o-b-o-t-o/azerothcore-armory/issues/new?labels=question&template=question.yml">Ask a Question</a>
		·
		<a href="https://www.chromiecraft.com/armory">Demo</a>
	</p>
</div>


<!-- TABLE OF CONTENTS -->
<details>
	<summary>Table of Contents</summary>

<ol>
	<li>
		<a href="#about">About</a>
		<ul>
			<li><a href="#built-with">Built With</a></li>
		</ul>
	</li>
	<li>
		<a href="#getting-started">Getting Started</a>
		<ul>
			<li><a href="#prerequisites">Prerequisites</a></li>
			<li><a href="#installation">Installation</a></li>
			<li><a href="#configuration-reference">Configuration Reference</a></li>
		</ul>
	</li>
	<li>
		<a href="#usage">Usage</a>
		<ul>
			<li><a href="#localization">Localization</a></li>
			<li><a href="#with-docker">With Docker</a></li>
			<li><a href="#with-an-iframe">With an iframe</a></li>
			<li><a href="#demo">Demo</a></li>
		</ul>
	</li>
	<li><a href="#features">Features</a></li>
	<li><a href="#changes-in-this-fork">Changes In This Fork</a></li>
	<li><a href="#contributing">Contributing</a></li>
	<li><a href="#show-your-support">Show your Support</a></li>
	<li><a href="#license">License</a></li>
	<li><a href="#contact">Contact</a></li>
</ol>
</details>


<!-- ABOUT -->
## About

AzerothCore-Armory is a website that enables you to view your [AzerothCore][github-ac] server's characters and guilds.  
At the time I started working on this project (end of 2021), there were virtually no modern and public/open-source armory projects.  
I also noticed that such a tool was frequently requested in the AzerothCore Discord server, so I decided to make one. Hope you like it!

<details>
	<summary>View screenshots</summary>

![Main page](readme/img/index.png)
![Character page](readme/img/cayla.png)
![Character talents](readme/img/talents.png)
![Character achievements](readme/img/achievements.png)
![Guild page](readme/img/guild.png)
</details>


### Built With

* [Node.js](https://nodejs.org/)
* [TypeScript](https://www.typescriptlang.org/)
* [Express JS](https://expressjs.com/)
* [Handlebars](https://handlebarsjs.com/)
* [JQuery](https://jquery.com/)
* [DataTables](https://datatables.net/)
* [Bulma](https://bulma.io/)

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- GETTING STARTED -->
## Getting Started

### Prerequisites

* [Node.js](https://nodejs.org/en/download/)
* An [AzerothCore][github-ac]-based server database
* *(Optional)* [Docker](https://www.docker.com/get-started)

### Installation

1. Clone the repository:  
	* With HTTPS:
		```sh
		git clone https://github.com/r-o-b-o-t-o/azerothcore-armory.git
		```
		**OR**
	* With SSH:
		```sh
		git clone git@github.com:r-o-b-o-t-o/azerothcore-armory.git
		```
2. Install the dependencies:
	```sh
	cd azerothcore-armory/
	npm install
	```
3. Configure the application: copy `config.default.json` to `config.json` or `.env.example` to `.env` and edit the resulting file.  
	See the [Configuration Reference](#configuration-reference) below for a description of all values.
4. Download the model viewer's data from the [Releases](https://github.com/r-o-b-o-t-o/azerothcore-armory/releases) page and extract it to the `data/` directory.  
	The archive contains the `bone/`, `meta/`, `mo3/` and `textures/` folders. If you already keep them somewhere else, link them into `data/` instead of copying ~2 GB of files:  
	```powershell
	# Run from the repository root (Windows)
	New-Item -ItemType Junction -Path "data\bone"     -Target "E:\armory-data\bone"
	New-Item -ItemType Junction -Path "data\meta"     -Target "E:\armory-data\meta"
	New-Item -ItemType Junction -Path "data\mo3"      -Target "E:\armory-data\mo3"
	New-Item -ItemType Junction -Path "data\textures" -Target "E:\armory-data\textures"
	```
	Leave the `data/*.csv` and `data/*.png` files of this repository in place: they are the DBC exports used for tooltips, talents and achievements.

### Configuration Reference

<details>
	<summary>Main configuration</summary>

| config.json                    | .env                                               | Type                          | Default value                              | Description                                                                                                                                                                                            |
|--------------------------------|----------------------------------------------------|-------------------------------|--------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `listenPort`                   | `ACORE_ARMORY_LISTEN_PORT`                         | Number                        | `48733`                                    | The TCP port the web server listens on                                                                                                                                                                 |
| `aowowUrl`                     | `ACORE_ARMORY_AOWOW_URL`                           | String                        | `"https://wowgaming.altervista.org/aowow"` | The URL of the AoWoW database to use for tooltips and links                                                                                                                                            |
| `websiteUrl`                   | `ACORE_ARMORY_WEBSITE_URL`                         | String                        | `"https://mywebsite.com"`                  | Your website's URL. Used to redirect to the homepage on error pages                                                                                                                                    |
| `websiteName`                  | `ACORE_ARMORY_WEBSITE_NAME`                        | String                        | `"My Website"`                             | Your website's name. Displayed in the redirect button on error pages                                                                                                                                   |
| `websiteRoot`                  | `ACORE_ARMORY_WEBSITE_ROOT`                        | String                        | `""`                                       | The root of your armory's URL. If your armory is hosted on, for example,   `http://mywebsite.com/azerothcore-armory`, the `websiteRoot` value should be   `"/azerothcore-armory"`                      |
| `iframeMode`                   | `ACORE_ARMORY_IFRAME_MODE__`...                    | Object                        |                                            | Settings for the iframe mode                                                                                                                                                                           |
| `iframeMode.enabled`           | `ACORE_ARMORY_IFRAME_MODE__ENABLED`                | Boolean                       | `false`                                    | Set to `true` if you want to embed the armory in an iframe                                                                                                                                             |
| `iframeMode.url`               | `ACORE_ARMORY_IFRAME_MODE__URL`                    | String                        | `"https://mywebsite.com/armory"`           | Set this to the URL of the page that hosts the `iframe`                                                                                                                                                |
| `loadDbcs`                     | `ACORE_ARMORY_LOAD_DBCS`                           | Boolean                       | `true`                                     | Loads the DBC data from the `data` directory into memory when starting   up. It is highly recommended to set this to `true`. Only use `false` to keep   memory usage low, on a test server for example |
| `hideGameMasters`              | `ACORE_ARMORY_HIDE_GAME_MASTERS`                   | Boolean                       | `true`                                     | Hides Game Master characters if set to `true`. They will not be found in   the search page, and their character pages will show a 404 error                                                            |
| `transmogModule`               | `ACORE_ARMORY_TRANSMOG_MODULE`                     | Boolean                       | `false`                                    | Set this to `true` if your server uses the [transmogrification   module](https://github.com/azerothcore/mod-transmog) and you want to display   the transmogrified items on the 3D model               |
| `challengeModesModule`         | `ACORE_ARMORY_CHALLENGE_MODES_MODULE`              | Boolean                       | `false`                                    | Set this to `true` if your server uses the [challenge modes    module](https://github.com/azerothcore/mod-challenge-modes) and you want to display which challenges a character took                                                     |
| `useZamCdn`                    | `ACORE_ARMORY_USE_ZAM_CDN`                         | Boolean                       | `false`                                    | Set this to `true` to use the ZAM network CDN for the 3D model viewer   instead of the assets in your local `data` folder                                                                              |
| `defaultLanguage`              | `ACORE_ARMORY_DEFAULT_LANGUAGE`                    | String                        | `"en"`                                     | The UI language used when the visitor has not chosen one yet. Either `"en"` or `"zh"`                                                  |
| `realms`                       | `ACORE_ARMORY_REALMS__`...                         | Array of objects              |                                            | An array of realm configurations                                                                                                                                                                       |
| `realms[0].name`               | `ACORE_ARMORY_REALMS__0__NAME`                     | String                        | `"AzerothCore"`                            | The name of the realm. Will be used in the URLs, shown on the character   pages and in the search page if you have multiple realms                                                                     |
| `realms[0].realmId`            | `ACORE_ARMORY_REALMS__0__REALM_ID`                 | Number                        | `1`                                        | The realm's ID, this must match the `id` column of the `realmlist` table   in the auth database                                                                                                        |
| `realms[0].authDatabase`       | `ACORE_ARMORY_REALMS__0__AUTH_DATABASE`            | String                        | `"acore_auth"`                             | The name of the auth database                                                                                                                                                                          |
| `realms[0].charactersDatabase` | `ACORE_ARMORY_REALMS__0__CHARACTERS_DATABASE__`... | Database configuration object |                                            | Configuration for the characters database. See "Database   configuration" below                                                                                                                        |
| `worldDatabase`                | `ACORE_ARMORY_WORLD_DATABASE__`...                 | Database configuration object |                                            | Configuration for the world database. This is shared between all realms   at the moment. See "Database configuration" below                                                                            |
| `dbQueryTimeout`               | `ACORE_ARMORY_DB_QUERY_TIMEOUT`                    | Number                        | `10000`                                    | The maximum duration in milliseconds of a database query before it times   out                                                                                                                         |
</details>

<details>
	<summary>Database configuration</summary>

| config.json | .env          | Type   | Default value | Description                                    |
|-------------|---------------|--------|---------------|------------------------------------------------|
| `host`      | ...`HOST`     | String | `"localhost"` | The hostname or IP address of the MySQL server |
| `port`      | ...`PORT`     | Number | `3306`        | The port that the MySQL server runs on         |
| `user`      | ...`USER`     | String | `acore`       | The MySQL user used to connect to the database |
| `password`  | ...`PASSWORD` | String | `acore`       | The password for the specified MySQL user      |
| `database`  | ...`DATABASE` | String |               | The name of the MySQL database                 |
</details>

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- USAGE -->
## Usage

Build the application:
```sh
npm run build
```
Start the application:
```sh
npm start
```
Open a web browser and navigate to http://localhost:48733

Other useful npm scripts:
* `npm run clean`: cleans the build directory
* `npm run watch`: watches for changes and rebuilds automatically, useful for development
* `npm run cleardata`: clears the data downloaded for the 3D model viewer
* `npm run extractzh`: extracts Chinese item and spell text from a 3.3.5a Chinese client's DBC directory, see [Localization](#localization)

### Localization

The interface is available in English and 简体中文:
* The choice is remembered in the `armory_lang` cookie for one year; the link in the top right corner of every page switches between the two languages.
* Append `?lang=zh` or `?lang=en` to any URL to switch immediately and store the choice, e.g. `http://localhost:48733/?lang=zh`.
* `defaultLanguage` decides the language for first-time visitors.

What gets translated:
* The interface itself (navigation, character header, equipment slot names, table headers, error pages, DataTables) comes from the dictionary in [`src/armory/i18n.ts`](src/armory/i18n.ts).
* Item names are looked up in the `item_template_locale` table of your world database, preferring `zhCN`, then `zhTW`, then the English `item_template.name`. Those locale rows are part of the AzerothCore WotLK database dumps; without them the equipment list simply shows English names.
* Spell, talent and achievement names stay English: they are read from DBC-derived data, which has no Chinese strings in a 3.3.5 database.

#### Chinese item tooltips

By default the tooltips come from the aowow widget, which is English-only. In Chinese mode the armory can render its own item tooltips instead (name with its random property, type, armor/damage, applied enchantment, requirements, stats, durability, sockets, set and set bonuses, use/equip effects, flavor text, item level and bonding), fully in 简体中文.

This needs the localized strings from a 3.3.5a Chinese client, which are not part of the database:

```sh
npm run build
npm run extractzh -- --dbc "path/to/World of Warcraft 3.3.5a CN/dbc"
```

* The JSON files land in `data/i18n-zh/`, which is gitignored: they come from a game client, so keep them local and do not publish them.
* Restart the armory afterwards. Without those files everything falls back to the aowow tooltips, with a warning in the log.
* Only item links on the character page opt out of the aowow widget, through `data-disable-wowhead-tooltip="true"`; spell links (talents, mounts) keep using it.
* Known gaps: bonuses that the client scales with level (`+$i` in a random suffix) and a minority of spell descriptions with client-only tokens are dropped line by line rather than shown unresolved.

### With Docker

You can also use [Docker](https://www.docker.com/), simply use `docker-compose`:
```sh
cd azerothcore-armory/
docker-compose up -d
```
*Note: the Docker version supports only the `.env` file for configuration, not `config.json`*

### With an iframe

You might want to integrate the application directly into your existing website using an `iframe`.
1. Set `iframeMode`.`enabled` to `true` in your configuration.
2. Set `iframeMode`.`url` in your configuration to the URL in your website that the armory will be accessible from (the page hosting the `iframe`).
3. Embed the code snippet below into your page.  
Make sure you replace the URL `http://localhost:48733` with your Armory's URL (the same URL as `iframeMode`.`url`) at the end of the code snippet.
<details>
	<summary>Click to expand embed code</summary>

```html
<style>
	#armory-iframe {
		/*
		* Using min-width to set the width of the iFrame, works around an issue in iOS that can prevent the iFrame from sizing correctly.
		* See: https://github.com/davidjbradshaw/iframe-resizer
		*/
		width: 1px;
		min-width: 100%;

		border: none;
	}
</style>

<iframe id="armory-iframe"></iframe>

<script type="application/javascript" src="https://cdn.jsdelivr.net/npm/iframe-resizer@4.3.2/js/iframeResizer.min.js"></script>
<script type="application/javascript">
	let resizeSetup = false;
	window.addEventListener("message", (ev) => {
		if (ev.data.url !== undefined) {
			const url = ev.data.url.trim().replace(/^\//, "");
			window.history.replaceState(null, null, url === "" ? window.location.pathname : ("?" + url));
		} else if (ev.data === "contentLoaded") {
			if (!resizeSetup) {
				iFrameResize({ checkOrigin: false, autoResize: true }, "#armory-iframe");
				resizeSetup = true;
			} else {
				document.getElementById("armory-iframe").iFrameResizer.resize();
			}
		}
	});

	const iframe = document.getElementById("armory-iframe");
	const url = window.location.search.replace(/^\?/, "");
	iframe.src = "http://localhost:48733/" + url;
</script>
```
</details>


### Demo

This repository is used in production over at [ChromieCraft](https://www.chromiecraft.com/armory), check it out there!

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- FEATURES -->
## Features

- [X] Characters list / search page
	- [X] Challenge modes column with a filter, when the module is enabled
- [X] Character page
	- [X] Online/offline status
	- [X] Equipment with tooltips
	- [X] Fully Chinese equipment tooltips, when the client DBC text was extracted
	- [X] Equipment list with localized item names
	- [X] Professions with skill values, read from `character_skills`
	- [X] 3D model, including mounts and [transmogrifications](https://github.com/azerothcore/mod-transmog)
	- [X] Talent trees, including glyphs and dual spec support
	- [X] Achievements
	- [X] PvP statistics, including arena teams
	- [X] Challenge modes badges, when the [challenge modes module](https://github.com/azerothcore/mod-challenge-modes) is enabled
	- [ ] Statistics (from the achievements panel in-game)
	- [ ] Reputations
	- [ ] Stats (from the character sheet, i.e. health, mana, etc)
- [X] Guild page
	- [X] Guild emblem
	- [X] Members list
	- [ ] PvE statistics
- [X] English / 简体中文 interface, switchable per visitor
- [X] Multiple realms support
- [ ] PvE ladder
- [ ] PvP ladder
- [X] Arena ladder
- [ ] Achievements ladder

See the [open issues](https://github.com/r-o-b-o-t-o/azerothcore-armory/issues) for a list of suggested features and known issues.

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- FORK -->
## Changes In This Fork

Compared to [upstream][github-armory], this fork adds:

* **Localization** (English / 简体中文) on every page, including the DataTables controls. See [Localization](#localization).
* **Chinese item tooltips** rendered by the armory itself from the DBC text of a Chinese 3.3.5a client, replacing the English AoWoW widget on the character page. See [Chinese item tooltips](#chinese-item-tooltips).
* **Professions panel** on the character page, built from `character_skills`. The skill ids follow the `Skills` enum of the core, the icons are checked against the AoWoW icon archive, and skills without a known icon are rendered as text only.
* **Equipment list** on the character page, ordered by the core's `EquipmentSlots` enum, using WoW's item quality colors and item names localized through `item_template_locale`.
* **Self-hosted front-end assets**: jQuery, DataTables and its Responsive extension are served from `static/js`, `static/css` and `static/img` instead of a CDN, so the site makes no external requests except for the icons, tooltips and item links that point at `aowowUrl`.
* **Page background and narrower character block**: `static/img/bg.jpg` (gitignored, supply your own image) is drawn fixed and cover-sized behind the scrolling content, and the 3D model with its equipment slots is capped at 760px wide instead of filling the page. Without the file the plain dark background is used.
* **Challenge modes display** for the [mod-challenge-modes](https://github.com/azerothcore/mod-challenge-modes) module: the badges shown under the character name on all four character tabs, and the filterable column on the search page, are read from `character_settings` where `source = 'mod-challenge-modes'`. The row holds one space separated number per setting, so the armory indexes it the same way the module's `ChallengeModeSettings` enum does. Names follow the in-game shrine gossip menu. Note that the module clears a flag once the character passes its `<Challenge>.DisableLevel`, and that reaching level 80 therefore retires the badge; nothing in the row records when a challenge started. Requires `EnablePlayerSettings = 1` in `worldserver.conf`. Enabling it on a server without the module is harmless: an empty `character_settings` table simply means every character shows no challenge, and if the table is missing altogether the armory logs a warning on startup and keeps the feature off instead of failing on every page.
* **`listenPort` configuration**, so several instances can run side by side.

<!-- CONTRIBUTING -->
## Contributing

Any and all contributions are **greatly appreciated**.

If you have a suggestion that would make this project better, feel free to fork the repository and create a Pull Request. You can also open a [Feature Request][feature-request].

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- SUPPORT -->
## Show your Support

⭐️ Give the project a star if you like it!

<a href="https://ko-fi.com/roboto" target="_blank"><img height="35" style="border:0px; height:46px;" src="https://cdn.ko-fi.com/cdn/kofi5.png?v=3" border="0" alt="Buy Me a Coffee at ko-fi.com" />

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- LICENSE -->
## License

Distributed under the MIT License. See the [`LICENSE`][license-url] file for more information.

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- CONTACT -->
## Contact

<img src="https://img.shields.io/badge/Discord-5865F2?style=flat&logo=discord&logoColor=white"/> Feel free to get in touch with me on Discord: `roboto_`

<p align="right">(<a href="#top">back to top</a>)</p>


<!-- MARKDOWN LINKS -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[github-ac]: https://github.com/azerothcore/azerothcore-wotlk
[github-armory]: https://github.com/r-o-b-o-t-o/azerothcore-armory
[stars-shield]: https://img.shields.io/github/stars/r-o-b-o-t-o/azerothcore-armory.svg?style=flat
[stars-url]: https://github.com/r-o-b-o-t-o/azerothcore-armory/stargazers
[forks-shield]: https://img.shields.io/github/forks/r-o-b-o-t-o/azerothcore-armory.svg?style=flat
[forks-url]: https://github.com/r-o-b-o-t-o/azerothcore-armory/network/members
[issues-shield]: https://img.shields.io/github/issues/r-o-b-o-t-o/azerothcore-armory.svg?style=flat
[issues-url]: https://github.com/r-o-b-o-t-o/azerothcore-armory/issues
[license-shield]: https://img.shields.io/github/license/r-o-b-o-t-o/azerothcore-armory.svg?style=flat
[license-url]: https://github.com/r-o-b-o-t-o/azerothcore-armory/blob/master/LICENSE
[feature-request]: https://github.com/r-o-b-o-t-o/azerothcore-armory/issues/new?assignees=&labels=enhancement&template=feature_request.yml
