// The appendix: what one minute couldn't fit, as slides after the pitch. This is the file to edit for
// the appendix's words. Every beat here is `extra`: not timed, and the run stops before the first one.
// Layouts are in js/appendix.js, styles in css/appendix.css. beats.js puts these between the close and
// the bottle spec, so the spec is section 6 and the take-home QR codes stay last.
//
//   section  the small yellow tag at the top of the slide
//   text     the headline; sub = the line under it

export const APPENDIX_BEATS = [
  { id: "ax-contents", kind: "ax-contents", extra: true, section: "After the pitch",
    text: "The rest of the story.", sub: "What one minute couldn't fit. Tap a section to jump to it.",
    contents: [
      ["Why RUNOFF", "The name, and the ones we passed on.", "ax-why"],
      ["Who it's for", "Rosa in Boyle Heights, Ethan in Silver Lake, Jayden in South LA.", "ax-people"],
      ["Every piece, up close", "Title, label, poster, TikTok, Instagram and the gold frames.", "ax-title"],
      ["Building trust", "Local hosts, daily test results, open plant tours, seven languages.", "ax-trust"],
      ["The rollout", "From World Water Day 2027 to Pure Water in 2032.", "ax-rollout"],
      ["The bottle", "Specs and every angle.", "spec"],
      ["Take it with you", "QR codes for the whole pitch and the bottle app.", "links"],
    ] },

  // ── 1 · The name ────────────────────────────────────────────
  { id: "ax-why", kind: "ax-why", extra: true, section: "1 · The name", text: "Why RUNOFF",
    sub: "The prompt offered Nasty Water, Sewer Water, Mud Water, or a name of our own. We made our own.",
    reasons: [
      ["It names the journey, not the toilet.", "Runoff is water that ran off something and kept going: a T. rex, the Nile, the LA River, and now you."],
      ["It's short, and it sounds like LA.", "One word, tagged like graffiti. It looks at home on a wall, a bus shelter and a bottle, and it sets up our close: \"You're already drinking a rerun.\""],
      ["It starts the conversation we want.", "People raise an eyebrow, and every bottle answers it the same way: here's where this drop has been, and here's today's test."],
    ],
    question: "Isn't runoff dirty?",
    answer: "That's the reaction we turn around. RUNOFF is purified recycled water, and every bottle links to that day's test results from the plant. The answer is never \"trust us\". It's \"scan it and see.\"" },

  { id: "ax-names", kind: "ax-names", extra: true, section: "1 · The name", text: "The names we passed on",
    names: [
      ["Rerun", "Our working name. Kind, but easy to forget. It lives on in our closing line."],
      ["Vintage", "\"Aged 4 billion years\" fits the art, but it leans upscale. This water is for every neighborhood."],
      ["Sewer Water", "The boldest, but it confirms the exact fear we need to remove."],
      ["Mud Water", "Friendlier, but it still says the water is dirty."],
      ["Relic", "Fits the museum idea, but sounds dusty in the wrong way."],
      ["Encore", "The same \"again\" idea, but it reads like a concert brand."],
      ["Always Here", "A good line, too soft for a name. We kept it as a line."],
    ],
    keeper: "The journey, in one word." },

  // ── 2 · Audience ────────────────────────────────────────────
  { id: "ax-people", kind: "ax-people", extra: true, section: "2 · Audience", text: "Who it's for",
    sub: "Three Angelenos from different ends of the city, including the one most likely to spread it.",
    people: [
      { name: "Rosa Martínez, 44", img: "assets/frames/museum.jpg",
        who: "Boyle Heights. Office manager, mother of three, bilingual.",
        today: "Buys five-gallon jugs. \"Toilet-to-tap\" sounds like one more thing done to her neighborhood.",
        wins: "Neighbors and her church drinking it first. Plain test results in Spanish, and a free taste.",
        reach: "Spanish-language TV and radio, La Opinión, church events, WhatsApp groups.",
        stop: "The Museum of Water at Mariachi Plaza, in Spanish." },
      { name: "Ethan Cho, 31", img: "assets/frames/river.jpg",
        who: "Silver Lake. UX designer, buys design-led brands, cares about climate.",
        today: "Likes recycled water in theory, but has never pictured drinking it.",
        wins: "Collectible framed bottles, and being early to something LA will talk about.",
        reach: "Instagram, LA Magazine, art and design events, specialty grocers.",
        stop: "The gold-framed puddle on the LA River, Frogtown." },
      { name: "Jayden Brooks, 19", img: "assets/frames/splash.jpg",
        who: "South LA. Community college, works part time, on TikTok every day.",
        today: "Drinks whatever is cheap and cold. Thinks museums are boring.",
        wins: "Art that surprises him, and a frame he can stand in for #FrameYourWater.",
        reach: "TikTok, Instagram Reels, campus events and Museum of Water stops.",
        stop: "The gold-framed splash pad in Leimert Park." },
    ] },

  // ── 3 · Every piece, up close ───────────────────────────────
  { id: "ax-title", kind: "ax-title", extra: true, section: "3 · Every piece · Title treatment",
    text: "RUNOFF, sprayed on like a tag",
    sub: "Chunky navy letters, sun-yellow highlights, a teal outline, and drips running off the bottom, because that's what water does. It sits across every label, poster and end card.",
    fonts: [
      ["Archivo Black", "Headlines", "display"],
      ["Permanent Marker", "Anything hand-written", "hand"],
      ["Inter", "Body text", "ui"],
    ],
    swatches: [
      ["Navy", "#153B59"], ["Teal", "#168C91"], ["Sun", "#F1C94B"], ["Cream", "#F3EFE5"], ["Gold foil", "Frames only"],
    ] },

  { id: "ax-label", kind: "ax-label", extra: true, section: "3 · Every piece · Label", text: "Every bottle is a frame",
    shots: [["front_a", "Edition A"], ["front_b", "Edition B"], ["back", "Back"]],
    points: [
      ["A small gallery frame", "Street art printed straight on clear recycled plastic, inside thin gold foil, so the water shows through."],
      ["Breaking the frame", "The wave rises out of the art and onto the cap. Water never stays put."],
      ["The back", "\"Where this drop has been\", ending on whoever holds it, and a QR code to that day's test."],
      ["Collect the series", "Eight eras, from Ice Age cave painting to a 2050 risograph. A new edition every season."],
      ["Everyone's history", "Cultural and Indigenous art is licensed or commissioned and shown with its context. Tongva pieces are made with Tongva community input."],
    ] },

  { id: "ax-poster", kind: "ax-poster", extra: true, section: "3 · Every piece · Print ad", text: "Then / Now posters",
    poster: "Different generations. Same water.",
    sub: "A bus-shelter poster split by a sweeping line: water's past on one side, the same neighborhood today on the other. Each neighborhood gets people who live there.",
    runs: "The LA Times, La Opinión, LA Magazine, Metro bus shelters, and billboards on Wilshire, Crenshaw and Cesar Chavez. Every poster carries a QR code to the day's water test." },

  { id: "ax-tiktok", kind: "ax-tiktok", extra: true, section: "3 · Every piece · Social ad 1 · TikTok",
    text: "One bottle, back through time",
    sub: "The bottle sits on a rock while time rewinds around it: LA tonight, the 1950s, the Gold Rush, the dinosaurs, the first rain. It ends on our line. Posted from @drinkrunoff.",
    end: "Every drop has been somewhere." },

  { id: "ax-instagram", kind: "ax-instagram", extra: true, section: "3 · Every piece · Social ad 2 · Instagram",
    text: "Nature did it first",
    sub: "A five-slide carousel on nature's own filters, painted on the same LA walls. It ends on our closing line.",
    caption: "Nature did it first. Swipe to see where your water's been 💧",
    slides: ["The sun lifts water and leaves the dirt behind.", "Rain soaks through soil, sand and rock.",
      "Mangrove roots strain salt out of seawater.", "Then we took notes: carbon, sand and fine membranes.",
      "You're already drinking a rerun."] },

  { id: "ax-frames", kind: "ax-frames", extra: true, section: "3 · Every piece · Guerrilla", text: "Gold frames across LA",
    sub: "Empty gold frames appear around everyday water, each with a museum placard. It's the same gold as the frame on every bottle, and every one runs with a city permit." },

  { id: "ax-museum", kind: "ax-museum", extra: true, section: "3 · Every piece · Guerrilla", text: "The pop-up Museum of Water",
    sub: "Every placard leads here. The last exhibit is a tasting station with that day's test results.",
    stops: ["Mariachi Plaza", "Grand Park", "Leimert Park", "College campuses"],
    points: [
      ["Hosted by neighbors", "Local leaders and partners run each stop, with plant engineers on hand to answer questions."],
      ["#FrameYourWater", "Visitors pose inside the frames and share it. That's how it reaches Jayden's feed."],
    ] },

  // ── 4 · Trust ───────────────────────────────────────────────
  { id: "ax-trust", kind: "ax-trust", extra: true, section: "4 · Trust", text: "Building trust",
    sub: "Communities with fresh memories of being let down by public agencies won't be won over by ads alone. So trust is built into every piece.",
    commitments: [
      ["Local messengers", "Neighborhood leaders, clergy, teachers and local creators front the ads and host the museum, not agency spokespeople."],
      ["Open data", "Every bottle and poster links to that day's test results. We never just say \"safe\"."],
      ["Open doors", "Free plant tours: see where the water is cleaned, and ask the people who clean it."],
      ["Your language", "The app already speaks seven: English, Spanish, Korean, Chinese, Tagalog, Vietnamese and Armenian."],
      ["Honest about limits", "Recycled water doesn't fix affordability or unequal infrastructure, and we won't claim it does."],
    ] },

  // ── 5 · Timeline ────────────────────────────────────────────
  { id: "ax-rollout", kind: "ax-rollout", extra: true, section: "5 · Timeline", text: "The rollout",
    sub: "Timed to the real plants: LADWP's recycling plant at the end of 2027, and MWD's Pure Water by 2032.",
    phases: [
      { name: "Tease", when: "Mar 22, 2027", note: "World Water Day",
        what: "Empty gold frames and placards appear around public water, with no logo. People start asking.",
        where: "MacArthur Park, Metro, the LA River, Grand Park, campuses" },
      { name: "Launch", when: "Late 2027", note: "LADWP's plant opens",
        what: "Posters, the TikTok and the carousel go live, the first bottles go on sale, and the museum opens.",
        where: "LA Times, La Opinión, LA Magazine, Metro, TikTok, Instagram" },
      { name: "Collect", when: "2028 to 2031", note: "One era at a time",
        what: "A new edition every season, the touring museum, and public plant tours.",
        where: "Grocery and corner stores, schools, churches, community events" },
      { name: "The Next Chapter", when: "2032", note: "MWD's Pure Water",
        what: "The last edition features Angelenos across the region, as RUNOFF moves from the bottle to the tap.",
        where: "Every channel, region-wide" },
    ] },
];
