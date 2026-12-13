// Interactive pieces inside a beat. deck.js leaves clicks on [data-tap] alone, so tapping here
// never changes the slide; the first tap also stops the auto-tour.
const MAP_TOUR_MS = 1500;
const MAP_FIRST_MS = 1300;

function mapWidget(root) {
  const pins = [...root.querySelectorAll(".pin")];
  const cards = [...root.querySelectorAll(".stop-card")];
  let current = -1;
  let timer = null;

  const select = (i) => {
    current = i;
    pins.forEach((p, k) => p.classList.toggle("on", k === i));
    cards.forEach((c, k) => c.classList.toggle("on", k === i));
  };
  const tour = () => { select((current + 1) % pins.length); timer = setTimeout(tour, MAP_TOUR_MS); };
  timer = setTimeout(tour, MAP_FIRST_MS);

  pins.forEach((pin, i) => pin.addEventListener("click", () => {
    clearTimeout(timer);
    select(i);
  }));
  return () => clearTimeout(timer);
}

const WIDGETS = { map: mapWidget };

let cleanups = [];

export function startWidgets() {
  document.addEventListener("beatchange", () => {
    cleanups.forEach((stop) => stop());
    cleanups = [];
    const beatEl = document.querySelector("#beats > section:last-child");
    beatEl?.querySelectorAll("[data-widget]").forEach((el) => {
      const make = WIDGETS[el.dataset.widget];
      if (make) cleanups.push(make(el));
    });
  });
}
