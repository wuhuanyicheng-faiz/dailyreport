/**
 * Returns the CSS class name for a given result value.
 *   "中"      → "hit"
 *   "否..."   → "miss"
 *   "期待"    → "pending"
 *   otherwise → ""
 */
function getResultClass(result) {
	if (!result) return "";
	const s = result.trim();
	if (s === "中") return "hit";
	if (s.startsWith("否")) return "miss";
	if (s === "期待") return "pending";
	return "";
}

/**
 * Renders match-analysis records into the #tableBody element.
 * Each record is expected to have keys: 日期, 赛事分析, 百元可中, 结果.
 */
function renderTable(records) {
	const tbody = document.getElementById("tableBody");

	if (!Array.isArray(records) || records.length === 0) {
		tbody.innerHTML = '<div class="state-error">暂无数据</div>';
		return;
	}

	const html = records
		.map(function (row, idx) {
			const resultClass = getResultClass(row["结果"]);
			const delayMs = idx * 25 + "ms";

			const prizeText = row["百元可中"] ? row["百元可中"] + "元" : "";

			return [
				'<div class="tr" style="animation-delay:' + delayMs + '">',
				'<div class="td td-date">' + (row["日期"] || "") + "</div>",
				'<div class="td td-analysis">' + (row["赛事分析"] || "") + "</div>",
				'<div class="td td-prize">' + prizeText + "</div>",
				'<div class="td td-result ' + resultClass + '">' + (row["结果"] || "") + "</div>",
				"</div>",
			].join("");
		})
		.join("");

	tbody.innerHTML = html;
}

if (typeof module !== "undefined" && module.exports) {
	module.exports = { getResultClass, renderTable };
}
