import {
  _ as p,
  r as m,
  o as n,
  c as r,
  a as e,
  b as a,
  w as d,
  F as _,
  d as x,
  e as g,
  t as s,
  f as b,
  g as c,
  n as h,
} from "./index-VXVVb1Fj.js";
const f = "/assets/home-1-HjLTIODy.jpg",
  v = "/assets/home-2-583PVSFp.png",
  startDiscordWave = (section) => {
    if (!section) return null;
    const canvas = document.createElement("canvas");
    canvas.className = "discord-wave-canvas";
    section.prepend(canvas);
    const ctx = canvas.getContext("2d");
    let w = 0,
      h = 0,
      rafId = 0,
      mouseX = -1,
      mouseY = -1,
      mouseEnergy = 0;

    const resize = () => {
      const rect = section.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(section);
    resize();

    const onMove = (ev) => {
      const rect = section.getBoundingClientRect();
      mouseX = ev.clientX - rect.left;
      mouseY = ev.clientY - rect.top;
      mouseEnergy = 1;
    };
    const onLeave = () => {
      mouseX = -1;
      mouseY = -1;
    };
    section.addEventListener("mousemove", onMove);
    section.addEventListener("mouseleave", onLeave);

    const layers = [
      {
        color: "#000000",
        alpha: 1,
        xTop: 0.57,
        xBot: 0.43,
        waves: [
          { amp: 22, freq: 0.011, speed: 0.9, phase: 0.0 },
          { amp: 14, freq: 0.023, speed: -1.35, phase: 1.7 },
          { amp: 9, freq: 0.041, speed: 1.9, phase: 3.1 },
          { amp: 5, freq: 0.067, speed: -2.4, phase: 0.8 },
        ],
      },
      {
        color: "#0e0e11",
        alpha: 0.85,
        xTop: 0.45,
        xBot: 0.33,
        waves: [
          { amp: 24, freq: 0.012, speed: -0.75, phase: 2.1 },
          { amp: 15, freq: 0.026, speed: 1.25, phase: 0.4 },
          { amp: 8, freq: 0.044, speed: -1.75, phase: 4.2 },
          { amp: 5, freq: 0.071, speed: 2.2, phase: 1.3 },
        ],
      },
      {
        color: "#18181d",
        alpha: 0.55,
        xTop: 0.32,
        xBot: 0.22,
        waves: [
          { amp: 20, freq: 0.013, speed: 0.65, phase: 4.0 },
          { amp: 13, freq: 0.028, speed: -1.1, phase: 2.6 },
          { amp: 7, freq: 0.047, speed: 1.6, phase: 0.9 },
          { amp: 4, freq: 0.075, speed: -2.0, phase: 3.5 },
        ],
      },
    ];

    const start = performance.now();
    const draw = (now) => {
      const t = (now - start) * 0.001;
      mouseEnergy *= 0.96;
      ctx.clearRect(0, 0, w, h);

      if (w >= 1024 && h > 0) {
        const step = 4;
        for (let li = 0; li < layers.length; li++) {
          const L = layers[li];
          const slosh = Math.sin(t * 0.45 + li * 1.4) * 14 + Math.cos(t * 0.28 + li) * 8;
          ctx.save();
          ctx.globalAlpha = L.alpha;
          ctx.fillStyle = L.color;
          ctx.beginPath();
          ctx.moveTo(0, 0);

          for (let y = 0; y <= h + step; y += step) {
            const py = Math.min(y, h);
            const prog = py / h;
            let x = w * (L.xTop + (L.xBot - L.xTop) * prog) + slosh;
            for (let wi = 0; wi < L.waves.length; wi++) {
              const wv = L.waves[wi];
              const breath = 0.75 + 0.25 * Math.sin(t * 0.6 + wi * 1.9 + li);
              x += Math.sin(py * wv.freq + t * wv.speed + wv.phase) * wv.amp * breath;
            }
            if (mouseEnergy > 0.02 && mouseX >= 0 && mouseY >= 0) {
              const dx = x - mouseX;
              const dy = py - mouseY;
              const dist = Math.exp(-(dx * dx + dy * dy) / 9000);
              x += Math.sin(t * 5 - Math.abs(dy) * 0.05) * 20 * dist * mouseEnergy;
            }
            ctx.lineTo(x, py);
          }

          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      section.removeEventListener("mousemove", onMove);
      section.removeEventListener("mouseleave", onLeave);
      canvas.remove();
    };
  },
  y = {
    data: () => ({
      fetched: { player_count: 0, server_count: 0 },
      fetchInterval: null,
      discord: null,
      waveCleanup: null,
    }),
    async mounted() {
      this.waveCleanup = startDiscordWave(
        this.$el.querySelector(".discord-ripple-section"),
      );
      (await this.fetchData(),
        (this.fetchInterval = setInterval(
          async () => await this.fetchData(),
          3500,
        )),
        fetch(
          "https://discordapp.com/api/guilds/920774603570294896/widget.json",
        )
          .then((t) => t.json())
          .then((t) => (this.discord = t))
          .catch((t) => console.error(t)));
    },
    beforeUnmount() {
      this.waveCleanup !== null &&
        (this.waveCleanup(), (this.waveCleanup = null));
      this.fetchInterval !== null &&
        (clearInterval(this.fetchInterval), (this.fetchInterval = null));
    },
    methods: {
      async fetchData() {
        await fetch("https://masterserver.ragecoop.com/count")
          .then((t) => t.json())
          .then((t) => (this.fetched = t))
          .catch((t) => console.error(t));
      },
    },
  },
  w = { class: "mb-6" },
  k = {
    class:
      "relative h-[600px] bg-[url(/home-bg.webp)] bg-cover bg-top flex items-center justify-center rounded-t-2xl",
  },
  j = { class: "z-10 relative text-center px-4" },
  D = e(
    "h1",
    { class: "font-bold text-white text-4xl uppercase" },
    "play offline-online",
    -1,
  ),
  I = e(
    "p",
    { class: "font-semibold text-gray-200" },
    " Drive around the interstate with your buddy, enjoy GTAs environment, make own missions and events or just chill in Grove Street with your mates! ",
    -1,
  ),
  S = e(
    "div",
    {
      class: "absolute h-full w-full bg-[linear-gradient(transparent,#0e0e0e)]",
    },
    null,
    -1,
  ),
  P = b(
    '<section><div class="container mx-auto grid gap-x-4 gap-y-12 lg:gap-y-16 px-4"><div class="grid md:grid-cols-2 gap-x-6 gap-y-2 items-center"><div><img class="rounded-2xl" src="' +
      f +
      '" alt=""></div><div class="text-white"><h1 class="font-bold text-4xl">Play with your friends in story mode!</h1><p>Play with your friends in story mode, drive around with them, use various modifications like LSPDFR together or chill out in the hood with others!</p></div></div><div class="grid md:grid-cols-2 gap-x-6 gap-y-4 items-center"><div class="max-md:row-start-2 text-white"><h1 class="font-bold text-4xl">Write your own story!</h1><p>Write your own story with a game mode or modification for GTA5 using our Server/Client/ScriptHookVDotNet API!</p><a class="inline-block font-semibold text-yellow-500 hover:text-black uppercase hover:bg-yellow-500 border-2 border-yellow-500 rounded-lg px-4 py-2 mt-2 transition duration-300" target="_blank" href="https://docs.ragecoop.com/">documentation</a></div><div><img class="rounded-2xl" src="' +
      v +
      '" alt=""></div></div></div></section>',
    1,
  ),
  V = { class: "bg-black border-tb text-white px-4 py-12 discord-ripple-section" },
  N = { class: "container mx-auto relative z-10" },
  C = { class: "grid lg:grid-cols-2 gap-4" },
  O = e(
    "div",
    { class: "text-center lg:text-start" },
    [
      e("h1", { class: "text-4xl" }, "Join our discord community!"),
      e(
        "p",
        { class: "text-gray-200" },
        "Join our community on Discord, get news and report problems, get help with the modification or meet new people to play with!",
      ),
    ],
    -1,
  ),
  z = { class: "max-w-[360px] bg-[#272727] rounded max-lg:mx-auto lg:ml-auto" },
  A = e(
    "div",
    { class: "bg-[#7289da] rounded-t p-4" },
    [e("p", null, "RAGECOOP")],
    -1,
  ),
  F = { class: "text-sm p-4" },
  G = { class: "h-[129px] overflow-auto mb-4" },
  T = { class: "relative" },
  $ = {
    class:
      "h-9 w-9 rounded-full flex items-center justify-center overflow-hidden",
  },
  B = ["src"],
  H = { class: "font-semibold" },
  J = { class: "text-zinc-400" },
  L = ["href"],
  E = { class: "container mx-auto px-4" },
  R = {
    class:
      "relative h-[300px] md:h-[400px] bg-[url(/home-b-bg.jpg)] bg-cover bg-center flex flex-col items-center justify-center rounded-2xl",
  },
  W = { class: "z-10 relative" },
  U = { class: "text-center" },
  q = { class: "md:flex gap-x-8 text-white" },
  K = { class: "text-center" },
  M = { class: "font-bold text-2xl md:text-6xl uppercase" },
  Q = e(
    "p",
    { class: "font-semibold md:text-xl text-gray-200" },
    "Servers Online",
    -1,
  ),
  X = { class: "text-center" },
  Y = { class: "font-bold text-2xl md:text-6xl uppercase" },
  Z = e(
    "p",
    { class: "font-semibold md:text-xl text-gray-200" },
    "Players Online",
    -1,
  ),
  ee = e(
    "div",
    {
      class:
        "absolute h-full w-full bg-[linear-gradient(transparent,rgba(9,9,9,.8))] rounded-2xl",
    },
    null,
    -1,
  );
function te(t, oe, se, ne, re, ie) {
  var l;
  const i = m("router-link");
  return (
    n(),
    r("main", w, [
      e("section", k, [
        e("div", j, [
          D,
          I,
          a(
            i,
            {
              class:
                "inline-block font-semibold text-yellow-500 hover:text-black uppercase hover:bg-yellow-500 border-2 border-yellow-500 rounded-lg px-4 py-2 mt-2 transition duration-300",
              to: "/downloads",
            },
            { default: d(() => [c("download ragecoop")]), _: 1 },
          ),
        ]),
        S,
      ]),
      P,
      e("section", null, [
        e("div", V, [
          e("div", N, [
            e("div", C, [
              O,
              e("div", null, [
                e("div", z, [
                  A,
                  e("div", F, [
                    e("div", G, [
                      t.discord !== null
                        ? (n(!0),
                          r(
                            _,
                            { key: 0 },
                            x(
                              t.discord.members,
                              (o, u) => (
                                n(),
                                r(
                                  "div",
                                  {
                                    key: u,
                                    class: "flex items-center gap-x-2",
                                    style: h(
                                      o.id !== 0
                                        ? { "margin-top": "0.75rem" }
                                        : null,
                                    ),
                                  },
                                  [
                                    e("div", T, [
                                      e("div", $, [
                                        e(
                                          "img",
                                          { src: o.avatar_url, alt: "" },
                                          null,
                                          8,
                                          B,
                                        ),
                                        e(
                                          "div",
                                          {
                                            class:
                                              "absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#272727]",
                                            style: h(
                                              o.status === "online"
                                                ? {
                                                    "background-color":
                                                      "#16a34a",
                                                  }
                                                : o.status === "dnd"
                                                  ? {
                                                      "background-color":
                                                        "#9c0016",
                                                    }
                                                  : {
                                                      "background-color":
                                                        "#e9b124",
                                                    },
                                            ),
                                          },
                                          null,
                                          4,
                                        ),
                                      ]),
                                    ]),
                                    e("div", null, [
                                      e(
                                        "p",
                                        H,
                                        s(
                                          o.nick === void 0
                                            ? o.username
                                            : o.nick,
                                        ),
                                        1,
                                      ),
                                      e(
                                        "p",
                                        J,
                                        s(
                                          o.game !== void 0
                                            ? o.game.name
                                            : null,
                                        ),
                                        1,
                                      ),
                                    ]),
                                  ],
                                  4,
                                )
                              ),
                            ),
                            128,
                          ))
                        : g("", !0),
                    ]),
                    e(
                      "a",
                      {
                        class:
                          "inline-block text-center w-full text-white uppercase font-semibold bg-[#7289da] hover:bg-[#6279cb] px-4 py-2 rounded transition",
                        href:
                          ((l = t.discord) == null
                            ? void 0
                            : l.instant_invite) ?? "#",
                        target: "_blank",
                      },
                      "Join discord",
                      8,
                      L,
                    ),
                  ]),
                ]),
              ]),
            ]),
          ]),
        ]),
      ]),
      e("section", null, [
        e("div", E, [
          e("div", R, [
            e("div", W, [
              e("div", U, [
                e("div", q, [
                  e("div", K, [e("h1", M, s(t.fetched.server_count), 1), Q]),
                  e("div", X, [e("h1", Y, s(t.fetched.player_count), 1), Z]),
                ]),
                a(
                  i,
                  {
                    class:
                      "inline-block font-semibold text-yellow-500 hover:text-black uppercase hover:bg-yellow-500 border-2 border-yellow-500 rounded-lg px-4 py-2 mt-2 transition duration-300",
                    to: "/servers",
                  },
                  { default: d(() => [c("server list")]), _: 1 },
                ),
              ]),
            ]),
            ee,
          ]),
        ]),
      ]),
    ])
  );
}
const ae = p(y, [["render", te]]);
export { ae as default };
