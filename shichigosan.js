const byId = (id) => document.getElementById(id);
const yen = (amount) => `${amount.toLocaleString("ja-JP")}円`;

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function link(label, url) {
  const node = element("a", label);
  node.href = url;
  return node;
}

function shrinePhoto(shrine) {
  const photo = shrine.photo;
  const figure = element("figure");
  const image = element("img");
  image.src = `./${photo.file}`;
  image.alt = `${shrine.name}の建物や境内`;
  image.loading = "lazy";
  image.decoding = "async";
  const caption = element("figcaption");
  const license = photo.license_url ? link(photo.license, photo.license_url) : element("span", photo.license);
  caption.append(link(`撮影：${photo.author}（Wikimedia Commons）`, photo.source_url),
    " ／ ", license, ` ／ ${photo.changes}`);
  figure.append(image, caption);
  return figure;
}

function shrineMap(shrine) {
  const query = encodeURIComponent(shrine.map_query);
  const map = element("details");
  map.className = "shrine-map";
  map.append(element("summary", "ページ内で地図を見る"));
  map.addEventListener("toggle", () => {
    if (!map.open || map.querySelector("iframe")) return;
    const frame = element("iframe");
    frame.src = `https://maps.google.com/maps?q=${query}&output=embed&hl=ja`;
    frame.title = `${shrine.name}の地図（Google マップ）`;
    frame.loading = "lazy";
    frame.allowFullscreen = true;
    map.append(frame);
  });
  return map;
}

function shrineCard(shrine) {
  const card = element("article");
  card.className = "shrine-card";
  card.append(element("h3", shrine.name), element("p", shrine.area), shrinePhoto(shrine), element("p", shrine.notes));
  if (shrine.shooting_fee_guidance) {
    const fee = shrine.shooting_fee_guidance;
    card.append(element("p", `撮影時の${fee.type}の目安は${yen(fee.amount)}です。ご予約前に最新の金額を確認します。`));
  }
  const links = element("p");
  links.className = "shrine-links";
  links.append(link("Googleマップで地図・写真を見る", `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shrine.map_query)}`),
    link("神社・自治体の案内", shrine.source_url));
  card.append(links, shrineMap(shrine));
  return card;
}

function render(data) {
  const plan = data.plans.find(({ name }) => name === "七五三");
  byId("shoot-price").textContent = `基本料金 ${yen(plan.price)}（税込）／ 約${plan.duration} ／ ${plan.photos}`;
  byId("shoot-delivery").textContent = `お写真は${data.delivery.timing}で、${data.delivery.channels.join("と")}の両方にてお渡しします。`;
  const preparation = byId("shichigosan-preparation");
  for (const { title, notes } of data.shichigosan_preparation) {
    const group = element("div");
    group.append(element("dt", title), element("dd", notes));
    preparation.append(group);
  }

  const guide = data.shrine_guide;
  byId("shrine-introduction").textContent = guide.introduction;
  byId("shrine-rules").textContent = guide.rules;
  byId("shrine-list").append(...guide.recommended.map(shrineCard));
  for (const shrine of guide.unavailable) {
    const item = element("li");
    item.append(link(`${shrine.name}（${shrine.area}）`, shrine.source_url), `。${shrine.notes}`);
    byId("unavailable-shrines").append(item);
  }
  const spots = byId("favorite-spots");
  spots.href = guide.favorite_spots_url;
  spots.hidden = false;
  const photographer = data.photographer;
  const profile = byId("photographer");
  const awards = element("ul");
  awards.append(...photographer.awards.map((award) => element("li", award)));
  profile.append(element("h3", `${photographer.name} ／ ${photographer.theme}`),
    ...photographer.introduction.map((text) => element("p", text)),
    element("h3", "Lovegraphでの受賞歴"), awards,
    link("Lovegraphのクウガのページ", photographer.lovegraph_url));
}

async function load() {
  try {
    const response = await fetch("./data.json?v=4");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    render(await response.json());
  } catch {
    byId("shoot-price").textContent = "撮影情報を表示できませんでした。撮影データバンクからご確認ください。";
  }
}

load();
