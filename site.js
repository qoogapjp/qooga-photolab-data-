const byId = (id) => document.getElementById(id);
const formatter = new Intl.NumberFormat("ja-JP");
const yen = (value) => value === null ? "要相談" : `${formatter.format(value)}円`;

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(title, url) {
  const node = element("a", title);
  node.href = url;
  return node;
}

function definitionList(id, entries) {
  const list = byId(id);
  for (const [title, text, sourceUrl, mapQuery] of entries) {
    const group = element("div");
    const description = element("dd", text);
    if (sourceUrl) {
      description.append(element("br"), link(`${title}の公式案内`, sourceUrl));
    }
    if (mapQuery) {
      const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
      description.append(element("br"), link(`${title}の地図（Googleマップ）`, mapUrl));
    }
    group.append(element("dt", title), description);
    list.append(group);
  }
}

function render(data) {
  for (const plan of data.plans) {
    const row = element("tr");
    const title = element("th");
    title.scope = "row";
    title.append(link(plan.name, plan.detail_url ?? plan.url));
    const delivery = [
      plan.photos,
      plan.special_edits && `特別編集 ${plan.special_edits}カット`,
      plan.usb && "USBメモリ付き",
    ].filter(Boolean).join(" ／ ");
    row.append(title, element("td", yen(plan.price)), element("td", plan.duration ?? "要相談"), element("td", delivery || "要相談"));
    byId("plan-list").append(row);
  }

  const charges = data.surcharges;
  const season = charges.high_season;
  const date = (value) => {
    const [, month, day] = value.split("-").map(Number);
    return `${month}月${day}日`;
  };
  const periods = season.periods.map(({ from, through }) => `${date(from)}〜${date(through)}`).join("、");
  const items = [
    `通常の土日祝は基本料金に＋${yen(charges.weekend_holiday)}。`,
    `${season.year}年の繁忙期は${periods}。`,
    `繁忙期の平日は＋${yen(season.weekday_addition)}、土日祝は通常の休日料金を含めて＋${yen(season.weekend_holiday_total)}。`,
  ];
  byId("surcharges").append(...items.map((item) => element("li", item)));
  definitionList("options", data.options.map(({ name, price, unit, notes }) => [
    name, [`＋${yen(price)}${unit ? `／${unit}` : ""}`, notes].filter(Boolean).join("。"),
  ]));
  definitionList("travel-list", data.travel.map(({ minimum_fee, variable, areas }) => [
    `出張費 ${yen(minimum_fee)}${variable ? "〜" : ""}`, areas,
  ]));
  byId("location-costs").textContent = charges.location_costs;
  byId("location-guidance").textContent = data.location_guidance;
  definitionList("location-list", data.locations.map(({ name, notes, source_url, map_query }) => [name, notes, source_url, map_query ?? name]));

  const newborn = data.newborn_session;
  const extraPattern = data.options.find(({ id }) => id === newborn.extra_pattern_option_id);
  byId("newborn-pattern-fees").textContent = `基本料金には${newborn.included_patterns}パターンが含まれます。追加は${extraPattern.unit}につき＋${yen(extraPattern.price)}です。`;
  definitionList("newborn-preparation", newborn.preparation.map(({ title, notes }) => [title, notes]));
  definitionList("newborn-patterns", newborn.patterns.map(({ title, notes }) => [title, notes]));
  definitionList("coordination", data.coordination.map(({ title, notes }) => [title, notes]));

  const permission = data.shooting_permission;
  byId("permission-introduction").textContent = permission.introduction;
  byId("permission-phone-example").textContent = permission.phone_example;
  byId("permission-checklist").append(...permission.checklist.map((item) => element("li", item)));
  definitionList("permission-locations", permission.locations.map(({ name, notes, source_url }) => [name, notes, source_url]));

  byId("delivery").textContent = `${data.delivery.timing}で、${data.delivery.channels.join("と")}の両方にてお渡しします。`;
  byId("booking-text").textContent = `${data.booking.channels.join("または")}でお申し込みいただけます。${data.booking.confirmation}`;
  byId("booking-link").href = data.booking.url;
  for (const source of data.sources) {
    const item = element("li");
    item.append(link(source.title, source.url));
    byId("sources").append(item);
  }
  byId("content").hidden = false;
  byId("status").hidden = true;
}

async function load() {
  try {
    const response = await fetch("./data.json?v=4");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    render(await response.json());
  } catch {
    byId("status").textContent = "撮影情報を表示できませんでした。ページ上部のJSONリンクからご確認ください。";
  }
}

load();
