# backend/app/services/place_catalog.py
#
# Loads the Kestrel Bay place catalogue once, for everything that needs it:
# the /places endpoint serves it, and the simulator draws from it. Keeping a
# single loader means the two can never disagree about what places exist.

import json
from pathlib import Path

# Resolved from this file rather than the working directory. Render starts
# uvicorn with a different cwd than a local `python -m app.main`, so a relative
# path would work in one and raise FileNotFoundError in the other.
PLACES_PATH = Path(__file__).resolve().parent.parent / "data" / "places.json"

# Read once at import. The catalogue is static, so re-reading per request would
# be pure I/O for no benefit. A missing or malformed file fails at startup,
# which is the honest outcome: neither the map nor the simulator works without it.
with PLACES_PATH.open(encoding="utf-8") as handle:
    PLACES_DOCUMENT = json.load(handle)

PLACES = PLACES_DOCUMENT["places"]
