const root = document.documentElement;
const header = document.querySelector("[data-header]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const languageToggle = document.querySelector("[data-lang-toggle]");
const filterButtons = document.querySelectorAll("[data-filter]");
const notes = document.querySelectorAll("[data-kind]");
const filterGrid = document.querySelector(".blog-post-grid");
const copyEmail = document.querySelector("[data-copy-email]");
const scriptUrl = document.currentScript?.src || new URL("script.js", window.location.href).href;
const introBloomUrl = new URL("assets/ui/rose-bloom-sprite.png", scriptUrl).href;

function getRoute(url) {
  const path = new URL(url, window.location.href).pathname.replace(/\\/g, "/").toLowerCase();

  if (path.endsWith("/about.html")) return { kind: "about", article: "" };
  if (path.endsWith("/blog.html")) return { kind: "blog", article: "" };
  if (path.endsWith("/posts/codex-pet.html")) return { kind: "post", article: "codex-pet" };
  if (path.endsWith("/posts/daily-notes.html")) return { kind: "post", article: "daily-notes" };
  if (path.endsWith("/posts/project-retrospective.html")) return { kind: "post", article: "retrospective" };
  if (path.endsWith("/index.html") || path.endsWith("/")) return { kind: "home", article: "" };

  return { kind: "other", article: "" };
}

function getTransitionMode(fromUrl, toUrl) {
  const from = getRoute(fromUrl);
  const to = getRoute(toUrl);
  const routePair = new Set([from.kind, to.kind]);

  if (routePair.size === 2 && routePair.has("home") && routePair.has("about")) return "profile";
  if (routePair.size === 2 && routePair.has("home") && routePair.has("blog")) return "archive";

  const article = to.article || from.article;
  const listToPost = ["home", "blog"].includes(from.kind) && to.kind === "post";
  const postToList = from.kind === "post" && ["home", "blog"].includes(to.kind);
  if (article && (listToPost || postToList)) return `article-${article}`;

  return "page";
}

function preparePageTransition(toUrl) {
  const mode = getTransitionMode(window.location.href, toUrl);
  root.dataset.transition = mode;
  try {
    sessionStorage.setItem("eb-transition", mode);
  } catch {
    // The transition still works on the current page when storage is unavailable.
  }
}

document.addEventListener("click", (event) => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const link = event.target.closest("a[href]");
  if (!link || link.target === "_blank" || link.hasAttribute("download")) return;

  const destination = new URL(link.href, window.location.href);
  if (destination.origin !== window.location.origin) return;
  if (destination.pathname === window.location.pathname && destination.search === window.location.search) return;

  preparePageTransition(destination.href);
}, { capture: true });

