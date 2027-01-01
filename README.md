# ASCENT

A local-first annual planner built with HTML, CSS and vanilla JavaScript. Start with a blank workspace, turn goals into recurring tasks, and review your progress by week and quarter.

## Get started

Download and extract the repository or clone it. Open index.html in a modern browser. No installation, build, server or account is needed.

1. Select **Add goal** and enter cumulative quarterly targets. For example, to complete 20 practice sessions, enter 5, 10, 15 and 20.
2. Select **Add task**, choose the goal, set units to 1 and choose a repeat interval. Repeat schedules run through December.
3. Complete a task to add its units. Uncheck it to reverse the entry. Use **Log progress** for work outside the checklist.
4. Open **Weekly goals** to review Sunday through Saturday or revisit an earlier week.

## Optional financial tracking

Record purchases and sales in Business or closed trades in Trading. All amounts use USD. For automatic progress, choose items sold, included net trading P&L, or combined revenue in the goal editor. Combined revenue uses sale prices plus included trading results after fees. Avoid logging these amounts twice. This is a planning metric, not an accounting statement.

## Make it yours

- Edit the areas array in app.js to change category names, icons and colors. Keep the order stable once you have saved goals.
- Change style.css to customize the theme. The bundled Lucide icons in icons.js are covered by LUCIDE-LICENSE.txt.
- To share your own version, fork the repository. GitHub Pages can serve the root folder as a static site.

## Data and backups

The app makes no network requests. Records live in browser localStorage, scoped to this browser, location and calendar year. A new year starts blank. Export a backup before year-end, clearing site data, moving files or changing browsers. Restore replaces the current year from a matching backup. Only import trusted backups. Keep exported JSON and CSV files private.
