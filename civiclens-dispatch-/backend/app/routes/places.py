# backend/app/routes/places.py
#
# Serves the Kestrel Bay place catalogue that the map and the incident picker
# read from. Endpoint: GET /places

import json
from pathlib import Path

from fastapi import APIRouter

router = APIRouter(tags=["places"])

# Resolved from this file rather than the working directory. Render starts
# uvicorn with a different cwd than a local `python -m app.main`, so a relative
# path would work in one and raise FileNotFoundError in the other.
PLACES_PATH = Path(__file__).resolve().parent.parent / "data" / "places.json"

# Read once at import. The catalogue is static, so re-reading per request would
# be pure I/O for no benefit. A missing or malformed file fails at startup,
# which is the honest outcome: the map cannot work without it.
with PLACES_PATH.open(encoding="utf-8") as handle:
    PLACES_DOCUMENT = json.load(handle)


@router.get("/places")
async def list_places():
    """Return the whole place catalogue: world, coordinate_space and places.

    coordinate_space ships with the places because the client needs both to
    position anything: the x/y on each place are meaningless without the
    width, height and origin they are expressed in. Those coordinates match
    the incidents table's map_x and map_y — they are not latitude/longitude.
    """
    return PLACES_DOCUMENT
