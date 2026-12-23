#!/bin/sh
# Serve o site em http://localhost:8099 (algumas cenas precisam de http, não de file://)
cd "$(dirname "$0")/../dist" && exec python3 -m http.server 8099 --bind 127.0.0.1
