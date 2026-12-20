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
"Savings Rate", "Recent Transactions", "Transactions | Expenso", "All Types", "All Categories",
"Add New Transaction", "Fill in the details below", "Recurring transaction",
"Monthly Trend", "Category Distribution", "Top Categories", "Time pass", "Synced",
"Update Progress", "Old vs New Tax Regime", "Section 80C", "Section 80D", "HRA exemption",
"Home loan interest", "Currency", "Date Format", "Language", "Help &amp; Support",
"khana", "10000", "Sugarcane juice", "29.99", "Rent",
"Welcome to", "Hated by other trackers", "Get started for free", "Log in",
"Smart Money Management", "Welcome back, PRINCE", "28,270.00", "Quick Actions",
"Add Income", "Add Expense", "New Budget", "Responsive Design", "Visual Analytics",
"Financial Insights", "Complete Financial Management", "Try the dashboard",
"Explore transactions", "View analytics", "Check the calendar", "Plan your budget",
"Explore tax planning", "Ready to take control?", "Create free account",
"Welcome to Expenso", "Sign in to manage your finances", "Email address",
"Sign in with Email", "Or continue with", "Sign in with Google", "Don't have an account?",
"Terms of Service", "Privacy Policy", "publicHome", "publicSignin", "publicSignup",
"Export Transactions", "Filter Transactions", "Start Date", "End Date", "Data Preview",
"Ready to Export:", "Your file will be ready to download immediately",
"Top Categories", "expense transactions", "Synced with transactions",
"ITR Overview", "Enter Your Tax Details", "Annual Income", "Salary Income",
"Business Income", "Other Income", "Eligible Deductions", "Section 80C (max",
"PPF, ELSS, Life Insurance, EPF", "Section 80D (Health Insurance)", "Capital Gains (if any)",
"Age Category", "Below 60 years", "Senior Citizen (60-80 years)",
"Super Senior Citizen (Above 80 years)", "Tax Regime Preference", "Show Both Regimes",
"Calculate Tax Estimate", "Your Tax Estimate", "Old Tax Regime", "New Tax Regime",
"79,352", "46,800", "32,552", "Tax Saving Suggestions", "New Regime Features",
"User Guide", "Feature Documentation", "FAQs", "How do I export my data?",
"data-view=\"export\"", "view-export", "exportPreviewBody", "dotmark",
"Website dev project", "3400", "Static sample-data demo", "cannot run on GitHub Pages",
"expenso-transactions.xls",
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
check("public flow", script.includes("showPublic") && script.includes("enterApp") && script.includes("googleSigninBtn"));
check("export filters preview", script.includes("exportFilteredTxs") && script.includes("renderExport") && script.includes("fmtDate(t.date)"));
check("no iso export preview", !script.includes("toISOString"));
check("budget edit", script.includes("openBudgetModal") && script.includes("data-editbudget"));
check("itr original slabs", script.includes("[600000, 0.05]") && script.includes("[900000, 0.1]"));
check("initial khana absent", !script.includes('title: "khana"'));
for (const bad of ["Dynamic Clicked Title", "clickedBar", "setClicked", "selectTx", "linear-gradient", "#ff4081", "#00e676", "#00e5ff", "#22d3ee", "#38bdf8", "Export to CSV", "expenso-transactions.csv"]) {
check("no invented deviation " + bad, !html.includes(bad));
}
check("video palette", ["#0b1622", "#162636", "#2563eb", "#22c55e", "#ef4444", "#94a3b8"].every(function (c) { return html.includes(c); }));
console.log(checks + " checks, " + failures + " failures");
process.exit(failures ? 1 : 0);
