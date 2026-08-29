# backend/app/services/simulator_templates.py
#
# Pre-classified incident templates for the simulator.
#
# These carry severity and risk_score with them on purpose: simulated
# incidents skip the real AI pipeline entirely, so nothing downstream would
# ever fill those fields in. A simulated incident arrives already classified.
#
# risk_score is 0.0-1.0, matching what the pipeline writes for real incidents.

# type -> list of (description template, severity, risk_score)
# {place} is substituted with the place name.
TEMPLATES = {
    "fire": [
        ("Smoke reported on an upper floor at {place}. Occupants are evacuating.", "high", 0.74),
        ("Working structure fire at {place}. Flames visible from the street.", "critical", 0.91),
        ("Small electrical fire reported in a service area at {place}.", "medium", 0.46),
    ],
    "medical": [
        ("Adult collapsed and unresponsive at {place}. Bystander CPR in progress.", "critical", 0.88),
        ("Caller reports chest pain and shortness of breath at {place}.", "high", 0.71),
        ("Minor injury from a fall reported at {place}. Patient is conscious.", "low", 0.21),
    ],
    "traffic": [
        ("Multi-vehicle collision blocking two lanes near {place}.", "high", 0.69),
        ("Vehicle versus pedestrian reported at {place}. Injuries reported.", "critical", 0.86),
        ("Stalled vehicle obstructing traffic near {place}.", "low", 0.18),
    ],
    "crime": [
        ("Armed robbery reported in progress at {place}.", "critical", 0.89),
        ("Break-in reported at {place}. Caller believes the premises are empty.", "high", 0.63),
        ("Report of shoplifting at {place}. Suspect left on foot.", "low", 0.24),
    ],
    "noise": [
        ("Repeated noise complaints about amplified music at {place}.", "low", 0.15),
        ("Large disorderly crowd gathering outside {place}.", "medium", 0.44),
    ],
    "infrastructure": [
        ("Water main break flooding the roadway at {place}.", "high", 0.66),
        ("Power outage affecting several blocks around {place}.", "medium", 0.49),
        ("Street lighting reported out along the approach to {place}.", "low", 0.12),
    ],
    "other": [
        ("Unattended package reported at {place}. Area cordoned as a precaution.", "medium", 0.52),
        ("Caller reports an unusual smell near {place}. Origin unknown.", "low", 0.23),
    ],
}

# Places list a type the templates do not cover — fall back rather than crash.
FALLBACK_TYPE = "other"
