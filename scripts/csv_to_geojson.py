#!/usr/bin/env python3
"""Convert an ArcGIS/Survey123 CSV export into the local public GeoJSON snapshot."""

import argparse
import csv
import json
from pathlib import Path


PUBLIC_FIELDS = (
    "place_name",
    "untitled_question_2",
    "untitled_question_3",
    "untitled_question_6",
    "walk_comfort_1_very_uncomfortab",
    "untitled_question_11",
    "CreationDate",
)

LAT_CANDIDATES = ("latitude", "Latitude", "lat", "LAT", "y", "Y", "POINT_Y")
LON_CANDIDATES = ("longitude", "Longitude", "lon", "lng", "LON", "x", "X", "POINT_X")


def pick_column(fieldnames, requested, candidates, label):
    if requested:
        if requested not in fieldnames:
            raise SystemExit(f"{label} column {requested!r} is not in the CSV")
        return requested
    for name in candidates:
        if name in fieldnames:
            return name
    raise SystemExit(
        f"Could not identify the {label} column. Re-run with --{label} COLUMN_NAME."
    )


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("csv_file", type=Path)
    parser.add_argument("--lat", help="Latitude column name")
    parser.add_argument("--lon", help="Longitude column name")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "data" / "reports.json",
    )
    args = parser.parse_args()

    with args.csv_file.open("r", encoding="utf-8-sig", newline="") as source:
        reader = csv.DictReader(source)
        if not reader.fieldnames:
            raise SystemExit("The CSV has no header row")
        lat_column = pick_column(reader.fieldnames, args.lat, LAT_CANDIDATES, "lat")
        lon_column = pick_column(reader.fieldnames, args.lon, LON_CANDIDATES, "lon")

        features = []
        for number, row in enumerate(reader, start=2):
            try:
                latitude = float(row[lat_column])
                longitude = float(row[lon_column])
            except (TypeError, ValueError):
                print(f"Skipping row {number}: invalid coordinates")
                continue

            properties = {field: row.get(field) or None for field in PUBLIC_FIELDS}
            features.append(
                {
                    "type": "Feature",
                    "geometry": {"type": "Point", "coordinates": [longitude, latitude]},
                    "properties": properties,
                }
            )

    collection = {"type": "FeatureCollection", "features": features}
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(collection, indent=2), encoding="utf-8")
    print(f"Wrote {len(features)} records to {args.output}")


if __name__ == "__main__":
    main()
