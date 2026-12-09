document.addEventListener('DOMContentLoaded', () => {
    const splash = document.getElementById('splash-screen');
    if (!splash) return;

    let shown = false;
    try {
        shown = sessionStorage.getItem('splashShown') === 'true';
        sessionStorage.setItem('splashShown', 'true');
    } catch (_) {}

    if (shown || matchMedia('(prefers-reduced-motion: reduce)').matches) {
        splash.remove();
        return;
    }

    const minVisibleMs = 1050;
    const fadeMs = 500;
    const start = performance.now();
    let finished = false;

    const hideSplash = () => {
        splash.classList.add('hide');
        setTimeout(() => splash.remove(), fadeMs);
    };

    const finish = () => {
        if (finished) return;
        finished = true;
        const elapsed = performance.now() - start;
        const wait = Math.max(0, minVisibleMs - elapsed);
        setTimeout(hideSplash, wait);
    };

    requestAnimationFrame(() => requestAnimationFrame(() => splash.classList.add('adl-splash-ignite')));

    if (document.readyState === 'complete') finish();
    else window.addEventListener('load', finish, { once: true });

    setTimeout(finish, 3500);
});
