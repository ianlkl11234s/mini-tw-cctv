# Mini CCTV TW

**Pick road cameras on a map of Taiwan and watch several of them side by side.**

Click a camera to add it to your "camera wall". The wall holds up to 12 cameras. The interface is in Chinese only.

**English** · [繁體中文](README.zh-TW.md) · [Report a problem](https://github.com/ianlkl11234s/mini-tw-cctv/issues)

This is a small experiment, and it has no public website. It started from the road camera layer in [Mini Taiwan Pulse](https://mini-taiwan-pulse.itsmigu.com/?lang=en) ([code](https://github.com/ianlkl11234s/mini-taiwan-pulse)). To look at road cameras online, go there.

## What you can do

- **Find cameras**: about 6,100 of them, on freeways, provincial highways and city roads.
- **Filter**: show or hide each of the three road types.
- **Pin cameras**: add them to the wall one at a time.
- **Follow a road**: pick one camera, and fill the wall with its neighbors on the same road.
- **Look closer**: enlarge a camera to see its live picture.
- **Change the map**: choose between a night style, a dark style and a street map.

## Before you use it

- **Not every tile shows a picture.** About 2,500 cameras offer still pictures, which refresh every 10 seconds. For the others, enlarge the tile.
- **Some cameras don't work here.** The owner may block embedding, or the address may not be reachable from outside. You can try opening the stream in a new tab.
- **The camera list can be out of date.** It is a file stored in this repository, and nothing updates it automatically.

Don't use this app to make driving or safety decisions.

## Where the data comes from

| Data | Source |
|---|---|
| Camera locations and stream addresses | TDX, the transport data service of Taiwan's Ministry of Transportation and Communications |
| Pictures and video | Loaded directly from each camera owner's server |
| Base map | Mapbox |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or later and a free [Mapbox](https://account.mapbox.com/) access token (a key for loading the map). **Without a token, you won't see the map or be able to pick cameras.**

```bash
git clone --depth 1 https://github.com/ianlkl11234s/mini-tw-cctv.git
cd mini-tw-cctv
npm ci
cp .env.example .env
npm run dev
```

Before `npm run dev`, put your token in `.env` as `VITE_MAPBOX_TOKEN`. Then open http://localhost:3722.

Built with React, TypeScript, Vite and Mapbox GL JS. For the design and file layout, see the [technical guide](docs/TECHNICAL.md) and the [product spec](SPEC.md) (both in Chinese).

## License

This repository doesn't have a license yet. You can read the code, but please [ask first](https://github.com/ianlkl11234s/mini-tw-cctv/issues) if you want to reuse it.

---

A personal project by Migu. Say hello on [Threads](https://www.threads.com/@ianlkl1314).
