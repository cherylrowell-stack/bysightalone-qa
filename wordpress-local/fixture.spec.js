const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const rest = '/?rest_route=';
const get = (request, route) => request.get(rest + encodeURIComponent(route), { maxRedirects: 0 });
test.beforeEach(async ({ request }) => {
  const response = await get(request, '/lightning-qa/v1/fixture');
  expect(response.status(), 'Must be the isolated WordPress fixture, not a different website').toBe(200);
  expect(await response.json()).toEqual({
    fixture: 'lightning-local-wp-v1', environment: 'local', mail_suppressed: true, external_http_blocked: true,
  });
});
test('WP-LOCAL-01 published articles and Unicode fixture are exposed', async ({ request }) => {
  const res = await get(request, '/wp/v2/posts');
  expect(res.status()).toBe(200);
  const posts = await res.json();
  expect(posts.map(p => p.slug)).toEqual(expect.arrayContaining(['qa-published', 'qa-unicode']));
  expect(posts.find(p => p.slug === 'qa-unicode').title.rendered).toContain('café 日本語');
});
test('WP-LOCAL-02 draft and private content are not exposed anonymously', async ({ request }) => {
  for (const slug of ['qa-draft','qa-private']) {
    const response = await request.get(rest + encodeURIComponent('/wp/v2/posts') + '&slug=' + slug, { maxRedirects: 0 });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  }
});
test('WP-LOCAL-03 public page exists and unknown REST route returns 404', async ({ request }) => {
  const res = await get(request, '/wp/v2/pages');
  expect(res.status()).toBe(200);
  expect((await res.json()).map(p => p.slug)).toContain('qa-page');
  expect((await get(request, '/lightning-qa/v1/nonexistent')).status()).toBe(404);
});
for (const [id, role, allowed, denied] of [
  ['04', 'editor', '/wp-admin/edit.php', '/wp-admin/users.php'],
  ['05', 'subscriber', '/wp-admin/profile.php', '/wp-admin/post-new.php'],
  ['06', 'admin', '/wp-admin/users.php', null],
]) {
  test('WP-LOCAL-' + id + ' ' + role + ' login and role permissions', async ({ playwright }) => {
    const authPath = path.resolve('playwright/.auth/wordpress-local-session/accounts.json');
    const account = JSON.parse(fs.readFileSync(authPath, 'utf8'))[role];
    const ctx = await playwright.request.newContext({ baseURL: 'http://127.0.0.1:8080', maxRedirects: 0 });
    try {
      const login = await ctx.get('/wp-login.php');
      expect(login.status()).toBe(200);
      const result = await ctx.post('/wp-login.php', {
        form: { log: account.username, pwd: account.password, 'wp-submit': 'Log In', testcookie: '1', redirect_to: 'http://127.0.0.1:8080/wp-admin/' },
      });
      // Verify auth via status and session cookie, without printing the cookie or password.
      expect([302, 303]).toContain(result.status());
      const loggedIn = (await ctx.storageState()).cookies.some(c => c.name.startsWith('wordpress_logged_in_'));
      expect(loggedIn).toBe(true);
      expect((await ctx.get(allowed)).status()).toBe(200);
      if (denied) expect((await ctx.get(denied)).status()).toBe(403);
    } finally { await ctx.dispose(); }
  });
}