const translations = {
  zh: {
    title: {
      home: "Emil1a | Home",
      blog: "Emil1a | Blog",
      about: "Emil1a | About",
    },
    nav: {
      home: "Home",
      blog: "Blog",
      about: "About",
      homeAria: "回到首页",
      mainAria: "主要导航",
      themeAria: "切换主题",
    },
    home: {
      eyebrow: "Developer · Writer · Daily Notes",
      title: "我的生活碎片",
      name: "Emil1a",
      heroCopy: "这里会放我的技术笔记、生活感悟、阅读思考，以及一些不需要太正式却值得留下的日常片段。",
      quickAria: "快捷入口",
      readBlog: "最近文章",
      aboutMe: "关于我",
      nowAria: "当前状态",
      nowLabel: "NOW · 正在学习，也在把想法做成小项目",
      introKicker: "Intro",
      introTitle: "简短介绍",
      introBody: "最近完成了一个可以自动化根据 codex 对话内容生成表情并播放的小桌宠。",
      blogKicker: "Blog",
      blogTitle: "最近文章",
      backTop: "返回顶部",
      allPosts: "查看全部文章 →",
    },
    blog: {
      kicker: "Archive · 03 Entries",
      title: "写下正在发生的事",
      lead: "技术实验、生活碎片和项目复盘。这里不追求完整答案，只记录每一次向前走的过程。",
      archiveKicker: "Inventory",
      archiveTitle: "全部文章",
      filterAria: "文章分类",
      filterAll: "全部",
      filterDev: "开发",
      filterNotes: "笔记",
      filterReview: "复盘",
    },
    posts: {
      devTag: "开发",
      noteTag: "笔记",
      reviewTag: "复盘",
      codexPetTitle: "我做了一个会跟着 Codex 状态变化表情的桌宠",
      codexPetExcerpt: "一个基于 ESP32-C3 和 1.54 寸 TFT 屏幕的实体桌宠，可以根据我和 Codex 对话、写代码、调试时的状态自动切换表情。",
      codexPetAria: "阅读 我做了一个会跟着 Codex 状态变化表情的桌宠",
      codexPetImageAlt: "codex桌宠文章配图",
      dailyNotesTitle: "把日常记录做轻一点",
      dailyNotesExcerpt: "日常分享不一定要像文章那样完整，短句、照片、一个链接，都可以成为之后回看的线索。",
      dailyNotesAria: "阅读 把日常记录做轻一点",
      dailyNotesImageAlt: "日常记录文章配图",
      retrospectiveTitle: "一个小项目结束后的整理清单",
      retrospectiveExcerpt: "记录做对的选择、卡住的问题、下次可以复用的代码和不值得重复踩的坑。",
      retrospectiveAria: "阅读 一个小项目结束后的整理清单",
      retrospectiveImageAlt: "项目复盘文章配图",
    },
    about: {
      kicker: "About",
      title: "关于 Emil1a",
      lead: "一个刚开始的初学者，希望通过一次次实践提升自己，也想把这个 Blog 慢慢变成记录生活和项目的地方。",
      tagsAria: "个人兴趣标签",
      role: "持续成长中的开发者",
      detailKicker: "Profile",
      detailTitle: "详细介绍",
      detailBody: "我正在学习如何把想法做成真实可用的项目，喜欢记录技术尝试、生活碎片和一些阶段性的复盘。这个页面之后可以继续补充更完整的经历、兴趣、作品链接和照片。",
      currentlyLabel: "Currently",
      currentlyValue: "学习 Web 与嵌入式开发",
      interestsLabel: "Interests",
      interestsValue: "动漫 · 像素艺术 · 独立项目",
      toolsLabel: "Tools",
      socialKicker: "Links",
      socialTitle: "社交媒体",
      socialGithub: "替换成你的 GitHub",
      socialMedia: "社交账号",
      socialPlaceholder: "替换成你的主页链接",
      expKicker: "Quest Log",
      expTitle: "成长记录",
      expOneTitle: "开始搭建个人 Blog",
      expOneBody: "整理个人主页、文章结构、项目页面和日常记录方式。",
      expTwoTitle: "制作 codex 桌宠",
      expTwoBody: "尝试把 ESP32-C3、TFT 屏幕和 AI 工作流连接起来。",
      photosKicker: "Photos",
      photosTitle: "生活照",
      photoOne: "生活片段 01",
      photoTwo: "生活片段 02",
      photoThree: "生活片段 03",
      photoAltOne: "生活照占位图 1",
      photoAltTwo: "生活照占位图 2",
      photoAltThree: "生活照占位图 3",
    },
  },
  en: {
    title: {
      home: "Emil1a | Home",
      blog: "Emil1a | Blog",
      about: "Emil1a | About",
    },
    nav: {
      home: "Home",
      blog: "Blog",
      about: "About",
      homeAria: "Back to home",
      mainAria: "Main navigation",
      themeAria: "Toggle theme",
    },
    home: {
      eyebrow: "Developer · Writer · Daily Notes",
      title: "Life Fragments",
      name: "Emil1a",
      heroCopy: "A place for technical notes, life reflections, reading thoughts, and small daily moments worth keeping.",
      quickAria: "Quick links",
      readBlog: "Recent Posts",
      aboutMe: "About Me",
      nowAria: "Current status",
      nowLabel: "NOW · Learning and turning ideas into small projects",
      introKicker: "Intro",
      introTitle: "Short Intro",
      introBody: "I recently built a small desktop pet that can generate and play expressions based on Codex conversations.",
      blogKicker: "Blog",
      blogTitle: "Recent Posts",
      backTop: "Back to Top",
      allPosts: "View all posts →",
    },
    blog: {
      kicker: "Archive · 03 Entries",
      title: "Notes from things in progress",
      lead: "Technical experiments, life fragments, and project retrospectives. Not final answers—just a record of moving forward.",
      archiveKicker: "Inventory",
      archiveTitle: "All Posts",
      filterAria: "Post categories",
      filterAll: "All",
      filterDev: "Dev",
      filterNotes: "Notes",
      filterReview: "Review",
    },
    posts: {
      devTag: "Dev",
      noteTag: "Notes",
      reviewTag: "Review",
      codexPetTitle: "A Desktop Pet That Reacts to Codex Status",
      codexPetExcerpt: "A physical desktop pet based on ESP32-C3 and a 1.54-inch TFT screen. It can switch expressions based on my Codex conversations, coding, and debugging states.",
      codexPetAria: "Read A Desktop Pet That Reacts to Codex Status",
      codexPetImageAlt: "Cover image for Codex Desktop Pet",
      dailyNotesTitle: "Make Daily Notes Lighter",
      dailyNotesExcerpt: "Daily sharing does not always need to become a complete article. A short sentence, a photo, or a link can become a useful clue when looking back.",
      dailyNotesAria: "Read Make Daily Notes Lighter",
      dailyNotesImageAlt: "Cover image for daily notes",
      retrospectiveTitle: "A Small Project Retrospective Checklist",
      retrospectiveExcerpt: "Keep track of good decisions, blockers, reusable code, and mistakes that are not worth repeating.",
      retrospectiveAria: "Read A Small Project Retrospective Checklist",
      retrospectiveImageAlt: "Cover image for project retrospective",
    },
    about: {
      kicker: "About",
      title: "About Emil1a",
      lead: "A beginner learning through practice, slowly turning this blog into a place for projects, notes, and life records.",
      tagsAria: "Personal interest tags",
      role: "Developer in progress",
      detailKicker: "Profile",
      detailTitle: "Detailed Intro",
      detailBody: "I am learning how to turn ideas into real, usable projects. I like recording technical experiments, life fragments, and periodic retrospectives. This page can later grow with fuller experience, interests, work links, and photos.",
      currentlyLabel: "Currently",
      currentlyValue: "Learning web and embedded development",
      interestsLabel: "Interests",
      interestsValue: "Anime · Pixel art · Indie projects",
      toolsLabel: "Tools",
      socialKicker: "Links",
      socialTitle: "Social Media",
      socialGithub: "Replace with your GitHub",
      socialMedia: "Social",
      socialPlaceholder: "Replace with your profile link",
      expKicker: "Quest Log",
      expTitle: "Progress Log",
      expOneTitle: "Started Building a Personal Blog",
      expOneBody: "Organized the homepage, article structure, project pages, and daily note flow.",
      expTwoTitle: "Built a Codex Desktop Pet",
      expTwoBody: "Connected ESP32-C3, a TFT screen, and an AI workflow into a small physical project.",
      photosKicker: "Photos",
      photosTitle: "Life Photos",
      photoOne: "Life Moment 01",
      photoTwo: "Life Moment 02",
      photoThree: "Life Moment 03",
      photoAltOne: "Life photo placeholder 1",
      photoAltTwo: "Life photo placeholder 2",
      photoAltThree: "Life photo placeholder 3",
    },
  },
};

