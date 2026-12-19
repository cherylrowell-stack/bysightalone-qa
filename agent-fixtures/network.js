'use strict';
// Fictional UI for testing the failure-injection harness, not WordPress code.
const result = document.querySelector('ul');
const status = document.querySelector('[role=status]');
const retry = document.querySelector('#retry');
let sequence = 0;
let latestQuery;
async function load(query) {
  const token = ++sequence;
  latestQuery = query;
  result.replaceChildren();
  retry.hidden = true;
  status.textContent = 'Loading ' + query;
  try {
    const response = await fetch('/network-fixture/api/items?query=' + encodeURIComponent(query), { cache: 'no-store' });
    if (!response.ok) throw new Error('HTTP response was not successful');
    const data = await response.json();
    if (!Array.isArray(data.items) || !data.items.every(item => typeof item === 'string')) throw new Error('Invalid data');
    if (token !== sequence) return;
    for (const item of data.items) {
      const li = document.createElement('li');
      li.textContent = item;
      result.append(li);
    }
    status.textContent = 'Loaded ' + query;
  } catch {
    if (token !== sequence) return;
    status.textContent = 'Could not load ' + query;
    retry.hidden = false;
  } finally {
    // Observable synthetic test marker: even stale responses really settled.
    document.documentElement.dataset.lastSettled = query;
  }
}
document.querySelector('#alpha').addEventListener('click', () => load('alpha'));
document.querySelector('#beta').addEventListener('click', () => load('beta'));
retry.addEventListener('click', () => load(latestQuery));
