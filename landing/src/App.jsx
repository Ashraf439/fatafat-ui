import { useEffect, useState } from "react";
import { Thali } from "./Thali";
import { Chilli, KitchenArt, Lemon, Mint, OnionRing, OrderArt, RiderArt } from "./Art";
import { API_BASE_URL, DEVELOPER, LINKS, searchUrl } from "./config";
import { Logo } from "./Logo";
import { FoodClicks } from "./FoodClicks";

const YEAR = new Date().getFullYear();
const CRAVINGS = ["Biryani", "Dosa", "Paneer", "Pizza", "Thali", "Momos"];
const RIBBON = ["Biryani", "Masala dosa", "Butter chicken", "Momos", "Pav bhaji", "Chole bhature", "Paneer tikka", "Gulab jamun"];
const SLOGANS = ["garam garam", "ghar tak", "fatafat", "ek aur?", "pet bhar ke"];

/** Cities that have live restaurants; empty (and the picker hides itself) if the API is unreachable. */
function useCities() {
  const [cities, setCities] = useState([]);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`${API_BASE_URL}/api/customer/restaurants/cities`, { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((list) => setCities(Array.isArray(list) ? list : []))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);
  return cities;
}

function Search() {
  const cities = useCities();
  const [q, setQ] = useState("");
  const [city, setCity] = useState("");

  const submit = (e) => {
    e.preventDefault();
    window.location.assign(searchUrl({ q, city }));
  };

  return (
    <div>
      <form
        onSubmit={submit}
        role="search"
        className="flex flex-col gap-2 rounded-[24px] border-[3px] border-tamarind bg-cream p-2 shadow-[6px_6px_0_0_var(--color-tamarind)] sm:flex-row sm:items-center sm:gap-0 sm:rounded-full"
      >
        {cities.length > 0 && (
          <label className="flex items-center gap-2 rounded-full px-4 py-2 sm:border-r-2 sm:border-tamarind/15">
            <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-chilli" aria-hidden>
              <path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5Z" />
            </svg>
            <span className="sr-only">City</span>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full cursor-pointer bg-transparent text-[15px] font-semibold text-ink outline-none sm:w-36"
            >
              <option value="">All cities</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-1 items-center gap-2 px-4 py-2">
          <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-ink/50" aria-hidden>
            <path fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" d="m20 20-4.2-4.2M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
          </svg>
          <span className="sr-only">Dish or restaurant</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search biryani, dosa or a restaurant"
            className="w-full bg-transparent text-base text-ink placeholder:text-ink/45 outline-none"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-chilli px-7 py-3.5 text-[15px] font-bold text-white transition-colors hover:bg-chilli-deep"
        >
          Find food
        </button>
      </form>

      <p className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm text-white/80">
        <span>Craving</span>
        {CRAVINGS.map((c) => (
          <a
            key={c}
            href={searchUrl({ q: c, city })}
            className="rounded-full border border-white/40 px-3 py-1 font-semibold text-white transition-colors hover:bg-white hover:text-chilli"
          >
            {c}
          </a>
        ))}
      </p>
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
      <div className="mx-auto flex max-w-6xl items-center justify-between rounded-full bg-tamarind/90 py-2 pl-5 pr-2 text-cream shadow-lg backdrop-blur">
        <a href="/" aria-label="Fatafat home" className="text-2xl">
          <Logo />
        </a>
        <nav className="flex items-center gap-1 text-[15px] font-semibold">
          <a href={LINKS.restaurantSignup} className="hidden rounded-full px-3 py-2 hover:bg-white/10 md:inline-block">
            Partner with us
          </a>
          <a href={LINKS.riderSignup} className="hidden rounded-full px-3 py-2 hover:bg-white/10 md:inline-block">
            Ride with us
          </a>
          <a href={LINKS.order} className="rounded-full bg-turmeric px-5 py-2.5 font-bold text-tamarind hover:bg-cream">
            Order now
          </a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative -mt-[68px] overflow-hidden bg-chilli pt-24 text-white">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-8">
        <h1 className="select-none text-center font-display text-[clamp(5.2rem,23vw,21rem)] uppercase leading-[0.82] text-cream">
          Fatafat
          <span className="sr-only"> — good food from restaurants in your city, delivered fast</span>
        </h1>

        {/* the thali sits on top of the wordmark, garnish scattered round it */}
        <div data-food className="relative z-10 mx-auto -mt-[13vw] w-[78%] max-w-[34rem] sm:-mt-[11vw] lg:-mt-36">
          <Thali className="h-auto w-full drop-shadow-[0_30px_30px_rgba(58,5,0,0.45)]" />
          <Chilli className="absolute -left-[22%] top-[18%] w-[22%] -rotate-[20deg]" />
          <OnionRing className="absolute -right-[16%] top-[8%] w-[13%] rotate-12" />
          <Lemon className="absolute -right-[20%] bottom-[22%] w-[14%]" />
          <Mint className="absolute -left-[16%] bottom-[16%] w-[12%] rotate-[24deg]" />
          <Mint className="absolute right-[2%] -top-[4%] w-[8%] -rotate-[30deg]" />
        </div>

        <div className="relative z-20 mx-auto -mt-6 max-w-2xl pb-16 text-center sm:-mt-10 lg:pb-20">
          <p className="mx-auto mb-6 max-w-md text-lg leading-relaxed text-white/90">
            Good food from the restaurants in your city, hot at your door. What are you hungry for?
          </p>
          <Search />
        </div>
      </div>
    </section>
  );
}

/** Two crossing ribbons of dish names, like tape across the page. Decorative only. */
function Ribbons() {
  const strip = (items, sep) =>
    [0, 1].map((copy) => (
      <span key={copy} className="flex shrink-0 items-center">
        {items.map((t) => (
          <span key={t} className="flex items-center">
            <span className="px-5">{t}</span>
            <span className="text-[0.6em]">{sep}</span>
          </span>
        ))}
      </span>
    ));

  return (
    <div aria-hidden className="relative -mt-6 h-44 overflow-hidden sm:h-52">
      <div className="absolute inset-x-[-5%] top-[5rem] -rotate-[2.5deg] bg-tamarind py-3 text-cream sm:top-[5.75rem]">
        <div className="marquee-track reverse flex w-max font-script text-3xl sm:text-4xl">{strip(SLOGANS, "✱")}</div>
      </div>
      <div className="absolute inset-x-[-5%] top-6 rotate-[2deg] border-y-[3px] border-tamarind bg-turmeric py-2 text-chilli shadow-[0_10px_0_-4px_rgba(74,13,8,0.25)]">
        <div className="marquee-track flex w-max font-display text-4xl uppercase sm:text-5xl">{strip(RIBBON, "✱")}</div>
      </div>
    </div>
  );
}

/* ---- the three ways in: polaroid cards, each with a big scene ---- */

const DOORS = [
  {
    href: LINKS.order,
    tag: "for the hungry",
    title: "Order food",
    body: "Browse menus from restaurants near you, pay online or with cash, and follow your order to the door.",
    cta: "Order now",
    Art: OrderArt,
    food: true,
    panel: "bg-turmeric",
    dots: "rgba(74,13,8,0.14)",
    button: "bg-chilli text-white group-hover:bg-chilli-deep",
    sticker: "bg-chilli text-cream",
    tilt: "-2.2deg",
  },
  {
    href: LINKS.restaurantSignup,
    tag: "for kitchens",
    title: "Partner with us",
    body: "Bring your restaurant online. Upload your menu, set your hours and manage every order from one screen.",
    cta: "Register your restaurant",
    Art: KitchenArt,
    panel: "bg-tamarind",
    dots: "rgba(246,243,236,0.12)",
    button: "bg-tamarind text-cream group-hover:bg-chilli",
    sticker: "bg-turmeric text-tamarind",
    tilt: "1.6deg",
  },
  {
    href: LINKS.riderSignup,
    tag: "for riders",
    title: "Ride with us",
    body: "Go online when it suits you, pick the orders you want and deliver in your own city.",
    cta: "Become a delivery partner",
    Art: RiderArt,
    panel: "bg-leaf",
    dots: "rgba(246,243,236,0.14)",
    button: "bg-leaf text-cream group-hover:bg-tamarind",
    sticker: "bg-cream text-leaf",
    tilt: "-1.2deg",
  },
];

function Door({ href, tag, title, body, cta, Art, panel, dots, button, sticker, tilt, food }) {
  return (
    <a
      href={href}
      style={{ "--tilt": tilt }}
      className="polaroid group relative flex flex-col rounded-[22px] bg-white p-3 pb-6 shadow-[0_24px_40px_-22px_rgba(74,13,8,0.55)] hover:shadow-[0_34px_50px_-24px_rgba(74,13,8,0.6)]"
    >
      <div
        className={`relative overflow-hidden rounded-[14px] ${panel}`}
        style={{ backgroundImage: `radial-gradient(${dots} 2px, transparent 2.5px)`, backgroundSize: "18px 18px" }}
      >
        <Art
          data-food={food || undefined}
          className="relative mx-auto block aspect-[4/3] w-full p-4 transition-transform duration-300 group-hover:scale-[1.04]"
        />
      </div>
      <span
        className={`absolute -right-3 -top-4 rotate-[8deg] rounded-full px-4 py-1.5 font-script text-xl shadow-md ${sticker}`}
      >
        {tag}
      </span>
      <div className="flex flex-1 flex-col px-3 pt-6">
        <h3 className="font-display text-[2.6rem] uppercase leading-[0.95] text-tamarind">{title}</h3>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-ink/75">{body}</p>
        <span className={`mt-6 inline-flex items-center justify-center rounded-full px-6 py-3.5 text-[15px] font-bold transition-colors ${button}`}>
          {cta}
        </span>
      </div>
    </a>
  );
}

function Doors() {
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8 lg:pb-32">
      <div className="mx-auto max-w-3xl text-center">
        <p className="font-script text-3xl text-chilli sm:text-4xl">there’s a seat at the table</p>
        <h2 className="mt-1 font-display text-[clamp(3rem,8vw,5.6rem)] uppercase leading-[0.9] text-tamarind">
          Hungry, cooking or riding?
        </h2>
      </div>
      <div className="mx-auto mt-16 grid max-w-md gap-12 lg:max-w-none lg:grid-cols-3 lg:gap-10">
        {DOORS.map((d) => (
          <Door key={d.title} {...d} />
        ))}
      </div>
    </section>
  );
}

const STEPS = [
  { title: "Find it", body: "Search a dish or a restaurant, or browse what’s open in your city." },
  { title: "Order it", body: "Add what you like to your cart and pay online or with cash on delivery." },
  { title: "Get it", body: "A nearby rider picks it up and brings it to you, hot." },
];

function HowItWorks() {
  return (
    <section className="relative text-turmeric">
      <div className="scallop-up" />
      <div className="bg-turmeric text-tamarind">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-24">
          <p className="text-center font-script text-[clamp(3.4rem,10vw,7.5rem)] leading-[0.9] text-chilli">
            garam garam, ghar tak
          </p>
          <h2 className="mt-4 text-center text-lg font-semibold text-tamarind/80">Dinner in three steps</h2>
          <ol className="mx-auto mt-12 grid max-w-5xl gap-10 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="text-center">
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-chilli font-display text-2xl text-cream">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-display text-3xl uppercase">{s.title}</h3>
                <p className="mx-auto mt-2 max-w-xs leading-relaxed text-tamarind/80">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

const HIRE_ME_URL = `mailto:${DEVELOPER.email}?subject=${encodeURIComponent("Saw your work on Fatafat")}`;
const PILL = "inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors";

/** Developer credit: who built Fatafat and how to reach them. */
function BuiltBy() {
  const external = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <div className="flex flex-col gap-4 border-t border-cream/15 pt-6 md:flex-row md:items-center md:justify-between">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-turmeric">Built by</p>
        <a href={DEVELOPER.linkedin} {...external} className="mt-1 block text-xl font-extrabold hover:text-turmeric">
          {DEVELOPER.name}
        </a>
        <p className="mt-0.5 text-sm text-cream/70">{DEVELOPER.title}</p>
      </div>
      <nav className="flex flex-wrap gap-2" aria-label="Contact the developer">
        <a href={HIRE_ME_URL} className={`${PILL} bg-turmeric text-tamarind hover:bg-cream`}>Hire me</a>
        <a href={DEVELOPER.linkedin} {...external} className={`${PILL} border border-cream/30 hover:border-turmeric hover:text-turmeric`}>LinkedIn ↗</a>
        <a href={DEVELOPER.github} {...external} className={`${PILL} border border-cream/30 hover:border-turmeric hover:text-turmeric`}>GitHub ↗</a>
        <a href={DEVELOPER.x} {...external} className={`${PILL} border border-cream/30 hover:border-turmeric hover:text-turmeric`}>X ↗</a>
      </nav>
    </div>
  );
}

function Footer() {
  return (
    <footer className="relative bg-tamarind text-cream">
      <div className="scallop text-turmeric" />
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 pb-6 pt-14 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div>
          <Logo className="text-3xl" textClassName="text-4xl" />
          <p className="mt-3 max-w-xs text-cream/75">Food delivery from the restaurants in your city.</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold" aria-label="Footer">
          <a href={LINKS.order} className="hover:text-turmeric">Order food</a>
          <a href={LINKS.customerSignup} className="hover:text-turmeric">Create an account</a>
          <a href={LINKS.restaurantSignup} className="hover:text-turmeric">Partner with us</a>
          <a href={LINKS.riderSignup} className="hover:text-turmeric">Ride with us</a>
        </nav>
      </div>
      <p aria-hidden className="select-none overflow-hidden text-center font-display text-[24vw] uppercase leading-[0.8] text-chilli">
        Fatafat
      </p>
      <div className="mx-auto max-w-6xl px-5 py-6 sm:px-8">
        <BuiltBy />
        <p className="mt-5 text-sm text-cream/50">© {YEAR} Fatafat</p>
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <FoodClicks />
      <Header />
      <Hero />
      <main id="main" className="overflow-x-clip">
        <Ribbons />
        <Doors />
        <HowItWorks />
      </main>
      <Footer />
    </>
  );
}
