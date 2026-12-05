(() => {
  const history = document.getElementById("version-dialog");
  const latest = history.querySelector(".version-history-meta");
  for (const trigger of document.querySelectorAll("[data-version-history]")) {
    const number = document.createElement("strong");
    number.textContent = latest.querySelector("h3").textContent;
    trigger.append(number,latest.querySelector("time").cloneNode(true));
    trigger.addEventListener("click", () => history.showModal());
  }
})();
