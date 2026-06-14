(function (root, factory) {
  const api = factory();

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }

  if (root) {
    root.BlogCore = api;
  }
})(typeof window !== "undefined" ? window : globalThis, function () {
  function filterPosts(posts, category) {
    if (category === "all") {
      return [...posts];
    }

    return posts.filter((post) => post.category === category);
  }

  function normalizeTheme(value, fallback = "light") {
    return value === "light" || value === "dark" ? value : fallback;
  }

  function validateComment(input) {
    const data = {
      name: String(input.name || "").trim(),
      email: String(input.email || "").trim(),
      content: String(input.content || "").trim()
    };
    const errors = {};

    if (!data.name) {
      errors.name = "请输入姓名";
    }

    if (!data.email) {
      errors.email = "请输入邮箱";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      errors.email = "请输入有效的邮箱地址";
    }

    if (!data.content) {
      errors.content = "请输入评论内容";
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors,
      data
    };
  }

  return {
    filterPosts,
    normalizeTheme,
    validateComment
  };
});
