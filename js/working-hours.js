document.addEventListener('DOMContentLoaded', () => {
    const OPEN = {
        weekday: [15 * 60, 20 * 60],
        saturday: [9 * 60, 12 * 60]
    };
    const status = document.querySelector('.status[data-working-hours]');
    const update = () => {
        const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Belgrade',weekday:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(p=>[p.type,p.value]));
        const day = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(parts.weekday), m = Number(parts.hour)*60+Number(parts.minute);
        document.querySelectorAll('.hours tr[data-days]').forEach(tr =>
            tr.classList.toggle('is-today', tr.dataset.days.split(',').includes(String(day))));
        if (!status) return;
        const isOpen = (day >= 1 && day <= 5 && m >= OPEN.weekday[0] && m < OPEN.weekday[1]) ||
            (day === 6 && m >= OPEN.saturday[0] && m < OPEN.saturday[1]);
        status.classList.toggle('is-open', isOpen);
        status.classList.toggle('is-closed', !isOpen);
        status.querySelector('.status-text').textContent =
            document.documentElement.lang === 'en' ? (isOpen ? 'Open – Call us now' : 'Outside opening hours – Send an enquiry') : (isOpen ? 'Otvoreno – Pozovite odmah' : 'Van radnog vremena – Pošaljite upit');
    };
    update();
    setInterval(update, 30000);
});