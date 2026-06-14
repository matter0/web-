(function () {
  "use strict";

  const THEME_KEY = "blog-theme";
  const COMMENTS_KEY = "blog-comments";
  const html = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const themeIcon = themeToggle.querySelector(".theme-icon");
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const postElements = Array.from(document.querySelectorAll(".post-card"));
  const filterStatus = document.getElementById("filter-status");
  const commentForm = document.getElementById("comment-form");
  const commentList = document.getElementById("comment-list");
  const formStatus = document.getElementById("form-status");

  function getSystemTheme() {
    return window.matchMedia &&
      window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme) {
    const normalized = BlogCore.normalizeTheme(theme, getSystemTheme());
    const isDark = normalized === "dark";

    html.dataset.theme = normalized;
    themeIcon.textContent = isDark ? "☀" : "☾";
    themeToggle.setAttribute(
      "aria-label",
      isDark ? "切换为浅色模式" : "切换为深色模式"
    );
  }

  function initializeTheme() {
    let savedTheme = null;

    try {
      savedTheme = localStorage.getItem(THEME_KEY);
    } catch (error) {
      savedTheme = null;
    }

    applyTheme(BlogCore.normalizeTheme(savedTheme, getSystemTheme()));
  }

  function toggleTheme() {
    const nextTheme = html.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);

    try {
      localStorage.setItem(THEME_KEY, nextTheme);
    } catch (error) {
      formStatus.textContent = "主题已切换，但当前浏览器无法保存偏好。";
    }
  }

  function handleFilter(event) {
    const selectedCategory = event.currentTarget.dataset.filter;
    const postData = postElements.map((element) => ({
      element,
      category: element.dataset.category
    }));
    const visiblePosts = BlogCore.filterPosts(postData, selectedCategory);
    const visibleElements = new Set(visiblePosts.map((post) => post.element));

    postElements.forEach((element) => {
      element.hidden = !visibleElements.has(element);
    });

    filterButtons.forEach((button) => {
      const active = button === event.currentTarget;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    filterStatus.textContent = `共 ${visiblePosts.length} 篇文章`;
  }

  function setMenuOpen(open) {
    siteNav.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "关闭导航菜单" : "打开导航菜单");
  }

  function readComments() {
    try {
      const saved = JSON.parse(localStorage.getItem(COMMENTS_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }

  function saveComments(comments) {
    try {
      localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
      return true;
    } catch (error) {
      return false;
    }
  }

  function formatDate(dateValue) {
    const date = dateValue ? new Date(dateValue) : new Date();
    const validDate = Number.isNaN(date.getTime()) ? new Date() : date;
    return new Intl.DateTimeFormat("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).format(validDate);
  }

  function createCommentElement(comment) {
    const article = document.createElement("article");
    const avatar = document.createElement("div");
    const body = document.createElement("div");
    const header = document.createElement("header");
    const author = document.createElement("strong");
    const time = document.createElement("time");
    const content = document.createElement("p");

    article.className = "comment-item";
    avatar.className = "comment-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = comment.name.slice(0, 1) || "访";

    author.textContent = comment.name;
    time.dateTime = comment.createdAt;
    time.textContent = formatDate(comment.createdAt);
    content.textContent = comment.content;

    header.append(author, time);
    body.append(header, content);
    article.append(avatar, body);

    return article;
  }

  function renderSavedComments() {
    readComments().forEach((comment) => {
      commentList.appendChild(createCommentElement(comment));
    });
  }

  function clearFieldErrors() {
    ["name", "email", "content"].forEach((fieldName) => {
      const field = commentForm.elements[fieldName];
      const error = document.getElementById(`${fieldName}-error`);

      field.classList.remove("is-invalid");
      field.removeAttribute("aria-invalid");
      error.textContent = "";
    });
  }

  function showFieldErrors(errors) {
    Object.entries(errors).forEach(([fieldName, message]) => {
      const field = commentForm.elements[fieldName];
      const error = document.getElementById(`${fieldName}-error`);

      field.classList.add("is-invalid");
      field.setAttribute("aria-invalid", "true");
      error.textContent = message;
    });
  }

  function handleCommentSubmit(event) {
    event.preventDefault();
    clearFieldErrors();
    formStatus.textContent = "";

    const result = BlogCore.validateComment({
      name: commentForm.elements.name.value,
      email: commentForm.elements.email.value,
      content: commentForm.elements.content.value
    });

    if (!result.valid) {
      showFieldErrors(result.errors);
      const firstInvalid = commentForm.querySelector(".is-invalid");
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    const comment = {
      id: `comment-${Date.now()}`,
      ...result.data,
      createdAt: new Date().toISOString()
    };
    const comments = readComments();
    comments.push(comment);
    const saved = saveComments(comments);

    commentList.appendChild(createCommentElement(comment));
    commentForm.reset();
    formStatus.textContent = saved
      ? "评论发布成功，已保存到当前浏览器。"
      : "评论已显示，但当前浏览器无法保存。";
  }

  initializeTheme();
  renderSavedComments();

  themeToggle.addEventListener("click", toggleTheme);
  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenuOpen(false));
  });

  filterButtons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", handleFilter);
  });

  commentForm.addEventListener("submit", handleCommentSubmit);
})();
