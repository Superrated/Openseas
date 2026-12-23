# The islands from afar

`js/islands/far-baked.js` holds every island as you see it beyond a few hundred metres: the real island, simplified. Make it again after any change to
`js/islands/lab-islands.js` or to the islands of the chart:

    bash tests/prep.sh && bash tools/far-bake/bake.sh

It needs Node with Playwright (as the tests do), g++ and Python with numpy, and takes about a minute. An island that no longer matches its signature (`FAR_SIG`) falls back to the old
procedural stand-in (`far-island-mesh.js`), so nothing breaks if you forget; it only looks different from afar.
