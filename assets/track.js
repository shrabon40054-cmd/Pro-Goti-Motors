document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link) return;
  const href = link.getAttribute("href");
  const action = link.dataset.track ||
    (href.startsWith("tel:") ? "call" :
      (href === "#booking" || href.includes("#booking")) ? "book" : "");
  if (action) {
    fetch("/api/track", {
      method: "POST",
      body: action,
      keepalive: true
    }).catch(() => {});
  }
});
