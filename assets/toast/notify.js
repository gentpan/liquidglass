// Native adapter for the local .pf-messages design, independent of the gallery demos.
const stack = document.createElement('div');
stack.className = 'pf-messages toast-theme';
stack.id = 'live-toasts';
stack.setAttribute('aria-live', 'polite');
document.body.append(stack);

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function rearrange(change) {
  if (reduced) return change();
  const before = new Map([...stack.children].map(node => [node, node.getBoundingClientRect().top]));
  change();
  for (const node of stack.children) {
    if (!before.has(node)) continue;
    const offset = before.get(node) - node.getBoundingClientRect().top;
    if (offset) node.animate([{ translate: `0 ${offset}px` }, { translate: '0 0' }], { duration: 750, easing: 'ease' });
  }
}

export function notifyCopy(text, success) {
  if (stack.childElementCount >= 5) stack.firstElementChild.remove();
  const card = document.createElement('div');
  const type = success ? 'success' : 'info';
  card.className = `message ${type} pf-message-enter-active pf-message-enter-from`;
  card.tabIndex = 0;
  card.setAttribute('role', 'status');
  const badge = document.createElement('div');
  badge.className = 'icon';
  badge.setAttribute('aria-hidden', 'true');
  const icon = document.createElement('i');
  icon.className = 'toast-symbol';
  icon.textContent = success ? '\uf00c' : '\uf129';
  badge.append(icon);
  const content = document.createElement('div');
  content.className = 'content';
  content.textContent = text;
  card.append(badge, content);
  rearrange(() => stack.append(card));
  const enter = () => card.classList.remove('pf-message-enter-from');
  requestAnimationFrame(() => requestAnimationFrame(enter));
  setTimeout(() => card.classList.remove('pf-message-enter-active'), 1100);

  const timer = setTimeout(close, 5000);
  function close() {
    if (!card.isConnected || card.classList.contains('toast-exiting')) return;
    clearTimeout(timer);
    card.classList.remove('pf-message-enter-active', 'pf-message-enter-from');
    card.classList.add('toast-exiting');
    requestAnimationFrame(() => card.classList.add('pf-message-leave-to'));
    setTimeout(() => rearrange(() => card.remove()), reduced ? 0 : 1000);
  }
  card.addEventListener('click', close);
  card.addEventListener('keydown', event => {
    if (['Enter', ' ', 'Escape'].includes(event.key)) {
      event.preventDefault();
      close();
    }
  });
}
