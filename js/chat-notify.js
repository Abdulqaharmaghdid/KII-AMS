/* Applicant chat alert for pages without a chat panel (the application view):
   shows the same toast as the dashboard; "Open chat" lands on the dashboard chat. */
(function () {
  "use strict";
  if (document.getElementById("chatToast") || typeof amsChatUnreadApplicant !== "function") return;
  const user = KII.currentUser();
  if (!user || !user.email) return;
  if (window.KIIServer) KIIServer.chatIdentity = "applicant:" + user.email;
  const esc = KII.escapeHtml;
  const toast = document.createElement("div");
  toast.id = "chatToast"; toast.className = "chat-toast hidden";
  document.body.appendChild(toast);
  function alertChat() {
    const ideas = KII.getApplications(user.email);
    const unread = amsChatUnreadApplicant(ideas.map(i => KII.portalId(user.email, i)), "applicant:" + user.email);
    const total = Object.values(unread).reduce((a, b) => a + b, 0);
    if (!total) { toast.classList.add("hidden"); return; }
    const firstId = Object.keys(unread)[0];
    const firstIdea = ideas.find(i => KII.portalId(user.email, i) === firstId);
    const title = firstIdea?.data?.innovation?.title || firstIdea?.data?.supporting?.title || "your application";
    toast.innerHTML = `<b>💬 ${total} new message${total > 1 ? "s" : ""} from the KII team</b>
      <span>on “${esc(title)}”</span><button type="button">Open chat</button>`;
    toast.classList.remove("hidden");
    toast.querySelector("button").onclick = () => {
      const id = firstIdea ? firstIdea.id || "legacy" : "";
      if (firstIdea) KII.selectApplication(user.email, id);
      location.href = "dashboard.html?chat=" + encodeURIComponent(id);
    };
  }
  window.addEventListener("kii:chat", alertChat);
  alertChat();
})();
