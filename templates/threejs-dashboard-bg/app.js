import { inspectChart } from './motion.js';

const endpoint = './data/tickers.json';
const $ = selector => document.querySelector(selector);
const day = 86400000;
const states = ['operational', 'degraded', 'outage'];
const stamp = (time, year = false) => new Date(time).toLocaleDateString('en-US', {
  month: 'short', day: 'numeric', year: year ? 'numeric' : undefined, timeZone: 'UTC'
});
const clock = time => new Date(time).toISOString().slice(11, 16) + ' UTC';
let data;
let days = 90;
let background;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function validate({ snapshot, services, regions, incidents }) {
  const number = n => Number.isFinite(n) && n >= 0;
  const label = s => typeof s === 'string' && s.trim();
  const valid = item => label(item.name) && states.includes(item.status);
  return Number.isFinite(Date.parse(snapshot)) &&
    Array.isArray(services) && services.length && services.every(s => valid(s) &&
      number(s.p50) && number(s.p95) && s.p95 >= s.p50 &&
      Array.isArray(s.hourly) && s.hourly.length === 24 && s.hourly.every(number)) &&
    Array.isArray(regions) && regions.length && regions.every(r => valid(r) && label(r.code) && number(r.ms)) &&
    Array.isArray(incidents) && incidents.every(i => states.indexOf(i.severity) > 0 &&
      label(i.title) && label(i.detail) && Number.isInteger(i.minutes) && i.minutes > 0 &&
      Date.parse(i.start) + i.minutes * 60000 <= Date.parse(snapshot) + 1000);
}

function renderHistory() {
  const end = Math.floor(Date.parse(data.snapshot) / day) * day;
  const start = end - (days - 1) * day;
  const events = data.incidents.filter(i => i.until > start).sort((a,b) => b.from - a.from);
  const strip = $('#strip');
  strip.replaceChildren();
  const labels = [];
  const dailyStates = [];
  let downtime = 0;
  for (let time = start; time <= end; time += day) {
    const active = events.filter(i => i.from < time + day && i.until > time);
    const outages = active.filter(i => i.severity === 'outage').reverse();
    let covered = time;
    for (const outage of outages) {
      const until = Math.min(time + day, outage.until);
      downtime += Math.max(0, until - Math.max(outage.from, covered));
      covered = Math.max(covered, until);
    }
    const state = outages.length ? 'outage' : active.length ? 'degraded' : 'operational';
    dailyStates.push(state);
    strip.append(element('i', '', state));
    labels.push(stamp(time) + ' · ' + state + (active.length ? ' · ' + active[0].title : ''));
  }
  inspectChart(strip, labels);
  $('#start').textContent = stamp(start);
  $('#end').textContent = stamp(end);
  $('#uptime').textContent = (100 * (1 - downtime / (days * day))).toFixed(2);
  $('#summary').textContent = days + '-day uptime  ·  ' + Math.round(downtime / 60000) + ' min downtime';
  $('#range').textContent = 'Last ' + days + ' days';
  const list = $('#history');
  list.replaceChildren();
  for (const i of events) {
    const item = element('li', '', i.severity);
    const time = element('time', stamp(i.from) + ' · ' + clock(i.from));
    time.dateTime = i.start;
    item.append(time, element('b', i.title), element('p', i.detail),
      element('span', i.severity + ' · ' + i.minutes + ' min · Resolved'));
    list.append(item);
  }
  if (!events.length) list.append(element('li', 'No incidents recorded.'));
  background?.(dailyStates);
}

function sparkline(service, hours) {
  const values = service.hourly;
  const low = Math.min(...values);
  const span = Math.max(...values) - low;
  const box = element('div', undefined, 'chart');
  const slider = element('div', undefined, 'spark');
  slider.tabIndex = 0;
  slider.setAttribute('role', 'slider');
  slider.setAttribute('aria-label', service.name + ' hourly median latency');
  slider.setAttribute('aria-valuemin', 1);
  slider.innerHTML = '<svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true"><polyline vector-effect="non-scaling-stroke"/></svg>';
  slider.querySelector('polyline').setAttribute('points', values.map((n,i) =>
    (10 * i + 5) + ',' + (span ? 32 - 24 * (n - low) / span : 20)).join(' '));
  box.append(slider, element('output'));
  inspectChart(slider, values.map((n,i) => hours[i] + ' · ' + n + ' ms'));
  return box;
}

function render() {
  const time = Date.parse(data.snapshot);
  $('#snapshot').dateTime = data.snapshot;
  $('#snapshot').textContent = stamp(time, true) + ' · ' + clock(time);
  const worst = Math.max(...[...data.services, ...data.regions].map(s => states.indexOf(s.status)));
  $('#health').className = states[worst];
  $('#health').textContent = ['All systems operational', 'Degraded performance', 'Service outage'][worst];
  $('#count').textContent = data.services.length;
  const hours = Array.from({length:24}, (_,i) => clock(time - (23-i)*3600000).replace(/:\d\d/, ':00'));
  $('#services').replaceChildren();
  for (const s of data.services) {
    const row = element('tr');
    const trend = element('td');
    trend.append(sparkline(s, hours));
    row.append(element('th', s.name), element('td', s.status, 'state ' + s.status),
      trend, element('td', s.p50 + ' ms'), element('td', s.p95 + ' ms'));
    $('#services').append(row);
  }
  const hourly = $('#hourly');
  hourly.replaceChildren();
  for (const s of data.services) {
    const table = element('table');
    table.append(element('caption', s.name + ' · hourly median'));
    hours.forEach((hour, i) => {
      const row = element('tr');
      row.append(element('th', hour), element('td', s.hourly[i] + ' ms'));
      table.append(row);
    });
    hourly.append(table);
  }
  $('#regions').replaceChildren();
  for (const r of data.regions) {
    const item = element('li', undefined, 'row ' + r.status);
    item.append(element('b', r.name), element('code', r.code), element('span', r.ms + ' ms'),
      element('small', r.status, 'state ' + r.status));
    $('#regions').append(item);
  }
  renderHistory();
}

async function load() {
  $('#refresh').disabled = true;
  try {
    const response = await fetch(endpoint, { cache: 'no-store' });
    if (!response.ok) throw Error();
    const next = await response.json();
    if (!validate(next)) throw Error();
    data = next;
    data.incidents = data.incidents.map(i => ({ ...i, from: Date.parse(i.start),
      until: Date.parse(i.start) + i.minutes * 60000 }));
    render();
    $('main').hidden = false;
    $('#message').hidden = true;
  } catch {
    $('#message').hidden = false;
    $('#message').textContent = data ? 'Refresh failed. Showing previous snapshot.' : 'Snapshot unavailable. Try refreshing.';
  } finally {
    $('#refresh').disabled = false;
  }
}

$('#refresh').onclick = load;
$('.period').onclick = event => {
  if (!event.target.matches('button')) return;
  for (const button of $('.period').children) button.setAttribute('aria-pressed', button === event.target);
  days = parseInt(event.target.textContent, 10);
  renderHistory();
};
$('#view').onclick = () => {
  const open = $('#hourly').hidden;
  $('#hourly').hidden = !open;
  $('.services table').hidden = open;
  $('#view').textContent = open ? 'Show trends' : 'Hourly data';
  $('#view').setAttribute('aria-pressed', open);
};

load().then(async () => {
  try {
    const { field } = await import('./bg.js');
    background = field($('#bg-canvas'));
    if (data) renderHistory();
  } catch {
    // Monitoring stays usable when WebGL or the CDN is unavailable.
  }
});
