// Self-rendered Chinese item tooltips, replacing the aowow widget for item links (see zhTooltips in character.hbs).
(function () {
	const config = window.zhItemTooltip;
	if (config === undefined) {
		return;
	}

	const $tip = $('<div id="zh-item-tooltip"><div class="zh-name"></div><div class="zh-lines"></div></div>').appendTo(document.body);
	const cache = {};
	const pending = {};
	let activeKey = null;
	let lastEvent = null;
	let hoverTimer = null;

	function urlFor(entry, params) {
		return config.base + encodeURIComponent(entry) + "/data" + (params !== "" ? "?" + params : "");
	}

	function position(event) {
		if (event === null) {
			return;
		}

		const gap = 14;
		const width = $tip.outerWidth();
		const height = $tip.outerHeight();
		let left = event.clientX + gap;
		let top = event.clientY + gap;
		left = left + width > window.innerWidth ? Math.max(4, event.clientX - width - gap) : left;
		top = top + height > window.innerHeight ? Math.max(4, event.clientY - height - gap) : top;
		$tip.css({ left: left, top: top });
	}

	function render(data, event) {
		$tip
			.find(".zh-name")
			.attr("class", "zh-name q" + data.quality)
			.text(data.name);
		const $lines = $tip.find(".zh-lines").empty();
		for (const line of data.lines) {
			$("<div></div>")
				.addClass("zh-line zh-" + line.cls)
				.text(line.text)
				.appendTo($lines);
		}
		$tip.show();
		position(event);
	}

	function load(key, entry, params) {
		if (cache[key] !== undefined) {
			if (cache[key] !== null && activeKey === key) {
				render(cache[key], lastEvent);
			}
			return;
		}
		if (pending[key] !== undefined) {
			return;
		}

		pending[key] = $.getJSON(urlFor(entry, params))
			.done(function (data) {
				cache[key] = data;
				if (activeKey === key) {
					render(data, lastEvent);
				}
			})
			.fail(function () {
				// A dead entry keeps the aowow tooltip disabled rather than retrying on every hover
				cache[key] = null;
			})
			.always(function () {
				delete pending[key];
			});
	}

	$(document)
		.on("mouseover", "[data-zh-item]", function (event) {
			const $link = $(this);
			const entry = $link.attr("data-zh-item");
			const params = $link.attr("data-zh-params") || "";
			const key = entry + "?" + params;
			if (key === activeKey) {
				return;
			}

			activeKey = key;
			lastEvent = event;
			clearTimeout(hoverTimer);
			$tip.hide();
			hoverTimer = setTimeout(function () {
				load(key, entry, params);
			}, config.delay);
		})
		.on("mousemove", "[data-zh-item]", function (event) {
			lastEvent = event;
			if ($tip.is(":visible")) {
				position(event);
			}
		})
		.on("mouseout", "[data-zh-item]", function () {
			activeKey = null;
			clearTimeout(hoverTimer);
			$tip.hide();
		});
})();
