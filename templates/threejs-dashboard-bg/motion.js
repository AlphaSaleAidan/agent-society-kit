export function inspectChart(chart, labels) {
  const tip = chart.nextElementSibling;
  const last = labels.length - 1;
  let index = last;

  function select(value, visible = true) {
    index = Math.max(0, Math.min(value, last));
    chart.setAttribute('aria-valuenow', index + 1);
    chart.setAttribute('aria-valuetext', labels[index]);
    chart.style.setProperty('--cursor', (index + .5) / labels.length * 100 + '%');
    tip.textContent = labels[index];
    tip.hidden = !visible;
    if (visible) {
      const rect = chart.getBoundingClientRect();
      const x = rect.left + rect.width * (index + .5) / labels.length;
      const half = tip.offsetWidth / 2 + 8;
      tip.style.left = Math.max(half, Math.min(innerWidth - half, x)) - rect.left + 'px';
    }
  }

  chart.setAttribute('aria-valuemax', labels.length);
  select(last, false);
  chart.onfocus = () => select(index);
  chart.onblur = chart.onpointerleave = () => { tip.hidden = true; };
  chart.onpointerdown = chart.onpointermove = event => {
    const rect = chart.getBoundingClientRect();
    select(Math.floor((event.clientX - rect.left) / rect.width * labels.length));
  };
  chart.onkeydown = event => {
    const keys = { ArrowLeft: index - 1, ArrowDown: index - 1, ArrowRight: index + 1,
      ArrowUp: index + 1, Home: 0, End: last };
    if (event.key === 'Escape') tip.hidden = true;
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    select(keys[event.key]);
  };
}
