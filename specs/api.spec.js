const { test, expect } = require('@playwright/test');

test.describe('Public WordPress API @api', () => {
  // API contracts are independent of browser viewport.
  test.skip(({ isMobile }) => !!isMobile, 'API checks run once in the desktop project.');

  async function getJson(request, url, status = 200) {
    const response = await request.get(url);
    expect(response.status(), url).toBe(status);
    expect(response.headers()['content-type']).toContain('application/json');
    return { response, body: await response.json() };
  }

  test('API discovery exposes the expected public routes', async ({ request, baseURL }) => {
    const { body } = await getJson(request, '/wp-json/');
    expect(new URL(body.home).origin).toBe(new URL(baseURL).origin);
    expect(body.namespaces).toContain('wp/v2');
    expect(body.routes).toHaveProperty('/wp/v2/posts');
    expect(body.routes).toHaveProperty('/wp/v2/pages');
  });

  test('published posts have valid metadata and a working detail endpoint', async ({ request, baseURL }) => {
    const { body, response } = await getJson(request, '/wp-json/wp/v2/posts?per_page=3');
    expect(body.length).toBeGreaterThan(0);
    expect(body.length).toBeLessThanOrEqual(3);
    expect(Number(response.headers()['x-wp-total'])).toBeGreaterThanOrEqual(body.length);
    for (const post of body) {
      expect(post.id).toEqual(expect.any(Number));
      expect(post.status).toBe('publish');
      expect(post.title.rendered.trim()).not.toBe('');
      expect(new URL(post.link).origin).toBe(new URL(baseURL).origin);
    }
    const { body: detail } = await getJson(request, `/wp-json/wp/v2/posts/${body[0].id}`);
    expect(detail.id).toBe(body[0].id);
    expect(detail.slug).toBe(body[0].slug);
  });

  test('post pagination returns distinct records', async ({ request }) => {
    const first = await getJson(request, '/wp-json/wp/v2/posts?per_page=1&page=1&orderby=id&order=asc');
    const second = await getJson(request, '/wp-json/wp/v2/posts?per_page=1&page=2&orderby=id&order=asc');
    expect(first.body).toHaveLength(1);
    expect(second.body).toHaveLength(1);
    expect(second.body[0].id).toBeGreaterThan(first.body[0].id);
  });

  test('main page slugs resolve to published pages', async ({ request, baseURL }) => {
    for (const slug of ['writing', 'art', 'about']) {
      const { body } = await getJson(request, `/wp-json/wp/v2/pages?slug=${slug}`);
      expect(body).toHaveLength(1);
      expect(body[0].slug).toBe(slug);
      expect(body[0].status).toBe('publish');
      expect(new URL(body[0].link).pathname).toBe(`/${slug}/`);
      expect(new URL(body[0].link).origin).toBe(new URL(baseURL).origin);
    }
  });

  test('invalid pagination and unknown routes return structured errors', async ({ request }) => {
    const invalid = await getJson(request, '/wp-json/wp/v2/posts?per_page=101', 400);
    expect(invalid.body.code).toBe('rest_invalid_param');
    const missing = await getJson(request, '/wp-json/bysightalone-tests/nonexistent', 404);
    expect(missing.body.code).toBe('rest_no_route');
    expect(missing.body.data.status).toBe(404);
  });
});
