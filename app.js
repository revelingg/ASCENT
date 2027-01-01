const i = (n) => icons[n] || "",
  $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
const areas = [
  ["Health", "Dumbbell", "#bd3863", "#ffe1ec"],
  ["Learning", "CodeXml", "#5369bd", "#e8edfe"],
  ["Finance", "TrendingUp", "#99701b", "#fff1cf"],
  ["Creative", "Camera", "#885ab4", "#f2e9fc"],
  ["Business", "ShoppingBag", "#be5b34", "#ffebe1"],
  ["Life & relationships", "Heart", "#bc5072", "#fce5ee"],
];
const year = new Date().getFullYear(),
  last = new Date(year, 1, 29).getMonth() === 1 ? 365 : 364;
const key = "ascent.template.v1." + year,
  iso = (d) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-"),
  date = (d) => new Date(year, 0, d + 1, 12),
  idx = (d) => Math.round((d - date(0)) / 86400000),
  currentDay = () =>
    Math.max(
      0,
      Math.min(last, idx(new Date(new Date().setHours(12, 0, 0, 0)))),
    ),
  fmt = (d) =>
    date(d).toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }),
  quarter = (d) => (d < 0 ? 0 : Math.floor(date(d).getMonth() / 3));
let today = currentDay(),
  state = { year, stock: [], goals: [], custom: [], done: {}, logs: [] },
  day = today,
  q = quarter(day),
  page = 0,
  filter = -1,
  failed = false;
try {
  state = JSON.parse(localStorage.getItem(key)) || state;
} catch {
  failed = true;
}
const cents = (v) => Math.round(Number(v) * 100),
  money = (v) =>
    (v / 100).toLocaleString("en-US", { style: "currency", currency: "USD" }),
  statusOf = (r) => (r.loan ? "Other" : r.sale !== "" ? "Sold" : "In stock");
state.trades ??= [];
let tradePeriod = 0;
const trades = () => state.trades ?? [],
  net = (t) => t.gross - t.fees,
  hasTrade = (d) => trades().some((t) => t.d === d);