const savedTheme = localStorage.getItem("eb-theme") || localStorage.getItem("theme");
if (savedTheme) {
  root.dataset.theme = savedTheme;
}

function translate(key, lang) {
  return key.split(".").reduce((value, part) => value?.[part], translations[lang]) ?? "";
}

function applyLanguage(lang) {
  root.lang = lang === "en" ? "en" : "zh-CN";
  localStorage.setItem("lang", lang);

  const page = root.dataset.page;
  if (translations[lang].title[page]) {
    document.title = translations[lang].title[page];
  }

  document.querySelectorAll("[data-i18n]").forEach((item) => {
    item.textContent = translate(item.dataset.i18n, lang);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((item) => {
    item.setAttribute("aria-label", translate(item.dataset.i18nAria, lang));
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((item) => {
    item.setAttribute("alt", translate(item.dataset.i18nAlt, lang));
  });

  if (languageToggle) {
    languageToggle.textContent = lang === "en" ? "中文" : "EN";
    languageToggle.setAttribute("aria-label", lang === "en" ? "切换到中文" : "Switch to English");
  }
}

function syncHeader() {
  if (!header) return;
  const shouldStaySolid = root.dataset.page !== "home";
  header.classList.toggle("is-scrolled", shouldStaySolid || window.scrollY > 20);
}

function initializeTiltCards() {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canHover || reducedMotion) return;

  document.querySelectorAll(".post-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const xPercent = x / rect.width;
      const yPercent = y / rect.height;
      const rotateY = (xPercent - 0.5) * 8;
      const rotateX = (0.5 - yPercent) * 8;

      card.style.transition = "transform 60ms ease, box-shadow 180ms ease, border-color 180ms ease";
      card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
      card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
      card.style.setProperty("--glow-x", `${(xPercent * 100).toFixed(1)}%`);
      card.style.setProperty("--glow-y", `${(yPercent * 100).toFixed(1)}%`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.transition = "transform 220ms ease, box-shadow 180ms ease, border-color 180ms ease";
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
      card.style.setProperty("--glow-x", "50%");
      card.style.setProperty("--glow-y", "50%");
    });
  });
}

function initializeIntroSplash() {
  if (root.dataset.page !== "home" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const profileAvatar = document.querySelector(".hero-profile-avatar");
  if (!profileAvatar) return;

  try {
    if (sessionStorage.getItem("blog-intro-played-v3")) return;
    sessionStorage.setItem("blog-intro-played-v3", "true");
  } catch {
    // The intro can still play when session storage is unavailable.
  }

  const avatarRect = profileAvatar.getBoundingClientRect();
  const avatarSize = avatarRect.width;
  const splash = document.createElement("div");
  const petals = Array.from({ length: 18 }, (_, index) => {
    const layer = index % 6 === 0 ? "front" : index % 2 === 0 ? "back" : "middle";
    return `<i class="falling-petal falling-petal--${layer}"></i>`;
  }).join("");
  const burstPetals = Array.from({ length: 10 }, (_, index) => {
    const angle = -96 + index * 36 + (index % 2 ? 8 : -5);
    const distance = avatarSize * (0.62 + (index % 3) * 0.16);
    const x = Math.cos(angle * Math.PI / 180) * distance;
    const y = Math.sin(angle * Math.PI / 180) * distance;
    const turn = index % 2 ? 220 + index * 17 : -210 - index * 19;
    return `<i class="bloom-burst-petal" style="--burst-x:${x.toFixed(1)}px;--burst-y:${y.toFixed(1)}px;--burst-turn:${turn}deg;--burst-delay:${index * 22}ms"></i>`;
  }).join("");
  const glints = [
    [-0.78, -0.48, 0],
    [0.72, -0.66, 80],
    [0.94, 0.12, 150],
    [-0.68, 0.58, 210],
    [0.22, -0.92, 270],
  ].map(([x, y, delay]) => `<i class="intro-pixel-glint" style="--glint-x:${(x * avatarSize).toFixed(1)}px;--glint-y:${(y * avatarSize).toFixed(1)}px;--glint-delay:${delay}ms"></i>`).join("");

  splash.className = "intro-splash";
  splash.innerHTML = `
    <div class="intro-curtain" aria-hidden="true"></div>
    <div class="intro-reveal-outline" aria-hidden="true">
      ${Array.from({ length: 8 }, (_, index) => `<i style="--petal-angle:${index * 45}deg"></i>`).join("")}
    </div>
    <div class="intro-aura" aria-hidden="true"></div>
    <div class="intro-ripple" aria-hidden="true"></div>
    <div class="falling-petals" aria-hidden="true">
      ${petals}
    </div>
    <div class="bloom-burst" aria-hidden="true">${burstPetals}</div>
    <div class="intro-glints" aria-hidden="true">${glints}</div>
    <div class="intro-avatar-halo" aria-hidden="true"></div>
    <div class="bloom-stage" aria-hidden="true">
      <div class="bloom-glow" style="--bloom-sprite: url('${introBloomUrl}')"></div>
      <div class="bloom-sprite" style="--bloom-sprite: url('${introBloomUrl}')"></div>
    </div>
    <button class="intro-skip" type="button" aria-label="跳过开屏动画">SKIP</button>
  `;

  splash.style.setProperty("--intro-x", `${avatarRect.left + avatarRect.width / 2}px`);
  splash.style.setProperty("--intro-y", `${avatarRect.top + avatarRect.height / 2}px`);
  splash.style.setProperty("--intro-size", `${avatarRect.width}px`);

  document.body.classList.add("intro-active");
  document.body.prepend(splash);
  window.requestAnimationFrame(() => splash.classList.add("is-playing"));

  let dismissed = false;
  const dismissIntro = () => {
    if (dismissed) return;
    dismissed = true;
    splash.classList.add("is-leaving");
    document.body.classList.remove("intro-active");
    window.removeEventListener("keydown", handleIntroKeydown);
    window.setTimeout(() => splash.remove(), 360);
  };
  const handleIntroKeydown = (event) => {
    if (["Escape", "Enter", " "].includes(event.key)) dismissIntro();
  };

  splash.querySelector(".intro-skip")?.addEventListener("click", dismissIntro);
  window.addEventListener("keydown", handleIntroKeydown);
  window.setTimeout(() => splash.classList.add("is-curtain-clear"), 720);
  window.setTimeout(dismissIntro, 1240);
}

applyLanguage(localStorage.getItem("lang") || "zh");
syncHeader();
initializeTiltCards();
initializeIntroSplash();
window.addEventListener("scroll", syncHeader, { passive: true });

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  localStorage.setItem("eb-theme", nextTheme);
  localStorage.setItem("theme", nextTheme);
});

languageToggle?.addEventListener("click", () => {
  const nextLang = localStorage.getItem("lang") === "en" ? "zh" : "en";
  applyLanguage(nextLang);
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    notes.forEach((note) => {
      note.classList.toggle("is-hidden", filter !== "all" && note.dataset.kind !== filter);
    });
    filterGrid?.classList.toggle("is-filtering", filter !== "all");
  });
});

copyEmail?.addEventListener("click", async () => {
  const email = copyEmail.textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    copyEmail.textContent = "已复制";
  } catch {
    copyEmail.textContent = email;
  }

  window.setTimeout(() => {
    copyEmail.textContent = "复制邮箱";
  }, 1400);
});
