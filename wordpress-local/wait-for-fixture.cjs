const { request } = require('@playwright/test');
const expected = {
  fixture: 'lightning-local-wp-v1', environment: 'local',
  mail_suppressed: true, external_http_blocked: true,
};
module.exports = async () => {
  const ctx = await request.newContext({ baseURL: 'http://127.0.0.1:8080', maxRedirects: 0 });
  const until = Date.now() + 30000;
  let previous;
  try {
    while (Date.now() < until) {
      let response;
      try {
        response = await ctx.get('/?rest_route=/lightning-qa/v1/fixture', { timeout: 3000 });
      } catch {
        if (previous !== 'connection unavailable') console.log('Fixture readiness: connection unavailable');
        previous = 'connection unavailable';
      }
      if (response) {
        const status = response.status();
        if (status !== previous) console.log('Fixture readiness: HTTP ' + status);
        previous = status;
        if (status === 200) {
          const body = await response.json();
          if (!Object.entries(expected).every(([key, value]) => body[key] === value))
            throw new Error('Unexpected fixture identity or safety flags; refusing to test.');
          return;
        }
        if (![302, 503].includes(status)) throw new Error('Unexpected fixture status ' + status + '; refusing to test.');
      }
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    throw new Error('Local WordPress fixture did not become ready; no product tests run.');
  } finally { await ctx.dispose(); }
};
