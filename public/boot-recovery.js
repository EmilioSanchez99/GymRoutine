(function () {
  const message = document.getElementById('boot-recovery');
  if (!message) return;
  const started = () => !!document.querySelector('router-outlet + *');
  if (started()) { message.remove(); return; }
  const observer = new MutationObserver(() => {
    if (started()) {
      observer.disconnect();
      clearTimeout(timer);
      message.remove();
    }
  });
  const timer = setTimeout(() => {
    if (!started()) message.hidden = false;
  }, 12000);
  observer.observe(document.querySelector('app-root'), {
    childList: true,
    subtree: true,
  });
  message
    .querySelector('button')
    .addEventListener('click', () => location.reload());
})();
