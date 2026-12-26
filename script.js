const select = (selector) => document.querySelector(selector);
const menu = select('#menu');
const burger = select('#burger');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function setMenu(open) {
  menu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
}

burger.onclick = () => {
  const open = !menu.classList.contains('open');
  setMenu(open);
  if (open) menu.querySelector('a').focus();
};
document.addEventListener('click', (event) => {
  if (!burger.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
document.addEventListener('focusin', (event) => {
  if (!select('#nav').contains(event.target)) setMenu(false);
});

const links = [...menu.querySelectorAll('a')];
const sections = links.map((link) => select(link.hash));
function highlightSection() {
  const current =
    sections.filter((section) => section.getBoundingClientRect().top <= innerHeight * 0.38).length - 1;
  const hideTop =
    scrollY < innerHeight * 0.65 || scrollY + innerHeight >= document.body.offsetHeight - 100;
  links.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  select('#nav').classList.toggle('scrolled', scrollY > 16);
  select('#to-top').hidden = hideTop;
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('pageshow', () => {
  if (scrollY) highlightSection();
});

const showClock = matchMedia('(min-width: 1101px)');
let indiaTime;
function updateTime() {
  if (!showClock.matches) return;
  indiaTime ??= new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  });
  select('#clock').textContent = indiaTime.format(new Date());
}
showClock.addEventListener('change', updateTime);
updateTime();
setInterval(updateTime, 10000);

const reveal = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    reveal.unobserve(entry.target);
    if (!reduced.matches)
      entry.target.animate(
        [
          { opacity: 0, transform: 'translateY(22px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 540, easing: 'cubic-bezier(.2,.65,.2,1)' },
      );
  }
});
document.querySelectorAll('.rev').forEach((el) => reveal.observe(el));

document.querySelectorAll('.proj-card-inner').forEach((card) => {
  card.onpointermove = (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(850px) rotateX(${-y * 10}deg) rotateY(${x * 11}deg)`;
  };
  card.onpointerleave = () => (card.style.transform = '');
});

document.querySelectorAll('.svc, .faq-q').forEach((row) => {
  const service = row.classList.contains('svc');
  const detail = service ? row.querySelector('.svc-detail') : row.nextElementSibling;
  if (service) {
    row.setAttribute('role', 'button');
    row.tabIndex = 0;
    row.onkeydown = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        row.click();
      }
    };
  }
  detail.hidden = true;
  row.onclick = () => {
    const open = detail.hidden;
    if (!service && open) select('.faq-q[aria-expanded="true"]')?.click();
    row.setAttribute('aria-expanded', open);
    detail.hidden = !open;
  };
});

select('#cform').onsubmit = (event) => {
  event.preventDefault();
  const { name, email, phone, message } = Object.fromEntries(new FormData(event.target));
  const body = ['Hi Harsha,', '', 'Name: ' + name, 'Email: ' + email];
  if (phone) body.push('Phone: ' + phone);
  body.push('', message);
  select('#fsent').hidden = false;
  location.href =
    'mailto:hvgtech16@gmail.com?subject=' +
    encodeURIComponent('Project inquiry from ' + name) +
    '&body=' +
    encodeURIComponent(body.join('\n'));
};
