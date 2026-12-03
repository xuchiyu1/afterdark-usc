# AfterDark USC Results Map

A small public-facing Web GIS app for SSCI 591 Project 5. The summit-safe build reads a local GeoJSON snapshot of Survey123 observations and displays them on a responsive Leaflet map. Leaflet and the schematic USC context map are bundled locally, so the demonstration does not depend on ArcGIS, OpenStreetMap tiles, or a CDN at runtime.

## User-visible improvement over Project 4

- Live results map rather than a submission form only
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

The app reads `data/reports.json`. It must be a GeoJSON FeatureCollection using the verified Survey123 fields. An empty valid file is included until the six real records are exported.

To convert an ArcGIS CSV export:

```bash
python3 scripts/csv_to_geojson.py path/to/export.csv
```

The converter writes only the public-facing fields used by the interface. Creator/editor account fields, object identifiers, GlobalIDs, and attachment metadata are not copied.

## Deployment target

AWS Amplify Hosting, connected to a GitHub repository containing these static files.

## Project 5 submission still needed

- Public live URL with no sign-in
- Public GitHub repository URL
- Phone/cellular test and second-person test
- One visible fix based on testing
- AWS usage/limit screenshot and budget alert
- One-page Cloud Card PDF (300–500 words plus screenshots)
