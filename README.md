# Hantao Zhang · 张涵韬

Personal academic website for [Hantao Zhang](https://hantaozhang.com), a researcher at the Gatsby Computational Neuroscience Unit, UCL.

The site uses plain HTML, CSS, and JavaScript with no build step: edit the files and push to `main`. GitHub Pages serves the result. The homepage has no external dependencies; the Gems page uses Leaflet and OpenStreetMap.

## Gems

`gems.html` is a buildless Leaflet map beneath the site header and Gems title. It reuses the
site's colours and typography, with page-specific styles in `places.css` and
behaviour in `places.js`. Leaflet 1.9.4 loads from a pinned CDN URL; map tiles come
from OpenStreetMap. No API key, package installation, or backend is needed.

`places.html` redirects to `gems.html` so older bookmarks and cached Home-page
links continue to work. All current navigation links use `gems.html`.

Edit `places.json` to maintain the collection, which currently contains 31 London
Gems. Each entry has a unique `id`, `name`, full address in `location`, `category`,
and `coordinates` in **latitude, longitude** order. An optional `note` can hold
your own memory or recommendation; the current entries contain no invented
personal notes. An optional HTTPS `website` adds a Details link in the popup.
For example:

```json
{
  "id": "your-place",
  "name": "Your place name",
  "location": "Street address, London, Postcode",
  "category": "restaurant",
  "coordinates": [51.5, -0.1],
  "note": "What you liked and why you would return."
}
```

Categories control the small SVG icons and colours on the map:

| Category | Icon | Meaning |
| --- | --- | --- |
| `restaurant` | Cutlery | Restaurants |
| `cafe` | Cup | Coffee and brunch |
| `shop` | Shirt | Fashion and lifestyle |
| `jewellery` | Ring | Jewellery |
| `sport` | Dumbbell | Sport |
| `market` | Basket | Food markets |
| `gallery` | Artist's palette | Art and galleries |

Hover over or focus a pin to see its name and category; select it for its address,
directions, and details. Selecting a pin zooms in to make nearby Gems easier to
explore. Trackpad scrolling and pinch gestures zoom the map in and out, with
fractional zoom steps. Safari on Mac uses its native gesture events; mobile touch
gestures use Leaflet's built-in handling. A compact Filters button inside the map
opens category choices. Select one or more categories to combine them; All Gems
restores the full collection. Filters preserve the current map position and zoom.
Both pages share the same header entries: Home, Gems, Email, and Google Scholar,
with the current page highlighted. No place list or extra page sections are shown.

Each entry records `sources`, `coordinatesSource`, and `verifiedOn` so its name,
address, and pin position can be checked again. Sources include venue websites,
local estate directories, OpenStreetMap, and Food Standards Agency records.
Coordinates taken from address records identify the building rather than a
specific indoor unit or court. The Great Frog uses the user-confirmed Soho branch
at 10 Ganton Street; YiQi Lah! uses 18 Newport Court, distinct from YiQi on Lisle
Street. “Screen Test” is recorded as SCRT on Redchurch Street. Progress Running
Club uses its current address at 98 Commercial Street, as listed on its own site
and in the Truman Brewery directory, rather than a generic Brick Lane address.

Keep commas between entries and omit a trailing comma after the last entry. Notes
are displayed as text, so HTML is not needed. An empty array displays a map without
pins. If adding a temporary example, set `sample` to `true` to label its popup.

For local preview, run `python3 -m http.server 8000` from this directory and open
`http://localhost:8000/gems.html`. Use an HTTP server rather than opening the HTML
file directly, because the page fetches its JSON data. OpenStreetMap attribution must stay visible;
its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/)
applies. Tile provider settings are at the top of `places.js`.

Contains Food Standards Agency data © Crown copyright and database right 2026,
available under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/).
