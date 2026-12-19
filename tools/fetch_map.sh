#!/bin/sh
# Downloads raw OpenStreetMap data for the Brushy Creek area (Lake Park to Great Oaks / Community Center).
cd "$(dirname "$0")/raw" || exit 1
Q='[out:json][timeout:120][bbox:30.487,-97.790,30.530,-97.712];(way[highway];way[building];way[natural~"water|wood|scrub|sand|beach"];way[waterway];way[leisure];way[landuse];way[amenity];way[golf];way[man_made~"pier|bridge"];way[tourism];relation[natural=water];relation[leisure=park];node[natural=tree];node[leisure];node[amenity];node[playground];way[playground];node[historic];way[historic];node[memorial];node[artwork_type];node[man_made];node[natural~"tree|rock|spring|peak|cave_entrance"];node[tourism];node[highway~"stop|crossing|traffic_signals"];);out geom;'
curl -s -m 300 -A "brushy-creek-adventures-mapbuild/0.1" --data-urlencode "data=$Q" https://overpass-api.de/api/interpreter -o osm.json && ls -la osm.json
