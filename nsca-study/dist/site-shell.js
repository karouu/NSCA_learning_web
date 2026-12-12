(() => {
  const history = document.getElementById("version-dialog");
  if (!history) return;
  const list = history.querySelector(".version-history");
  const entries = window.NSCAChangelog;
  if (list && Array.isArray(entries) && entries.length) {
    list.replaceChildren(...entries.map(entry => {
      const item = document.createElement("li");
      const meta = document.createElement("div");
      meta.className = "version-history-meta";
      const heading = document.createElement("h3");
      heading.textContent = entry.version;
      if (entry.branch) {
        const badge = document.createElement("span");
        badge.className = "version-branch";
        badge.textContent = `by ${entry.branch}`;
        heading.append(" ", badge);
      }
      const time = document.createElement("time");
      time.dateTime = entry.date;
      time.textContent = entry.date;
      meta.append(heading, time);

      const bullets = document.createElement("ul");
      for (const line of entry.changes) {
        const li = document.createElement("li");
        li.textContent = line;
        bullets.append(li);
      }
      item.append(meta, bullets);
      return item;
    }));
  }

  const latest = history.querySelector(".version-history-meta");
  if (!latest) return;
  const latestVersion = Array.isArray(entries) && entries[0]?.version
    ? entries[0].version
    : latest.querySelector("h3").firstChild?.textContent?.trim();
  for (const trigger of document.querySelectorAll("[data-version-history]")) {
    const number = document.createElement("strong");
    number.textContent = latestVersion;
    trigger.append(number, latest.querySelector("time").cloneNode(true));
    trigger.addEventListener("click", () => history.showModal());
  }
})();
