# Hatchling prototype

A cozy-game direction for Astral Bloom. Two birth moments become two stars, the stars meet and become an egg, and the egg hatches a small creature that lives in a round, twelve-room home.

- **The home is the whole synastry.** Each room is a whole-sign house. Both people's planets are furniture (a sunny lamp, a moon nightlight, a flower pot, a little woodstove and so on), placed by the floor owner's houses. The strongest aspects are threads between them: fairy lights for trines and sextiles, a ribbon for conjunctions, a tangle of yarn for squares, a taut string for oppositions. Each person has their own floor.
- **The creature is the bond.** Its colours come from each person's dominant element, its ears from the Venus signs, its markings from the Moons, its tail from Mars contacts, and its quirks from the three strongest aspects. It wanders the home and keeps returning to the strongest thread.
- **Show the chart** turns the cozy view into the labelled wheel.

Charts use real planetary positions from astronomy-engine, the browser's own time-zone data for historical daylight saving, and whole-sign houses. Without a birth time, the Sun's sign stands in as the first house. Everything runs on the device; nothing is sent anywhere.

Vendored libraries: three.js 0.149.0 and astronomy-engine 2.1.19, both MIT licensed. `GLTFLoader-0.149.0.js` is the glTF loader from the same three.js release (`examples/jsm/loaders/GLTFLoader.js`), unchanged except that it reads its imports from the global `THREE` and registers itself as `THREE.GLTFLoader`, so the world page can load it with a plain script tag.
