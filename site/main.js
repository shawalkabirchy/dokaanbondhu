// DokaanBondhu AI's landing page (spec D249): the language switch, the email, the iPhone note, the QR code and the film.
(function () {
  var root = document.documentElement;

  // The film: a still from it as the cover, and nothing downloads until play. The top's "Watch the film" scrolls down
  // to it and starts it. At the end the cover comes back with "Watch again" and the download. Without this script the
  // video's own controls show instead.
  var film = document.getElementById("film-video");
  var cover = document.querySelector(".film-cover");
  if (film && cover) {
    var filmScreen = film.parentElement;
    var filmSection = document.getElementById("film");
    var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    film.controls = false;
    cover.hidden = false;
    var playFilm = function (focusIt) {
      filmScreen.classList.remove("is-ended");
      film.controls = true;
      if (reduced) {
        cover.hidden = true;
      } else {
        cover.classList.add("is-leaving");
        setTimeout(function () {
          cover.hidden = true;
          cover.classList.remove("is-leaving");
        }, 300);
      }
      if (film.ended) film.currentTime = 0;
      var started = film.play();
      if (started && started.catch) {
        started.catch(function () {
          /* the browser held it back: its own play button is there now */
        });
      }
      if (focusIt) film.focus({ preventScroll: true });
    };
    cover.querySelectorAll(".film-play, .btn-replay").forEach(function (button) {
      button.addEventListener("click", function () {
        playFilm(true);
      });
    });
    // A link to the film lands with the whole picture on screen (its subtitles and controls are at the bottom): at the
    // section's top when it all fits, else just far enough down.
    var showFilm = function () {
      var bar = document.querySelector(".top");
      var barHeight = bar ? bar.offsetHeight : 0;
      var sectionTop = filmSection.getBoundingClientRect().top + window.scrollY - barHeight;
      var screenBottom = filmScreen.getBoundingClientRect().bottom + window.scrollY;
      var top = Math.max(sectionTop, screenBottom - window.innerHeight + 16);
      window.scrollTo({ top: top, behavior: reduced ? "auto" : "smooth" });
      if (window.history.replaceState) window.history.replaceState(null, "", "#film");
    };
    document.querySelectorAll('a[href="#film"]').forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        showFilm();
        if (link.hasAttribute("data-play-film")) {
          playFilm(true);
        } else {
          filmSection.focus({ preventScroll: true });
        }
      });
    });
    film.addEventListener("ended", function () {
      if (document.fullscreenElement && document.exitFullscreen)
        document.exitFullscreen().catch(function () {});
      if (film.webkitDisplayingFullscreen && film.webkitExitFullscreen) film.webkitExitFullscreen();
      film.controls = false;
      filmScreen.classList.add("is-ended");
      cover.hidden = false;
    });
  }

  // Language: Bangla or English, remembered on this browser.
  function setLang(lang) {
    root.setAttribute("data-lang", lang);
    root.lang = lang;
    try {
      localStorage.setItem("db-lang", lang);
    } catch {
      /* private window: the choice lasts until the page closes */
    }
    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-set-lang") === lang));
    });
  }
  document.querySelectorAll("[data-set-lang]").forEach(function (button) {
    button.addEventListener("click", function () {
      setLang(button.getAttribute("data-set-lang"));
    });
  });
  setLang(root.getAttribute("data-lang") === "bn" ? "bn" : "en");

  // The email is put together here, so the address is not sitting whole in the page for spam robots.
  var mail = document.getElementById("mail-link");
  var address = "";
  if (mail) {
    address = mail.getAttribute("data-u") + "@" + mail.getAttribute("data-d");
    mail.href = "mailto:" + address + "?subject=" + encodeURIComponent("DokaanBondhu AI demo login");
    mail.querySelector(".mail-text").textContent = address;
  }
  var copy = document.getElementById("mail-copy");
  var copied = document.getElementById("mail-copied");
  if (copy && address) {
    copy.addEventListener("click", function () {
      function done() {
        if (!copied) return;
        copied.hidden = false;
        setTimeout(function () {
          copied.hidden = true;
        }, 2500);
      }
      function selectIt() {
        var range = document.createRange();
        range.selectNodeContents(mail.querySelector(".mail-text"));
        var selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(done, selectIt);
      } else {
        selectIt();
      }
    });
  }

  // An iPhone or iPad gets a note: the app is for Android.
  var ua = navigator.userAgent || "";
  var apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  if (apple) {
    document.querySelectorAll(".ios-note").forEach(function (note) {
      note.hidden = false;
    });
  }

  // The QR code opens this page on a phone. Drawn by qrcode-generator (loaded from cdnjs); without it the address
  // below the box still shows.
  document.querySelectorAll("[data-qr]").forEach(function (box) {
    if (typeof window.qrcode !== "function") return;
    var code = window.qrcode(0, "M");
    code.addData(box.getAttribute("data-qr"));
    code.make();
    box.innerHTML = code.createSvgTag({ cellSize: 4, margin: 2, scalable: true });
    var svg = box.querySelector("svg");
    if (svg) {
      svg.setAttribute("aria-hidden", "true");
      svg.querySelectorAll("path, rect").forEach(function (shape) {
        if (shape.getAttribute("fill") === "black" || shape.getAttribute("fill") === "#000000") {
          shape.setAttribute("fill", "#13241c");
        }
      });
    }
  });
})();
