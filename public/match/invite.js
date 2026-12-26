// Fixed destinations: never redirect to a host or route supplied by an invitation sender.
(function () {
  "use strict";
  const modes = Object.freeze({
    guess: "Guess What I Drew",
    guesslive: "Live Guess What I Drew",
    copycat: "Copycat Challenge",
    copycatlive: "Live Copycat Challenge",
    speeddraw: "Speed Draw",
    speeddrawlive: "Live Speed Draw",
    blindrelay: "Blind Relay",
    collab: "Draw Together",
  });
  const params = new URLSearchParams(window.location.search);
  // The iPhone app shares Blind Relay as "blindRelay", so any case counts.
  const mode = (params.get("mode") || "").toLowerCase();
  const code = (params.get("code") || "").toUpperCase();
  const title = document.getElementById("title");
  const message = document.getElementById("message");
  if (!Object.prototype.hasOwnProperty.call(modes, mode) || !/^[2-9A-HJKMNP-Z]{6}$/.test(code)) {
    title.textContent = "Invalid invitation";
    message.textContent = "This invitation is incomplete or invalid. Ask your friend to send a new one.";
    return;
  }
  title.textContent = "You were invited to " + modes[mode];
  message.textContent = "Open the app or join the game in your browser.";
  document.getElementById("code").textContent = code;
  const matchPath = "match/" + mode + "?code=" + code;
  // The iPhone, iPad and Android apps all join these codes. An iPad asks for desktop pages, so it says it is a Mac.
  const agent = navigator.userAgent;
  const android = /Android/i.test(agent);
  const apple = !android && (/iPhone|iPad|iPod/i.test(agent) || (/Macintosh/i.test(agent) && navigator.maxTouchPoints > 1));
  const actions = document.getElementById("actions");
  const app = document.getElementById("app");
  const browser = document.getElementById("browser");
  if (android || apple) app.href = "invisibleink://" + matchPath;
  else app.hidden = true;
  browser.href = "https://play.blinddraw.ink/" + matchPath;
  actions.hidden = false;
  document.getElementById("play-store").hidden = apple;
  document.getElementById("app-store").hidden = android;
  if (apple) {
    // An invite sent in a chat app can land here with the app installed: the app comes first.
    actions.prepend(app);
    app.className = "primary";
    browser.className = "";
  }
})();
