(() => {
  const find = id => document.getElementById(id);
  const dialog = find("video-dialog");
  const frame = find("video-frame");
  const playerStatus = find("video-player-status");
  const localStatus = find("video-local-status");
  const input = find("video-local-file");
  const choose = find("video-local-choose");
  const remove = find("video-local-remove");
  const tools = find("video-local-tools");
  const source = { youtube: find("video-source-youtube"), local: find("video-source-local") };
  const temporaryFiles = new Map();

  let database;
  let current;
  let objectURL;
  let player;

  function openDatabase() {
    if (database) return database;
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open("nsca-study-videos", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("local-files");
      request.onsuccess = () => {
        const connection = request.result;
        connection.onversionchange = () => {
          connection.close();
          database = undefined;
        };
        resolve(connection);
      };
      request.onerror = () => reject(request.error);
    }).catch(error => {
      database = undefined;
      throw error;
    });
    return database;
  }

  async function inStore(mode, operation) {
    const connection = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = connection.transaction("local-files", mode);
      const request = operation(transaction.objectStore("local-files"));
      transaction.oncomplete = () => resolve(request.result);
      transaction.onabort = () => reject(transaction.error || request.error);
    });
  }

  function showStatus(message) {
    playerStatus.textContent = message;
    playerStatus.hidden = !message;
  }

  function updateControls() {
    if (!current) return;
    const { mode, file, saving, storageMessage } = current;
    for (const [name, button] of Object.entries(source)) {
      button.setAttribute("aria-pressed", String(name === mode));
    }
    tools.hidden = mode !== "local";
    choose.textContent = file ? "更换本地视频" : "选择本地视频";
    choose.disabled = saving;
    remove.hidden = !file;
    remove.disabled = saving;
    localStatus.textContent = storageMessage;
  }

  function clearMedia() {
    if (player instanceof HTMLVideoElement) {
      player.pause();
      player.removeAttribute("src");
      player.load();
    }
    frame.replaceChildren();
    frame.hidden = true;
    player = undefined;
    if (objectURL) URL.revokeObjectURL(objectURL);
    objectURL = undefined;
  }

  function presentMedia() {
    clearMedia();
    updateControls();
    const { mode, v, file, loading } = current;

    if (mode === "local") {
      if (!file) {
        showStatus(loading ? "正在查找本地视频…" : "选择你已有的本地视频文件，即可在此播放。");
        return;
      }

      objectURL = URL.createObjectURL(file);
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.setAttribute("aria-label", v.title);
      video.addEventListener("error", () => {
        if (player === video && current) showStatus("浏览器无法播放此文件。可改选 MP4 或 WebM，或切换播放来源。");
      });
      player = video;
      frame.replaceChildren(video);
      frame.hidden = false;
      showStatus("");
      video.src = objectURL;
      return;
    }

    if (loading && !current.manual) {
      showStatus("正在查找本地视频…");
      return;
    }
    if (!navigator.onLine) {
      showStatus("当前离线。切换到本地视频，可播放此浏览器中已关联的副本。");
      return;
    }

    const iframe = document.createElement("iframe");
    iframe.src = `https://www.youtube.com/embed/${v.id}?playsinline=1`;
    iframe.title = v.original || v.title;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    iframe.allow = "fullscreen; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    player = iframe;
    frame.replaceChildren(iframe);
    frame.hidden = false;
    showStatus("遇到验证或嵌入限制时，可在 YouTube 打开，或播放你已有的本地文件。");
  }

  function setMode(mode) {
    if (!current) return;
    current.manual = true;
    if (current.mode !== mode || (current.loading && !player)) {
      current.mode = mode;
      presentMedia();
    }
  }

  async function open(v) {
    if (!v || !/^[A-Za-z0-9_-]{11}$/.test(v.id)) return;
    const state = {
      v,
      mode: navigator.onLine ? "youtube" : "local",
      loading: true,
      manual: false,
      saving: false,
      file: undefined,
      storageMessage: "",
    };
    current = state;
    find("video-dialog-title").textContent = v.title;
    find("video-dialog-note").textContent = [v.creator, v.original, v.note].filter(Boolean).join(" · ");
    find("video-external").href = `https://www.youtube.com/watch?v=${v.id}`;
    presentMedia();
    if (!dialog.open) dialog.showModal();

    let saved, loadFailed;
    const temporary = temporaryFiles.get(v.id);
    if (!temporary) {
      try {
        saved = await inStore("readonly", store => store.get(v.id));
      } catch {
        loadFailed = true;
      }
    }
    if (current !== state || !state.loading) return;

    const file = temporary || saved;
    state.loading = false;
    state.file = file;
    state.storageMessage = file
      ? `${file.name} · ${temporary ? "本页可播放" : "本地副本可离线播放"}`
      : loadFailed ? "无法读取浏览器内的副本。你仍可以选择文件，在当前页面播放。" : "选择后，浏览器会保存此视频的本地副本。";
    if (file && !state.manual) state.mode = "local";
    if (state.mode === "youtube" && player) updateControls();
    else presentMedia();
  }

  input.addEventListener("change", async () => {
    const state = current;
    const file = input.files[0];
    input.value = "";
    if (!file || !state) return;
    if (!file.size || !(file.type.startsWith("video/") || /\.(mp4|m4v|mov|webm|ogv|mkv)$/i.test(file.name))) {
      state.storageMessage = "请选择可播放的视频文件，例如 MP4 或 WebM。";
      updateControls();
      return;
    }

    const id = state.v.id;
    temporaryFiles.set(id, file);
    Object.assign(state, {
      mode: "local",
      manual: true,
      loading: false,
      saving: true,
      file,
      storageMessage: `${file.name} · 正在保存本地副本…`,
    });
    presentMedia();
    try {
      await inStore("readwrite", store => store.put(file, id));
      if (temporaryFiles.get(id) === file) temporaryFiles.delete(id);
      state.storageMessage = `${file.name} · 本地副本可离线播放`;
    } catch {
      state.storageMessage = `${file.name} · 浏览器未能保存副本，本页仍可播放。`;
    } finally {
      state.saving = false;
      if (current === state) updateControls();
    }
  });

  remove.addEventListener("click", async () => {
    const state = current;
    if (!state?.file || state.saving) return;
    const id = state.v.id;
    state.saving = true;
    updateControls();
    try {
      await inStore("readwrite", store => store.delete(id));
    } catch {
      if (!temporaryFiles.has(id)) {
        state.storageMessage = "无法移除浏览器内的副本，请重试。";
        state.saving = false;
        if (current === state) updateControls();
        return;
      }
    }
    temporaryFiles.delete(id);
    state.file = undefined;
    state.saving = false;
    state.storageMessage = "已移除本地副本。";
    if (current === state) presentMedia();
  });

  choose.addEventListener("click", () => input.click());
  source.youtube.addEventListener("click", () => setMode("youtube"));
  source.local.addEventListener("click", () => setMode("local"));
  window.addEventListener("online", () => {
    if (current?.mode === "youtube" && !player) presentMedia();
  });
  window.addEventListener("offline", () => {
    if (current?.mode === "youtube") presentMedia();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    current = undefined;
    clearMedia();
  });

  window.NSCAVideoPlayer = { open };
})();