function tradeRevenue(d) {
  return trades().reduce(
    (sum, t) => sum + (t.d <= d && t.include ? net(t) : 0),
    0,
  );
}
function sources(d) {
  const sales = cents(businessTotal(5, d)),
    pnl = tradeRevenue(d),
    all = cents(revenue(d));
  return (
    "<div class=sources>" +
    [
      ["Business sales", sales],
      ["Trading P&L", pnl],
      ["Other income / adjustments", all - sales - pnl],
    ]
      .map(
        ([n, v]) =>
          "<div class=row><span class=fill>" +
          n +
          "</span><b>" +
          money(v) +
          "</b></div>",
      )
      .join("") +
    "</div>"
  );
}
function trading() {
  const periods = [
    "Full year",
    "This week",
    "This month",
    "Q1",
    "Q2",
    "Q3",
    "Q4",
  ];
  const rows = trades()
    .map((t, j) => ({ ...t, j }))
    .filter(
      (t) =>
        !tradePeriod ||
        (tradePeriod === 1
          ? sunday(t.d) === sunday(today)
          : tradePeriod === 2
            ? iso(date(t.d)).slice(0, 7) === iso(date(today)).slice(0, 7)
            : quarter(t.d) === tradePeriod - 3),
    )
    .sort((a, b) => b.d - a.d || b.j - a.j);
  const sum = rows.reduce((s, t) => s + net(t), 0),
    fees = rows.reduce((s, t) => s + t.fees, 0),
    wins = rows.filter((t) => net(t) > 0).length,
    loss = rows.filter((t) => net(t) < 0).length;
  const stats = [
    ["Net P&L", money(sum), "After " + money(fees) + " fees"],
    [
      "Win rate",
      rows.length ? ((100 * wins) / rows.length).toFixed(1) + "%" : "—",
      wins + " wins · " + loss + " losses",
    ],
    [
      "Trades",
      rows.length,
      new Set(rows.map((t) => t.d)).size + " trading days",
    ],
    [
      "Avg. per trade",
      rows.length ? money(Math.round(sum / rows.length)) : "—",
      "Net of fees",
    ],
  ];
  return (
    "<div class=tabs>" +
    periods
      .map((n, j) =>
        btn(
          n,
          "tradePeriod=" + j + ";render()",
          tradePeriod === j ? "selected" : "",
        ),
      )
      .join("") +
    "</div><div class=bizstats>" +
    stats
      .map(
        ([n, v, h]) =>
          "<section><span class=muted>" +
          n +
          "</span><h2>" +
          v +
          "</h2><small>" +
          h +
          "</small></section>",
      )
      .join("") +
    "</div><section class=ledger><div class=row><h2 class=fill>Trade journal</h2>" +
    btn("Weekly goals " + i("ArrowUpRight"), "go(5)", "link") +
    "</div><small>Net results include fees.</small>" +
    (rows.length
      ? "<div class=scroll><table><thead><tr>" +
        [
          "Symbol / account",
          "Date",
          "Side",
          "Gross P&L",
          "Fees",
          "Net P&L",
          "Revenue",
          "",
        ]
          .map((n) => "<th>" + n + "</th>")
          .join("") +
        "</tr></thead><tbody>" +
        rows
          .map(
            (t) =>
              "<tr><td><b>" +
              esc(t.symbol) +
              "</b><small>" +
              esc(t.account) +
              "</small><small>" +
              esc(t.note) +
              "</small></td><td>" +
              shortDate(t.d) +
              "</td><td>" +
              esc(t.side) +
              "</td><td>" +
              money(t.gross) +
              "</td><td>" +
              money(t.fees) +
              '</td><td style="font-weight:700;color:' +
              (net(t) < 0 ? "#bd3863" : "#6032ce") +
              '">' +
              money(net(t)) +
              "</td><td>" +
              (t.include ? "Included" : "Excluded") +
              "</td><td>" +
              btn("Edit", "tradeForm(" + t.j + ")", "link") +
              "</td></tr>",
          )
          .join("") +
        "</tbody></table></div>"
      : '<div style="padding:28px 0;text-align:center"><h3>No trades in this period</h3><small>Record a closed trade to see your results here.</small><br>' +
        btn("Log trade", "tradeForm()", "outline") +
        "</div>") +
    '</section><section style="margin-top:18px"><div class=row><h2 class=fill>' +
    year +
    " revenue</h2><h2>" +
    money(cents(revenue(last))) +
    "</h2></div>" +
    sources(last) +
    "<small>Full year · Included losses reduce revenue. Leave payouts out of other income if you already counted the P&L.</small></section>"
  );
}
function tradeForm(j = -1, d = today) {
  const t = trades()[j] ?? {
    d,
    symbol: "",
    side: "Long",
    account: "",
    note: "",
    include: true,
  };
  const amount = "type=number step=0.01";
  form(
    j < 0 ? "Log trade" : "Edit trade",
    "<div class=pair>" +
      field(
        "Date",
        "date",
        iso(date(t.d)),
        "type=date min=" + iso(date(0)) + " max=" + year + "-12-31",
      ) +
      field("Symbol", "symbol", t.symbol, 'placeholder="e.g. MNQ"') +
      field("Account", "account", t.account) +
      "<label>Side<select name=side>" +
      ["Long", "Short"]
        .map(
          (x) =>
            "<option " +
            (t.side === x ? "selected" : "") +
            ">" +
            x +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      field(
        "Gross P&L ($)",
        "gross",
        j < 0 ? "" : t.gross / 100,
        amount + ' placeholder="+150 or -50"',
      ) +
      field("Fees ($)", "fees", (t.fees || 0) / 100, amount + " min=0") +
      '</div><p id=netPreview></p><label>Notes<input name=note value="' +
      esc(t.note) +
      '" placeholder="Setup, execution, lessons"></label><label><input type=checkbox name=include ' +
      (t.include ? "checked" : "") +
      "> Count net P&L toward revenue</label><small>Uncheck for simulated trades or amounts already logged. If your P&L already includes fees, enter $0 for fees.</small><br>" +
      (j < 0
        ? ""
        : '<button type=button style="float:right;color:#bd3863" onclick="deleteTrade(' +
          j +
          ')">Delete trade</button>'),
    (f) => {
      const row = {
        d: parse(f.date),
        symbol: f.symbol.trim().toUpperCase(),
        side: f.side,
        account: f.account.trim(),
        note: f.note,
        include: !!f.include,
        gross: cents(f.gross),
        fees: cents(f.fees),
      };
      if (!row.symbol || !row.account) {
        alert("Enter a symbol and account.");
        return false;
      }
      state.trades ??= [];
      if (j < 0) state.trades.push(row);
      else state.trades[j] = row;
      if (state.skips) delete state.skips["trade-" + row.d];
      tradePeriod = 0;
    },
  );
  const f = modal.querySelector("form");
  f.oninput = () => {
    $("#netPreview").textContent =
      "Net P&L · " +
      money(cents(f.elements.gross.value) - cents(f.elements.fees.value));
  };
  f.oninput();
}
function deleteTrade(j) {
  if (confirm("Delete this trade and remove its P&L?")) {
    state.trades.splice(j, 1);
    modal.close();
    save();
  }
}

function businessTotal(g, d) {
  if (g !== 4 && g !== 5) return 0;
  const cutoff = iso(date(d));
  return (
    state.stock.reduce(
      (sum, r) =>
        sum +
        (statusOf(r) === "Sold" && r.sold >= iso(date(0)) && r.sold <= cutoff
          ? g === 4
            ? 1
            : cents(r.sale)
          : 0),
      0,
    ) / (g === 4 ? 1 : 100)
  );
}
let query = "",
  scope = "All";
function business() {
  const rows = state.stock,
    sold = rows.filter((r) => statusOf(r) === "Sold"),
    stock = rows.filter((r) => statusOf(r) === "In stock"),
    sum = (rs, k) => rs.reduce((a, r) => a + cents(r[k]), 0),
    rev = sum(sold, "sale");
  const stats = [
    ["All sales", money(rev), sold.length + " items sold"],
    ["In stock", stock.length, money(sum(stock, "cost")) + " at cost"],
    [
      "Profit on sales",
      money(rev - sum(sold, "cost")),
      "Sales less sold item costs",
    ],
    [
      "Sheet balance",
      money(rev - sum(rows, "cost")),
      "Sales less all costs & other entries",
    ],
  ];
  return (
    '<div class="bizstats">' +
    stats
      .map(
        ([a, b, c]) =>
          "<section><span class=muted>" +
          a +
          "</span><h2>" +
          b +
          "</h2><small>" +
          c +
          "</small></section>",
      )
      .join("") +
    '</div><section class=ledger><div class="row bizline">' +
    icon(4) +
    "<div class=fill><b>" +
    year +
    " · " +
    money(cents(businessTotal(5, last))) +
    " in sales</b><small>" +
    businessTotal(4, last) +
    " items sold this year.</small></div>" +
    btn("Yearly goals " + i("ArrowUpRight"), "go(2)", "link") +
    '</div><div class="row tools"><input placeholder="Search items or SKU" aria-label="Search inventory" value="' +
    esc(query) +
    '" oninput="query=this.value;drawRows()"><select aria-label="Status" onchange="scope=this.value;drawRows()">' +
    ["All", "In stock", "Sold", "Undated sales", "Other"]
      .map(
        (x) =>
          "<option " + (scope === x ? "selected" : "") + ">" + x + "</option>",
      )
      .join("") +
    "</select>" +
    btn(i("Download") + " CSV", "csvStock()", "outline") +
    "</div><small id=matches></small><div class=scroll><table><thead><tr>" +
    [
      "Item / SKU",
      "Status",
      "Paid",
      "Min price",
      "Sold for",
      "Profit",
      "Sale date",
      "Actions",
    ]
      .map((x) => "<th>" + x + "</th>")
      .join("") +
    "</tr></thead><tbody id=items></tbody></table></div><small>Missing costs count as $0 in totals. Edit an item to add dates or missing costs.</small></section>"
  );
}
function drawRows() {
  const visible = state.stock
    .map((r, j) => ({ r, j }))
    .filter(
      ({ r }) =>
        (scope === "All" ||
          scope === statusOf(r) ||
          (scope === "Undated sales" && r.sale !== "" && !r.sold)) &&
        [r.n, r.sku]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );
  $("#matches").textContent = visible.length + " entries";
  $("#items").innerHTML =
    visible
      .map(({ r, j }) => {
        const s = statusOf(r),
          profit = cents(r.sale) - cents(r.cost);
        return (
          "<tr><td><b>" +
          esc(r.n) +
          "</b><small>" +
          esc([r.sku, r.bought].filter(Boolean).join(" · ")) +
          '</small></td><td><span class="badge ' +
          (s === "Sold" ? "sold" : "") +
          '">' +
          s +
          "</span></td><td>" +
          (r.cost === "" ? "Unknown" : money(cents(r.cost))) +
          "</td><td>" +
          esc(r.min || "—") +
          "</td><td>" +
          (s === "Sold" ? money(cents(r.sale)) : "—") +
          '</td><td style="color:' +
          (profit < 0 ? "#bd3863" : "#6032ce") +
          '">' +
          (s === "Sold" && r.cost !== "" ? money(profit) : "—") +
          "</td><td>" +
          esc(r.sold || (s === "Sold" ? "Undated" : "—")) +
          "</td><td>" +
          (s === "In stock"
            ? btn("Sell", "itemForm(" + j + ",true)", "link")
            : "") +
          btn("Edit", "itemForm(" + j + ")", "link") +
          "</td></tr>"
        );
      })
      .join("") || "<tr><td colspan=8>No matching items</td></tr>";
}
function itemForm(j = -1, selling = false) {
  const r = state.stock[j] || {
    n: "",
    cost: "",
    sale: "",
    min: "",
    sku: "",
    bought: iso(new Date()),
    sold: "",
  };
  const opt = (label, k, v, attrs = "") =>
      field(label, k, v, attrs).replace(" required", ""),
    amount = "type=number min=0 step=0.01";
  form(
    selling ? "Record sale" : j < 0 ? "Add inventory" : "Edit entry",
    field("Item name", "n", r.n) +
      "<div class=pair>" +
      opt("Paid ($)", "cost", r.cost, amount) +
      opt("Purchased", "bought", r.bought, "type=date") +
      opt("Min price / note", "min", r.min) +
      opt("SKU", "sku", r.sku) +
      "</div><div class=pair>" +
      opt(
        "Sold for ($)",
        "sale",
        r.sale,
        amount +
          (selling ? " required=true" : "") +
          ' oninput="if(this.value&&!this.form.sold.value)this.form.sold.value=iso(new Date());if(!this.value)this.form.sold.value=String()"',
      ) +
      opt(
        "Sale date",
        "sold",
        selling ? iso(new Date()) : r.sold,
        "type=date",
      ) +
      "</div><small>Leave the sale price blank for unsold stock. Clearing it removes the sale from your goals.</small><label><input name=loan type=checkbox " +
      (r.loan ? "checked" : "") +
      "> Other outflow (excluded from item counts)</label>" +
      (j >= 0
        ? '<button type=button style="color:#bd3863;float:right" onclick="deleteItem(' +
          j +
          ')">Delete entry</button>'
        : ""),
    (f) => {
      if (!f.n.trim() || (selling && f.sale === "")) {
        alert("Enter the item name and sale amount.");
        return false;
      }
      if (f.sale === "") f.sold = "";
      if (
        f.sale !== "" &&
        (f.loan ||
          (!f.sold && (r.sale === "" || r.sold)) ||
          (f.bought && f.sold && f.sold < f.bought))
      ) {
        alert(
          "Check the sale date and purchase date. Other outflows cannot be sold.",
        );
        return false;
      }
      f.loan = !!f.loan;
      if (j < 0) {
        state.stock.unshift(f);
        scope = "All";
        query = "";
      } else state.stock[j] = f;
    },
  );
  if (selling) modal.querySelector("[name=sale]").focus();
}
function deleteItem(j) {
  if (confirm("Delete this entry and remove its contribution to your goals?")) {
    state.stock.splice(j, 1);
    modal.close();
    save();
  }
}
function csvStock() {
  const data = [
    [
      "Item",
      "SKU",
      "Purchased",
      "Paid",
      "Minimum",
      "Status",
      "Sale date",
      "Sale amount",
      "Profit",
    ],
    ...state.stock.map((r) => [
      r.n,
      r.sku,
      r.bought,
      r.cost,
      r.min,
      statusOf(r),
      r.sold,
      r.sale,
      r.sale !== "" && r.cost !== ""
        ? (cents(r.sale) - cents(r.cost)) / 100
        : "",
    ]),
  ];
  const csv = data
    .map((row) =>
      row
        .map(
          (x) =>
            '"' +
            (typeof x === "string" && /^[=+@-]/.test(x) ? "'" : "") +
            String(x).replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(["\ufeff" + csv], { type: "text/csv" }),
  );
  a.download = "Ascent-inventory.csv";
  a.click();
}
const G = state.goals,
  style = (a) => "--fg:" + areas[a][2] + ";--bg:" + areas[a][3],
  icon = (a) =>
    '<span class=icon style="' + style(a) + '">' + i(areas[a][1]) + "</span>";
function tasks(d) {
  return state.custom.filter((t) => t.d === d);
}
const end = [2, 5, 8, 11].map((m) => idx(new Date(year, m + 1, 0, 12)));
const revenue = (d) => businessTotal(5, d) + tradeRevenue(d) / 100;
function linked(g, d) {
  switch (G[g]?.source) {
    case "sales":
      return businessTotal(4, d);
    case "revenue":
      return revenue(d);
    case "trades":
      return tradeRevenue(d) / 100;
    default:
      return 0;
  }
}

const total = (g, d = last) =>
    linked(g, d) +
    [...state.logs, ...Object.values(state.done)].reduce(
      (s, t) => s + (t.g === g && t.d <= d ? t.v : 0),
      0,
    ),
  pct = (g) => Math.min(100, Math.max(0, (100 * total(g)) / G[g].t[3])),
  avg = (a) =>
    !a.length ? 0 : Math.round(a.reduce((s, g) => s + pct(g), 0) / a.length),
  ids = () => G.map((_, g) => g),
  num = (g, v) =>
    (["revenue", "trades"].includes(G[g]?.source) ? "$" : "") +
    v.toLocaleString("en-US", { maximumFractionDigits: 2 }),
  bar = (p) =>
    '<div class=track><div style="width:' +
    Math.min(100, Math.max(0, p)) +
    '%"></div></div>',
  btn = (s, f, c = "") =>
    '<button class="' + c + '" onclick="' + f + '">' + s + "</button>";
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
    failed = false;
  } catch {
    failed = true;
  }
  render();
}
function go(p, a = -1) {
  if (p === 5) weekCursor = today;
  if (p === 0 || p === 3) q = quarter(day);
  page = p;
  filter = a;
  render();
  window.scrollTo(0, 0);
}
function choose(d) {
  day = d;
  q = quarter(d);
  render();
}
function toggle(j) {
  let t = tasks(day)[j];
  if (state.done[t.id]) delete state.done[t.id];
  else state.done[t.id] = t;
  save();
}
let weekCursor = today;
const sunday = (d) => d - date(d).getDay(),
  weekDates = (d) =>
    Array.from({ length: 7 }, (_, j) => sunday(d) + j).filter(
      (x) => x >= 0 && x <= last,
    );
