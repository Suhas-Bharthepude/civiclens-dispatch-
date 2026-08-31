"""The place catalogue served to the map and the incident picker."""

from app.services.place_catalog import PLACES


def test_places_returns_the_whole_document(client):
    """The endpoint serves the document, not just the list: a place's x/y is
    meaningless to the client without the space it is expressed in."""
    response = client.get("/places")
    assert response.status_code == 200

    body = response.json()
    assert set(body) >= {"world", "coordinate_space", "places"}
    assert body["world"] == "Kestrel Bay"
    assert body["coordinate_space"] == {"width": 1600, "height": 1000, "origin": "top-left"}


def test_places_are_complete_and_well_formed(client):
    body = client.get("/places").json()
    places = body["places"]
    assert len(places) == 50

    for place in places:
        assert set(place) >= {"id", "name", "district", "kind", "x", "y", "types"}
        # Coordinates have to fall inside the space the map is drawn in, or the
        # marker lands off-canvas.
        assert 0 <= place["x"] <= body["coordinate_space"]["width"]
        assert 0 <= place["y"] <= body["coordinate_space"]["height"]
        assert place["types"], f"{place['name']} has no incident types"


def test_place_names_carry_no_em_dashes():
    """Incidents join to places by name. An em dash on one side and a hyphen on
    the other is a silent miss, so the punctuation was normalised — this keeps
    it that way."""
    assert [p["name"] for p in PLACES if "—" in p["name"]] == []
