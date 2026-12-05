const byId = (id) => document.getElementById(id);

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function addCard(list, title, text) {
  const group = element("div");
  const description = element("dd", text);
  group.append(element("dt", title), description);
  list.append(group);
  return description;
}

function render(data) {
  const plan = data.plans.find(({ name }) => name === "ウェディングフォト前撮り・後撮り");
  byId("wedding-price").textContent = `基本料金 ${plan.price.toLocaleString("ja-JP")}円（税込）／ 約${plan.duration} ／ ${plan.photos} ／ 特別編集 ${plan.special_edits}カット`;
  byId("wedding-delivery").textContent = `お写真は${data.delivery.timing}で、${data.delivery.channels.join("と")}の両方にてお渡しします。`;

  const preparation = byId("wedding-preparation-list");
  for (const { title, notes } of data.wedding_preparation) {
    addCard(preparation, title, notes);
  }
  const locations = byId("wedding-location-list");
  for (const { name, notes, map_query } of data.locations.filter(({ featured_for_wedding }) => featured_for_wedding)) {
    const description = addCard(locations, name, notes);
    const map = element("a", `${name}の地図（Googleマップ）`);
    map.href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map_query ?? name)}`;
    description.append(element("br"), map);
  }
}

async function load() {
  try {
    const response = await fetch("./data.json?v=4");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    render(await response.json());
  } catch {
    byId("wedding-price").textContent = "撮影情報を表示できませんでした。撮影データバンクからご確認ください。";
  }
}

load();
