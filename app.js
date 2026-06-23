/* ════════════════════════════════════════════════
   Shared Utilities
   ════════════════════════════════════════════════ */

/**
 * Map a result string to its CSS state class.
 *   "中"      → "hit"
 *   "否…"     → "miss"
 *   "期待"    → "pending"
 */
function getResultClass(result) {
	if (!result) return "";
	var s = result.trim();
	if (s === "中") return "hit";
	if (s.startsWith("否")) return "miss";
	if (s === "期待") return "pending";
	return "";
}

/**
 * Safely read a field from a record, returning "" if missing.
 */
function field(record, key) {
	return record[key] || "";
}

/**
 * Build the HTML for a single table row.
 *   idx is used to compute the staggered animation delay.
 */
function buildRow(row, idx) {
	var resultClass = getResultClass(field(row, "结果"));
	var delayMs = idx * 25 + "ms";
	var prizeRaw = field(row, "百元可中");
	var prizeText = prizeRaw ? prizeRaw + "元" : "";

	return (
		'<div class="tr grid-row" style="animation-delay:' +
		delayMs +
		'">' +
		'<div class="td td-date">' +
		field(row, "日期") +
		"</div>" +
		'<div class="td td-analysis">' +
		field(row, "赛事分析") +
		"</div>" +
		'<div class="td td-prize">' +
		prizeText +
		"</div>" +
		'<div class="td td-result ' +
		resultClass +
		'">' +
		field(row, "结果") +
		"</div>" +
		"</div>"
	);
}

/* ════════════════════════════════════════════════
   Render
   ════════════════════════════════════════════════ */

function renderTable(records) {
	var tbody = document.getElementById("tableBody");

	if (!Array.isArray(records) || records.length === 0) {
		tbody.innerHTML = '<div class="state-error">暂无数据</div>';
		return;
	}

	tbody.innerHTML = records.map(buildRow).join("");
}

/* ════════════════════════════════════════════════
   Initialisation — fetch external data and render
   ════════════════════════════════════════════════ */

fetch("./data.json")
	.then(function (r) {
		return r.json();
	})
	.then(renderTable)
	.catch(function () {
		var tbody = document.getElementById("tableBody");
		if (tbody) {
			tbody.innerHTML = '<div class="state-error">数据加载失败</div>';
		}
	});