const shortDate = (d) =>
  date(d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
const checked = (t) => !!state.done[t.id];
function showWeek(d) {
  weekCursor = Math.max(0, Math.min(last, d));
  render();
}
function openDay(d) {
  day = d;
  go(3);
}
function weekly() {
  const dates = weekDates(weekCursor),
    all = dates.flatMap(tasks),
    done = all.filter(checked).length;
  const missed = all.filter((t) => t.d < today && !checked(t));
  return (
    '<div class="row weeknav">' +
    btn("Previous", "showWeek(" + (sunday(weekCursor) - 1) + ")", "outline") +
    "<h2 class=fill>" +
    shortDate(dates[0]) +
    " – " +
    shortDate(dates.at(-1)) +
    "</h2>" +
    btn("Today", "showWeek(today)", "link") +
    btn("Next", "showWeek(" + (sunday(weekCursor) + 7) + ")", "outline") +
    "</div><section><h2>" +
    done +
    " of " +
    all.length +
    " tasks completed</h2>" +
    bar((done * 100) / (all.length || 1)) +
    dates
      .map((d) => {
        const list = tasks(d);
        return btn(
          "<span class=fill>" +
            fmt(d) +
            "</span>" +
            list.filter(checked).length +
            " / " +
            list.length,
          "openDay(" + d + ")",
          "area",
        );
      })
      .join("") +
    "<h3>Weekly review</h3><p>" +
    (missed.length
      ? "Revisit these unfinished tasks: " +
        esc([...new Set(missed.map((t) => t.n))].join(", "))
      : "No overdue tasks this week.") +
    "</p></section>"
  );
}
function daily() {
  let ts = tasks(day),
    count = ts.filter(checked).length,
    planned = ts.length,
    start = sunday(day);
  return (
    "<section><div class=row><h2 class=fill>Daily goals</h2>" +
    btn("Today", "choose(today)", "link") +
    btn(i("ChevronLeft"), "choose(Math.max(0,day-7))") +
    btn(i("ChevronRight"), "choose(Math.min(last,day+7))") +
    "</div><div class=week>" +
    Array.from({ length: 7 }, (_, j) => {
      let d = start + j;
      if (d < 0 || d > last) return '<span style="flex:1"></span>';
      return btn(
        "<small>" + fmt(d).slice(0, 3) + "</small>" + date(d).getDate(),
        "choose(" + d + ")",
        day === d ? "selected" : "",
      );
    }).join("") +
    "</div><div class=row><b class=fill>" +
    fmt(day) +
    ' <input aria-label="Jump to date" type=date min=' +
    iso(date(0)) +
    " max=" +
    year +
    '-12-31 style="display:inline-block;width:25px;padding:1px;margin:0;vertical-align:middle;border:0" value="' +
    iso(date(day)) +
    '" onchange="if(this.value&&this.validity.valid)choose(parse(this.value))"></b><span class=muted>' +
    count +
    " of " +
    planned +
    " done</span></div>" +
    bar((count / (planned || 1)) * 100) +
    "<br>" +
    ts
      .map((t, j) => {
        let done = checked(t),
          a = G[t.g]?.a;
        return (
          '<div class=task><button aria-label="Toggle task" class="check ' +
          (done ? "done" : "") +
          '" onclick="toggle(' +
          j +
          ')">' +
          (done ? i("Check") : "") +
          '</button><span class="fill ' +
          (done ? "strike" : "") +
          '">' +
          esc(t.n) +
          (t.v && a != null
            ? "<small>+" + num(t.g, t.v) + " · " + esc(G[t.g].n) + "</small>"
            : "") +
          "</span>" +
          (a != null
            ? btn(
                areas[a][0].split(" &")[0],
                "edit(" + t.g + ")",
                'tag" style="' + style(a),
              )
            : "") +
          (t.id.startsWith("c")
            ? btn(i("Trash2"), "removeTask(" + j + ")")
            : "") +
          "</div>"
        );
      })
      .join("") +
    btn(i("Plus") + " Add task", "taskForm()", "link") +
    "</section>"
  );
}
function summary() {
  return (
    '<section><div class=row style="margin-bottom:13px"><h2 class=fill>Yearly progress</h2>' +
    btn("View all " + i("ArrowUpRight"), "go(2)", "link") +
    "</div>" +
    areas
      .map(([n], a) => {
        let gs = ids().filter((g) => G[g].a === a),
          p = avg(gs);
        return (
          '<button class=area style="' +
          style(a) +
          '" onclick="go(2,' +
          a +
          ')">' +
          icon(a) +
          "<div class=fill><div class=row><span class=fill>" +
          n +
          "</span>" +
          p +
          "%</div>" +
          bar(p) +
          "<small>" +
          gs.filter((g) => pct(g) >= 100).length +
          " of " +
          gs.length +
          " goals reached</small></div></button>"
        );
      })
      .join("") +
    btn(i("Plus") + " Add goal", "edit(-1)", "link") +
    "</section>"
  );
}
function cards() {
  return (
    "<div class=tabs>" +
    (page === 1
      ? [0, 1, 2, 3]
          .map((j) =>
            btn(
              "Q" + (j + 1),
              "q=" + j + ";render()",
              q === j ? "selected" : "",
            ),
          )
          .join("")
      : "") +
    '<select style="width:auto;margin:0" onchange="filter=+this.value;render()"><option value="-1">All areas</option>' +
    areas
      .map(
        ([n], a) =>
          '<option value="' +
          a +
          '" ' +
          (filter === a ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    "</select></div><div class=cards>" +
    ids()
      .filter((g) => filter < 0 || G[g].a === filter)
      .map((g) => {
        let { a, n, t, p } = G[g],
          j = page === 1 ? q : 3,
          v = total(g, end[j]),
          target = t[j];
        return (
          '<section style="' +
          style(a) +
          '"><div class=row>' +
          icon(a) +
          "<h3 class=fill>" +
          esc(n) +
          "</h3>" +
          btn(i("Pencil"), "edit(" + g + ")") +
          "</div><p>" +
          (page === 1
            ? esc(
                p[q] ||
                  (t[q - 1] === t[3]
                    ? "Keep completed milestone on record."
                    : p[0] || "Review progress"),
              )
            : areas[a][0]) +
          "</p>" +
          (G[g].source === "revenue" ? sources(end[j]) : "") +
          "<b>" +
          num(g, v) +
          " / " +
          num(g, target) +
          "</b> <span class=muted>" +
          (page === 1 ? "by end of Q" + (j + 1) : "this year") +
          "</span>" +
          bar(target ? (v / target) * 100 : 0) +
          "<br>" +
          btn(i("Plus") + " Log progress", "logForm(" + g + ")", "outline") +
          "</section>"
        );
      })
      .join("") +
    "</div>"
  );
}
const sideKey = "ascent.public.sidebar.collapsed";
try {
  document.body.classList.toggle(
    "collapsed",
    localStorage.getItem(sideKey) === "1",
  );
} catch {}
function sideLabel() {
  return document.body.classList.contains("collapsed")
    ? "Show sidebar"
    : "Hide sidebar";
}
function sideButton() {
  return (
    '<button id="sideToggle" aria-controls="nav" aria-expanded="' +
    !document.body.classList.contains("collapsed") +
    '" title="' +
    sideLabel() +
    '" aria-label="' +
    sideLabel() +
    '" onclick="toggleSide()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="M9 4v16"/></svg></button>'
  );
}
function toggleSide() {
  const hidden = document.body.classList.toggle("collapsed");
  const b = $("#sideToggle");
  b.title = sideLabel();
  b.setAttribute("aria-label", b.title);
  b.setAttribute("aria-expanded", String(!hidden));
  try {
    localStorage.setItem(sideKey, hidden ? "1" : "0");
  } catch {}
}
function render() {
  let names = [
      "Dashboard",
      "Quarterly plan",
      "Yearly goals",
      "Daily tasks",
      "Business",
      "Weekly goals",
      "Trading",
    ],
    list = [
      "LayoutDashboard",
      "CalendarRange",
      "Target",
      "ListChecks",
      "ShoppingBag",
      "CalendarRange",
      "TrendingUp",
    ];
  nav.innerHTML =
    "<div class=brand>" +
    i("MountainSnow") +
    " Ascent</div><div class=label>Workspace</div>" +
    [0, 1, 2, 3, 6, 4, 5]
      .map((j) =>
        btn(i(list[j]) + names[j], "go(" + j + ")", page === j ? "active" : ""),
      )
      .join("") +
    "<div class=spacer></div>" +
    btn(i("Download") + "Backup", "backup()") +
    btn(i("Upload") + "Restore", "restore()");
  app.innerHTML =
    (failed
      ? "<p class=notice>Storage unavailable. Export a backup before leaving.</p>"
      : "") +
    "<header><div>" +
    sideButton() +
    "<h1>" +
    names[page] +
    "</h1><small>" +
    [
      fmt(day) + ", " + date(day).getFullYear() + " · Q" + (q + 1),
      "Cumulative targets through each quarter · " + year + "",
      "" + year + " · Each goal counts equally toward overall progress",
      fmt(day) + ", " + date(day).getFullYear() + "",
      "Inventory & sales · All dates",
      "Sunday to Saturday · " + year + "",
      "Closed trades · " + year + "",
    ][page] +
    "</small></div>" +
    btn(
      i("Plus") +
        (page === 6
          ? " Log trade"
          : page === 4
            ? " Add item"
            : page === 0 || page === 3 || page === 5
              ? " Add task"
              : " Add goal"),
      page === 6
        ? "tradeForm()"
        : page === 4
          ? "itemForm()"
          : page === 0 || page === 3 || page === 5
            ? "taskForm()"
            : "edit(-1)",
      "primary",
    ) +
    "</header>" +
    (page === 0
      ? "<div class=hero><div><span class=label>" +
        year +
        " &nbsp; / &nbsp; Year overview</span><h1>Your year in focus</h1><div class=stats><div><b>" +
        avg(ids()) +
        "%</b><small>Overall progress</small></div><div><b>" +
        ids().filter((g) => pct(g) >= 100).length +
        " / " +
        G.length +
        "</b><small>Goals reached</small></div><div><b>" +
        money(cents(revenue(last))) +
        "</b><small>Combined revenue</small></div></div></div></div><div class=grid>" +
        daily() +
        summary() +
        "</div>"
      : page === 3
        ? daily()
        : page === 4
          ? business()
          : page === 5
            ? weekly()
            : page === 6
              ? trading()
              : G.length
                ? cards()
                : "<section><h2>Start with a goal</h2><p>Set a yearly target, then link daily tasks to it.</p></section>");
  if (page === 4) drawRows();
}
function form(title, html, fn) {
  modal.innerHTML =
    "<form><div class=row><h2 class=fill>" +
    title +
    '</h2><button type=button onclick="modal.close()">×</button></div>' +
    html +
    "<button class=primary>Save</button></form>";
  modal.querySelector("form").onsubmit = (e) => {
    e.preventDefault();
    let f = Object.fromEntries(new FormData(e.target));
    if (fn(f) === false) return;
    modal.close();
    save();
  };
  modal.showModal();
}
const field = (title, name, value = "", attrs = "") =>
    "<label>" +
    title +
    '<input required name="' +
    name +
    '" value="' +
    esc(value) +
    '" ' +
    attrs +
    "></label>",
  when = () =>
    field(
      "Date",
      "date",
      iso(
        date(
          page === 5
            ? weekCursor
            : page === 1 && quarter(day) !== q
              ? end[q]
              : day,
        ),
      ),
      "type=date min=" + iso(date(0)) + " max=" + year + "-12-31",
    ),
  parse = (s) => idx(new Date(s + "T12:00:00")),
  options = (arr, a) =>
    arr
      .map(
        (n, j) =>
          '<option value="' +
          j +
          '" ' +
          (j === a ? "selected" : "") +
          ">" +
          esc(n) +
          "</option>",
      )
      .join("");
function taskForm() {
  form(
    "Add task",
    field("Task", "n") +
      when() +
      '<label>Link to goal<select name=g><option value="-1">Standalone task</option>' +
      options(G.map((g) => g.n)) +
      "</select></label>" +
      field(
        "Units to add when completed",
        "v",
        0,
        "type=number min=0 step=any",
      ) +
      "<label>Repeat<select name=repeat><option value=400>Once</option><option value=1>Daily through December</option><option value=7>Weekly through December</option></select></label>",
    (f) => {
      let d = parse(f.date);
      for (let r = d; r <= last; r += Number(f.repeat))
        state.custom.push({
          id: "c" + Date.now() + "-" + r,
          n: f.n,
          g: +f.g,
          v: +f.v,
          d: r,
        });
      day = d;
      q = quarter(day);
    },
  );
}
function removeTask(j) {
  let t = tasks(day)[j];
  if (confirm("Delete this occurrence and its progress?")) {
    delete state.done[t.id];
    state.custom = state.custom.filter((x) => x.id !== t.id);
    save();
  }
}
function edit(g) {
  let o = G[g] || { a: 0, n: "", p: [], t: [0, 0, 0, 1] };
  form(
    g < 0 ? "New yearly goal" : "Edit goal",
    field("Goal", "n", o.n) +
      "<label>Area<select name=a>" +
      options(
        areas.map((a) => a[0]),
        o.a,
      ) +
      "</select></label><small>Enter cumulative targets. Q4 is the yearly goal. </small><label>Automatic progress<select name=source>" +
      [
        ["manual", "Tasks and logs only"],
        ["sales", "Items sold"],
        ["trades", "Included net trading P&L"],
        ["revenue", "Sales + included net trading P&L"],
      ]
        .map(
          ([k, n]) =>
            '<option value="' +
            k +
            '" ' +
            (o.source === k ? "selected" : "") +
            ">" +
            n +
            "</option>",
        )
        .join("") +
      "</select></label>" +
      o.t
        .map(
          (v, j) =>
            '<div class=row><div style="width:30%">' +
            field(
              "Q" + (j + 1),
              "t" + j,
              v,
              "type=number min=" + (j === 3 ? 1 : 0) + " step=any",
            ) +
            "</div><div class=fill><label>Milestone<input name=p" +
            j +
            ' value="' +
            esc(o.p[j] || "") +
            '"></label></div></div>',
        )
        .join(""),
    (f) => {
      let t = o.t.map((_, j) => +f["t" + j]);
      if (t.some((v, j) => v < t[j - 1])) {
        alert("Cumulative targets must stay level or increase.");
        return false;
      }
      G[g < 0 ? G.length : g] = {
        source: f.source,
        a: +f.a,
        n: f.n,
        t,
        p: t.map((_, j) => f["p" + j]),
      };
      filter = -1;
    },
  );
}
function logForm(g) {
  form(
    "Log progress",
    "<p>" +
      esc(G[g].n) +
      " · " +
      num(g, total(g)) +
      " recorded</p>" +
      when() +
      "<label>Method<select name=method><option>Add amount</option><option>Set total through date</option></select></label>" +
      field("Amount", "v", "", "type=number step=any") +
      "<label>Note or income source<input name=note></label><small>Linked transactions and completed tasks already count. Use a negative amount to correct an entry.</small><br>" +
      state.logs
        .filter((t) => t.g === g)
        .slice(-5)
        .map(
          (t) =>
            "<small>" +
            iso(date(t.d)) +
            " · " +
            num(g, t.v) +
            " " +
            esc(t.note) +
            "</small>",
        )
        .join("") +
      "<br>",
    (f) => {
      let d = parse(f.date);
      state.logs.push({
        d,
        g,
        v: +f.v - (f.method.startsWith("Set") ? total(g, d) : 0),
        note: f.note,
      });
    },
  );
}
function backup() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.download = "Ascent-" + year + ".json";
  a.click();
}
function restore() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json";
  input.onchange = async () => {
    try {
      const data = JSON.parse(await input.files[0].text());
      if (
        data.year !== year ||
        ![data.goals, data.custom, data.logs, data.trades, data.stock].every(
          Array.isArray,
        ) ||
        !data.done ||
        !data.custom.every(
          (t) => Number.isInteger(t.g) && typeof t.id === "string",
        )
      )
        throw Error();
      if (confirm("Replace this year with the selected backup?")) {
        localStorage.setItem(key, JSON.stringify(data));
        location.reload();
      }
    } catch {
      alert("Choose an Ascent backup for the current year.");
    }
  };
  input.click();
}
function refreshDay() {
  if (new Date().getFullYear() !== year) return location.reload();
  let next = currentDay();
  if (next !== today && !modal.open) {
    let follow = day === today;
    if (sunday(weekCursor) === sunday(today)) weekCursor = next;
    today = next;
    if (follow) choose(next);
    else render();
  }
}
window.addEventListener("focus", refreshDay);
setInterval(refreshDay, 60000);
render();
