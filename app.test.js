/**
 * @jest-environment jsdom
 */

const { getResultClass, renderTable } = require("./app");

// ---------------------------------------------------------------------------
// getResultClass
// ---------------------------------------------------------------------------
describe("getResultClass", () => {
	it('returns "hit" for exact "中"', () => {
		expect(getResultClass("中")).toBe("hit");
	});

	it('returns "hit" when value has leading/trailing whitespace', () => {
		expect(getResultClass("  中 ")).toBe("hit");
	});

	it('returns "miss" for "否1"', () => {
		expect(getResultClass("否1")).toBe("miss");
	});

	it('returns "miss" for "否2"', () => {
		expect(getResultClass("否2")).toBe("miss");
	});

	it('returns "miss" for "否3"', () => {
		expect(getResultClass("否3")).toBe("miss");
	});

	it('returns "miss" for bare "否"', () => {
		expect(getResultClass("否")).toBe("miss");
	});

	it('returns "pending" for "期待"', () => {
		expect(getResultClass("期待")).toBe("pending");
	});

	it('returns "pending" when "期待" has whitespace', () => {
		expect(getResultClass("  期待  ")).toBe("pending");
	});

	it("returns empty string for null", () => {
		expect(getResultClass(null)).toBe("");
	});

	it("returns empty string for undefined", () => {
		expect(getResultClass(undefined)).toBe("");
	});

	it("returns empty string for empty string", () => {
		expect(getResultClass("")).toBe("");
	});

	it("returns empty string for whitespace-only string", () => {
		expect(getResultClass("   ")).toBe("");
	});

	it("returns empty string for unrecognized value", () => {
		expect(getResultClass("其他")).toBe("");
	});
});

// ---------------------------------------------------------------------------
// renderTable
// ---------------------------------------------------------------------------
describe("renderTable", () => {
	beforeEach(() => {
		document.body.innerHTML = '<div id="tableBody"></div>';
	});

	it("shows error message when records is null", () => {
		renderTable(null);
		const tbody = document.getElementById("tableBody");
		expect(tbody.innerHTML).toContain("暂无数据");
		expect(tbody.querySelector(".state-error")).not.toBeNull();
	});

	it("shows error message when records is an empty array", () => {
		renderTable([]);
		const tbody = document.getElementById("tableBody");
		expect(tbody.innerHTML).toContain("暂无数据");
	});

	it("shows error message when records is not an array", () => {
		renderTable("not an array");
		const tbody = document.getElementById("tableBody");
		expect(tbody.innerHTML).toContain("暂无数据");
	});

	it("renders a single record correctly", () => {
		const records = [
			{
				"日期": "5月1日",
				"赛事分析": "001胜 003双平",
				"百元可中": "202",
				"结果": "中",
			},
		];
		renderTable(records);
		const tbody = document.getElementById("tableBody");
		const rows = tbody.querySelectorAll(".tr");
		expect(rows.length).toBe(1);

		const dateCell = rows[0].querySelector(".td-date");
		expect(dateCell.textContent).toBe("5月1日");

		const analysisCell = rows[0].querySelector(".td-analysis");
		expect(analysisCell.textContent).toBe("001胜 003双平");

		const prizeCell = rows[0].querySelector(".td-prize");
		expect(prizeCell.textContent).toBe("202元");

		const resultCell = rows[0].querySelector(".td-result");
		expect(resultCell.textContent).toBe("中");
		expect(resultCell.classList.contains("hit")).toBe(true);
	});

	it("renders multiple records with correct row count", () => {
		const records = [
			{ "日期": "5月1日", "赛事分析": "A", "百元可中": "100", "结果": "中" },
			{ "日期": "5月2日", "赛事分析": "B", "百元可中": "200", "结果": "否1" },
			{ "日期": "5月3日", "赛事分析": "C", "百元可中": "300", "结果": "期待" },
		];
		renderTable(records);
		const rows = document.querySelectorAll(".tr");
		expect(rows.length).toBe(3);
	});

	it("applies correct CSS classes for each result type", () => {
		const records = [
			{ "日期": "1", "赛事分析": "", "百元可中": "", "结果": "中" },
			{ "日期": "2", "赛事分析": "", "百元可中": "", "结果": "否2" },
			{ "日期": "3", "赛事分析": "", "百元可中": "", "结果": "期待" },
		];
		renderTable(records);
		const results = document.querySelectorAll(".td-result");
		expect(results[0].classList.contains("hit")).toBe(true);
		expect(results[1].classList.contains("miss")).toBe(true);
		expect(results[2].classList.contains("pending")).toBe(true);
	});

	it("sets incremental animation-delay on each row", () => {
		const records = [
			{ "日期": "1", "赛事分析": "", "百元可中": "", "结果": "中" },
			{ "日期": "2", "赛事分析": "", "百元可中": "", "结果": "中" },
			{ "日期": "3", "赛事分析": "", "百元可中": "", "结果": "中" },
		];
		renderTable(records);
		const rows = document.querySelectorAll(".tr");
		expect(rows[0].style.animationDelay).toBe("0ms");
		expect(rows[1].style.animationDelay).toBe("25ms");
		expect(rows[2].style.animationDelay).toBe("50ms");
	});

	it("renders empty prize cell when 百元可中 is missing", () => {
		const records = [
			{ "日期": "1", "赛事分析": "A", "结果": "中" },
		];
		renderTable(records);
		const prizeCell = document.querySelector(".td-prize");
		expect(prizeCell.textContent).toBe("");
	});

	it("handles record with missing fields gracefully", () => {
		const records = [{}];
		renderTable(records);
		const row = document.querySelector(".tr");
		expect(row).not.toBeNull();
		expect(document.querySelector(".td-date").textContent).toBe("");
		expect(document.querySelector(".td-analysis").textContent).toBe("");
		expect(document.querySelector(".td-prize").textContent).toBe("");
		expect(document.querySelector(".td-result").textContent).toBe("");
	});

	it("appends 元 suffix to prize values", () => {
		const records = [
			{ "日期": "1", "赛事分析": "", "百元可中": "999", "结果": "" },
		];
		renderTable(records);
		expect(document.querySelector(".td-prize").textContent).toBe("999元");
	});

	it("renders data.json fixture correctly", () => {
		const data = require("./data.json");
		renderTable(data);
		const rows = document.querySelectorAll(".tr");
		expect(rows.length).toBe(data.length);

		const firstDate = rows[0].querySelector(".td-date");
		expect(firstDate.textContent).toBe("4月27日");

		const lastResult = rows[rows.length - 1].querySelector(".td-result");
		expect(lastResult.textContent).toBe("期待");
		expect(lastResult.classList.contains("pending")).toBe(true);
	});
});
