const { test, expect } = require('@playwright/test');
const endpoint = 'http://127.0.0.1:4173/network-fixture/api/items?query=';
test.beforeEach(async ({ page, baseURL }) => {
  expect(baseURL).toBe('http://127.0.0.1:4173');
  await page.context().route('**/*', route => new URL(route.request().url()).origin === baseURL ? route.continue() : route.abort());
  const response = await page.goto('/network-fixture/');
  expect(response.status()).toBe(200);
  await expect(page.getByRole('heading', {name:'Synthetic network fixture'})).toBeVisible();
});
const cases = [
  ['HTTP 500', route=>route.fulfill({status:500, contentType:'application/json', body:'{"error":"synthetic"}'})],
  ['HTTP 429', route=>route.fulfill({status:429, headers:{'Retry-After':'0'}, contentType:'application/json', body:'{"error":"synthetic"}'})],
  ['malformed JSON', route=>route.fulfill({status:200, contentType:'application/json', body:'{"items":'})],
  ['invalid response schema', route=>route.fulfill({status:200, json:{items:[{unexpected:true}]}})],
  ['aborted API request', route=>route.abort('failed')],
];
for (const [label, inject] of cases) {
  test(`synthetic ${label}: visible failure and explicit recovery`, async ({ page }, info) => {
    let attempts = 0;
    const errors = [];
    page.on('pageerror', error=>errors.push(error.message));
    await page.route(endpoint+'alpha', async route=>{
      attempts++;
      if (attempts === 1) await inject(route);
      else await route.continue();
    });
    await page.getByRole('button',{name:'Load alpha'}).click();
    await expect(page.getByRole('status')).toHaveText('Could not load alpha');
    await expect(page.getByRole('listitem')).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Retry'})).toBeVisible();
    expect(attempts).toBe(1);
    await page.getByRole('button',{name:'Retry'}).click();
    await expect(page.getByRole('status')).toHaveText('Loaded alpha');
    await expect(page.getByRole('listitem')).toHaveText(['alpha one','alpha two']);
    await expect(page.getByRole('button',{name:'Retry'})).toBeHidden();
    expect(attempts).toBe(2);
    expect(errors).toEqual([]);
    await info.attach('injection-evidence.json',{body:JSON.stringify({label, attempts, pageErrors:errors}),contentType:'application/json'});
  });
}
test('synthetic delayed response cannot overwrite a newer result', async ({ page }, info) => {
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  let release;
  const gate = new Promise(resolve=>{release=resolve;});
  let received;
  const first = new Promise(resolve=>{received=resolve;});
  const completions = [];
  await page.route(endpoint+'alpha',async route=>{
    received();
    await gate;
    await route.fulfill({status:200,json:{items:['stale alpha']}});
    completions.push('alpha');
  });
  await page.route(endpoint+'beta',async route=>{
    await route.fulfill({status:200,json:{items:['beta one','beta two']}});
    completions.push('beta');
  });
  try {
    await page.getByRole('button',{name:'Load alpha'}).click();
    await first;
    await expect(page.getByRole('status')).toHaveText('Loading alpha');
    await page.getByRole('button',{name:'Load beta'}).click();
    await expect(page.getByRole('status')).toHaveText('Loaded beta');
    await expect(page.getByRole('listitem')).toHaveText(['beta one','beta two']);
    release();
    await expect(page.locator('html')).toHaveAttribute('data-last-settled','alpha');
    await expect(page.getByRole('status')).toHaveText('Loaded beta');
    await expect(page.getByRole('listitem')).toHaveText(['beta one','beta two']);
    await expect.poll(()=>completions).toEqual(['beta','alpha']);
    expect(errors).toEqual([]);
    await info.attach('response-order.json',{body:JSON.stringify({completions, pageErrors:errors}),contentType:'application/json'});
  } finally { release(); }
});
