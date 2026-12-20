import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../docs/index.html", import.meta.url), "utf8");
let checks = 0;
let failures = 0;
function check(name, ok) {
checks += 1;
if (!ok) { failures += 1; console.error("FAIL " + name); }
}
const required = [
"Expenso", "PRINCE SHAH", "Menu", "Dashboard", "Transactions", "Export to Excel",
"Analytics", "Calendar", "Budget Planning", "ITR", "Settings", "Help",
"Welcome back, PRINCE SHAH", "Total Balance", "Monthly Income", "Monthly Expenses",
"Savings Rate", "Recent Transactions", "All Transactions", "All Types", "All Categories",
"Add New Transaction", "Fill in the details below", "Recurring transaction",
"Monthly Trend", "Category Distribution", "Top Categories", "Time pass", "Synced",
"Update Progress", "Old versus new", "Section 80C", "Section 80D", "HRA exemption",
"Home loan interest", "Currency", "Date Format", "Language", "Help &amp; Support",
"khana", "10000", "Sugarcane juice", "29.99", "Rent",
"Website dev project", "3400", "Static sample-data demo", "cannot run on GitHub Pages",
"Export to CSV", "expenso-transactions.xls", "expenso-transactions.csv",
"data-view=\"dashboard\"", "data-view=\"transactions\"", "data-view=\"analytics\"",
"data-view=\"calendar\"", "data-view=\"budget\"", "data-view=\"itr\"",
"data-view=\"settings\"", "data-view=\"help\"", "#0b1622", "#162636", "#2563eb"
];
for (const text of required) check("contains " + text, html.includes(text));
check("no html comments", !html.includes("<!--"));
check("no block comments", !html.includes("/*"));
const script = html.split("<script>")[1].split("</script>")[0];
check("no line comments", !/(^|\s)\/\//.test(script));
check("no emojis", !/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(html));
check("iife strict", script.includes("(function ()") && script.includes("\"use strict\""));
for (const bad of ["var history", "var status", "var name", "var location", "var event", "var top", "var parent", "var length", "var origin", "var self"]) {
check("no global collision " + bad, !script.includes(bad));
}
check("amount two decimals", script.includes("Math.round(amount * 100)"));
check("itr cess", script.includes("1.04"));
check("budget sync recompute", script.includes("spentForCategory"));
check("calendar nav", script.includes("calPrev") && script.includes("calNext"));
check("settings conversion", script.includes("RATES") && script.includes("saveSettingsBtn"));
for (const bad of ["Dynamic Clicked Title", "clickedBar", "linear-gradient", "#ff4081", "#00e676", "#00e5ff", "#22d3ee", "#38bdf8"]) {
check("no invented deviation " + bad, !html.includes(bad));
}
check("video palette", ["#0b1622", "#162636", "#2563eb", "#22c55e", "#ef4444", "#94a3b8"].every(function (c) { return html.includes(c); }));
console.log(checks + " checks, " + failures + " failures");
process.exit(failures ? 1 : 0);
