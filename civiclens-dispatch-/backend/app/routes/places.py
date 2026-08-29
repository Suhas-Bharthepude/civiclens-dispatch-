# backend/app/routes/places.py
#
# Serves the Kestrel Bay place catalogue that the map and the incident picker
# read from. Endpoint: GET /places

from fastapi import APIRouter

from app.services.place_catalog import PLACES_DOCUMENT

router = APIRouter(tags=["places"])


@router.get("/places")
async def list_places():
    """Return the whole place catalogue: world, coordinate_space and places.

    coordinate_space ships with the places because the client needs both to
    position anything: the x/y on each place are meaningless without the
    width, height and origin they are expressed in. Those coordinates match
    the incidents table's map_x and map_y — they are not latitude/longitude.
    """
    return PLACES_DOCUMENT
