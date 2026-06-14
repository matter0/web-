const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  filterPosts,
  normalizeTheme,
  validateComment
} = require("../js/blog-core.js");

const posts = [
  { id: "p1", category: "tech" },
  { id: "p2", category: "campus" },
  { id: "p3", category: "life" }
];

test("all category returns every post", () => {
  assert.deepEqual(filterPosts(posts, "all"), posts);
});

test("specific category returns matching posts only", () => {
  assert.deepEqual(filterPosts(posts, "campus"), [posts[1]]);
});

test("unknown category returns an empty list", () => {
  assert.deepEqual(filterPosts(posts, "unknown"), []);
});

test("theme accepts light and dark values only", () => {
  assert.equal(normalizeTheme("dark", "light"), "dark");
  assert.equal(normalizeTheme("light", "dark"), "light");
  assert.equal(normalizeTheme("blue", "dark"), "dark");
});

test("comment validation rejects blank fields", () => {
  const result = validateComment({ name: " ", email: "", content: " " });

  assert.equal(result.valid, false);
  assert.deepEqual(Object.keys(result.errors).sort(), [
    "content",
    "email",
    "name"
  ]);
});

test("comment validation rejects malformed email", () => {
  const result = validateComment({
    name: "林同学",
    email: "invalid",
    content: "写得很好"
  });

  assert.equal(result.valid, false);
  assert.equal(result.errors.email, "请输入有效的邮箱地址");
});

test("valid comment data is trimmed", () => {
  const result = validateComment({
    name: " 林同学 ",
    email: " student@example.com ",
    content: " 很有帮助！ "
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.data, {
    name: "林同学",
    email: "student@example.com",
    content: "很有帮助！"
  });
});

test("page uses required semantic HTML5 elements", () => {
  const html = fs.readFileSync(
    path.join(__dirname, "..", "index.html"),
    "utf8"
  );

  for (const tag of [
    "header",
    "nav",
    "main",
    "section",
    "article",
    "aside",
    "footer"
  ]) {
    assert.match(html, new RegExp(`<${tag}\\b`, "i"));
  }
});

test("page exposes stable interaction hooks", () => {
  const html = fs.readFileSync(
    path.join(__dirname, "..", "index.html"),
    "utf8"
  );

  for (const token of [
    'id="theme-toggle"',
    'id="menu-toggle"',
    'id="comment-form"',
    'id="comment-list"',
    'data-filter="all"'
  ]) {
    assert.ok(html.includes(token), `missing ${token}`);
  }
});
