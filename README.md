# AfterDark USC Results Map

A small public-facing Web GIS app for SSCI 591 Project 5. The summit-safe build reads a local GeoJSON snapshot of Survey123 observations and displays them on a responsive Leaflet map. Leaflet and the schematic USC context map are bundled locally, so the demonstration does not depend on ArcGIS, OpenStreetMap tiles, or a CDN at runtime.

Live app: https://afterdark-usc.amplify.app/

Source: https://github.com/xuchiyu1/afterdark-usc

## User-visible improvement over Project 4

- Results map rather than a submission form only
- Filters for food availability, place type, and minimum walk-comfort score
- Responsive layout for phone testing
- Direct link back to the Survey123 form

## Run locally

From this folder, start any static web server. For example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Local data

The app reads `data/reports.json`: six actual Survey123 observations recorded October 30 through November 4, 2026, exported December 2, 2026. These are historical observations, not current business hours or verified safety ratings. New submissions require a reviewed export and redeployment. Coordinates and spellings are preserved from the submissions; location accuracy has not been independently verified.

To convert an ArcGIS CSV export:

```bash
python3 scripts/csv_to_geojson.py path/to/export.csv
```

The converter writes only the public-facing fields used by the interface. Creator/editor account fields, object identifiers, GlobalIDs, and attachment metadata are not copied.

## Deployment target

AWS Amplify Basic, deployed by uploading a static ZIP. The GitHub repository is the public source archive; pushes do not automatically update this deployment. To update the live site, make a new ZIP with index.html at the root and upload a new deployment in Amplify. No build, database, authentication backend, secrets or environment variables are required.

## Credits

Built by Chiyu Xu for SSCI 591. Codex assisted with implementation, data export, verification, and deployment documentation. Mapping library: Leaflet 1.9.4, BSD-2-Clause; see the bundled license. Local schematic context map was prepared for this student prototype and is not a navigation basemap.

## Verification

On December 2, 2026, a fresh unauthenticated browser loaded all seven application resources with HTTP 200. Checks passed for all six observations, food/type filters, reset, popups and a 390px layout with no horizontal overflow or page errors. All runtime external service requests were blocked during the check. On December 3, Chiyu confirmed that a physical phone using cellular data and a classmate both opened the live app successfully and saw all six records. This manual result was reported by Chiyu, separately from automated viewport checks.

The test pass also led to a clearer one-line comfort filter label. Snapshot dates and manual refresh behavior are visible on the page. The Basic plan is $0/month with 100 GB transfer and 1M requests, after which delivery pauses. No paid upgrade was selected. An account budget alert was created before deployment; its recipient email must be verified in AWS.
