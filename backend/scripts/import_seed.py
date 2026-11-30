import argparse
import json
from pathlib import Path
from datetime import date


CATEGORY_MAPPING = {
    "research internship": "internship",
    "internship": "internship",
    "international internship": "internship",

    "scholarship": "scholarship",

    "award": "award",
    "recognition": "award",

    "competition": "competition",
    "hackathon": "hackathon",

    "conference support": "conference",
    "conference": "conference",
    "conference session": "conference",

    "workshop series": "workshop",
    "workshop": "workshop",
    "seminar": "seminar",
    "info session": "seminar",

    "career event": "career",

    "mentorship program": "mentorship",

    "research directory": "research",
    "research opportunity": "research",
    "research advising": "research",

    "course / program": "program",
    "innovation program": "program",
    "capstone program": "program",
    "accelerator": "program",
    "leadership program": "leadership",

    "student project showcase": "showcase",

    "makerspace": "makerspace",
}


def normalize_terms(values):
    """Normalize terms similarly to the database trigger."""

    if not isinstance(values, list):
        return []

    normalized = set()

    for value in values:
        if isinstance(value, str):
            term = value.strip().lower()

            if term:
                normalized.add(term)

    return sorted(normalized)


def map_category(raw_type):
    if not isinstance(raw_type, str):
        return None

    return CATEGORY_MAPPING.get(raw_type.strip().lower())


def is_valid_date(value):
    if not isinstance(value, str):
        return False

    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def map_record(item):
    """Create a provisional record using the actual SQL column names."""

    raw_type = item.get("type")
    category = map_category(raw_type)

    tags = normalize_terms(item.get("topics", []))

    if item.get("women_focused") is True:
        tags = sorted(set(tags + ["women-focused"]))

    if item.get("robotics_hardware") is True:
        tags = sorted(set(tags + ["robotics-hardware"]))

    source_reviewed = item.get("source_reviewed")

    last_updated = (
        source_reviewed
        if is_valid_date(source_reviewed)
        else None
    )

    mapped = {
        "id": item.get("id"),
        "content_kind": "opportunity",
        "category": category,
        "title": item.get("title"),
        "description": None,
        "organization": item.get("organizer"),
        "url": item.get("url"),
        "source": None,
        "last_updated": last_updated,

        "tags": tags,
        "relevant_majors": [],

        # Conservative eligibility mapping.
        # Raw eligibility is preserved separately.
        "eligibility": [],
        "eligibility_status": "unknown",
        "eligible_majors": [],
        "eligible_years": [],
        "experience_levels": [],

        "location_mode": "unknown",
        "location": None,

        "schedule_precision": "unknown",
        "start_date": None,
        "end_date": None,
        "starts_at": None,
        "ends_at": None,
        "timezone": None,
        "recurrence": None,

        # Conservative deadline mapping.
        "deadline_status": "unknown",
        "deadline_date": None,
        "deadline_at": None,
        "deadline_timezone": None,

        # Retained for review, not database columns.
        "editorial_metadata": {
            "raw_type": raw_type,
            "raw_eligibility": item.get("eligibility"),
            "eligibility_review": item.get("eligibility_review"),
            "source_reviewed": source_reviewed,
            "publication_status": item.get("publication_status"),
            "original_publication_status": item.get(
                "original_publication_status"
            ),
            "editorial_notes": item.get("editorial_notes"),
            "event_date_raw": item.get("event_date_raw"),
            "deadline_raw": item.get("deadline_raw"),
            "availability": item.get("availability"),
            "women_focused": item.get("women_focused"),
            "robotics_hardware": item.get("robotics_hardware"),
        },
    }

    return mapped


def validate_mapped_record(record):
    """Check mapped data against important SQL constraints."""

    issues = []

    required_fields = [
        "id",
        "content_kind",
        "category",
        "title",
        "description",
        "url",
        "source",
        "last_updated",
    ]

    for field in required_fields:
        value = record.get(field)

        if value is None or (
            isinstance(value, str) and not value.strip()
        ):
            issues.append(f"Missing required field: {field}")

    # Content kind constraint
    allowed_content_kinds = {
        "opportunity",
        "event",
        "program",
        "resource",
    }

    if record.get("content_kind") not in allowed_content_kinds:
        issues.append("Invalid content_kind")

    # Category constraint
    if not isinstance(record.get("category"), str) or not record["category"].strip():
        issues.append("Invalid category")

    # URL constraint
    url = record.get("url")

    if not isinstance(url, str) or not url.startswith(
        ("http://", "https://")
    ):
        issues.append("Invalid URL")

    # Date validation
    if record.get("last_updated") is not None:
        if not is_valid_date(record["last_updated"]):
            issues.append("Invalid last_updated date")

    # Arrays must be lists and cannot contain nulls.
    array_fields = [
        "tags",
        "relevant_majors",
        "eligibility",
        "eligible_majors",
        "eligible_years",
        "experience_levels",
    ]

    for field in array_fields:
        value = record.get(field)

        if not isinstance(value, list):
            issues.append(f"{field} must be a list")
        elif any(item is None for item in value):
            issues.append(f"{field} cannot contain null values")

    # Eligibility consistency
    eligibility_status = record.get("eligibility_status")

    if eligibility_status == "restricted":
        eligibility_items = (
            len(record.get("eligibility", []))
            + len(record.get("eligible_majors", []))
            + len(record.get("eligible_years", []))
            + len(record.get("experience_levels", []))
        )

        if eligibility_items == 0:
            issues.append(
                "Restricted eligibility requires structured eligibility data"
            )

    elif eligibility_status in {"unknown", "unrestricted"}:
        eligibility_items = (
            len(record.get("eligibility", []))
            + len(record.get("eligible_majors", []))
            + len(record.get("eligible_years", []))
            + len(record.get("experience_levels", []))
        )

        if eligibility_items != 0:
            issues.append(
                "Unknown/unrestricted eligibility requires empty structured fields"
            )

    else:
        issues.append("Invalid eligibility_status")

    # Eligible years
    valid_years = {1, 2, 3, 4}

    if not all(
        isinstance(year, int) and year in valid_years
        for year in record.get("eligible_years", [])
    ):
        issues.append("Invalid eligible_years")

    # Experience levels
    valid_levels = {"beginner", "intermediate", "advanced"}

    if not all(
        level in valid_levels
        for level in record.get("experience_levels", [])
    ):
        issues.append("Invalid experience_levels")

    # Schedule consistency
    precision = record.get("schedule_precision")

    if precision == "unknown":
        schedule_fields = [
            "start_date",
            "end_date",
            "starts_at",
            "ends_at",
            "timezone",
        ]

        if any(record.get(field) is not None for field in schedule_fields):
            issues.append(
                "Unknown schedule precision requires empty schedule fields"
            )

    elif precision == "date":
        if record.get("start_date") is None:
            issues.append("Date schedule requires start_date")

        if record.get("timezone") is None:
            issues.append("Date schedule requires timezone")

        if record.get("starts_at") is not None or record.get("ends_at") is not None:
            issues.append("Date schedule cannot contain timestamps")

    elif precision == "time":
        if record.get("starts_at") is None:
            issues.append("Time schedule requires starts_at")

        if record.get("timezone") is None:
            issues.append("Time schedule requires timezone")

        if record.get("start_date") is not None or record.get("end_date") is not None:
            issues.append("Time schedule cannot contain date fields")

    elif precision == "not-applicable":
        if record.get("content_kind") != "resource":
            issues.append(
                "not-applicable schedule is only allowed for resources"
            )

    else:
        issues.append("Invalid schedule_precision")

    # Deadline consistency
    deadline_status = record.get("deadline_status")

    if deadline_status == "fixed":
        has_date = record.get("deadline_date") is not None
        has_timestamp = record.get("deadline_at") is not None

        if has_date == has_timestamp:
            issues.append(
                "Fixed deadline requires exactly one of deadline_date or deadline_at"
            )

        if not record.get("deadline_timezone"):
            issues.append("Fixed deadline requires deadline_timezone")

    elif deadline_status in {"unknown", "rolling", "none"}:
        if (
            record.get("deadline_date") is not None
            or record.get("deadline_at") is not None
            or record.get("deadline_timezone") is not None
        ):
            issues.append(
                "Non-fixed deadline must not contain date, timestamp or timezone"
            )

    else:
        issues.append("Invalid deadline_status")

    # Event schedule constraint
    if (
        record.get("content_kind") == "event"
        and precision not in {"date", "time"}
    ):
        issues.append("Events must have date or time schedule")

    # Resource constraints
    if record.get("content_kind") == "resource":
        if (
            precision != "not-applicable"
            or deadline_status != "none"
            or record.get("location_mode") != "not-applicable"
            or record.get("location") is not None
        ):
            issues.append("Resource constraints not satisfied")

    # Organization constraint
    if record.get("content_kind") != "resource":
        if not record.get("organization"):
            issues.append("Organization is required")

    return issues


def run_dry_run(input_path):
    input_path = Path(input_path)

    if not input_path.exists():
        raise FileNotFoundError(f"File not found: {input_path}")

    with input_path.open("r", encoding="utf-8") as file:
        data = json.load(file)

    if not isinstance(data, dict):
        raise ValueError("Expected JSON root to be an object")

    opportunities = data.get("opportunities")

    if not isinstance(opportunities, list):
        raise ValueError("Expected 'opportunities' to be a list")

    accepted = []
    rejected = []

    for item in opportunities:

        if not isinstance(item, dict):
            rejected.append({
                "id": "<invalid record>",
                "issues": ["Record is not a JSON object"],
            })
            continue

        mapped = map_record(item)
        issues = validate_mapped_record(mapped)

        if issues:
            rejected.append({
                "id": mapped.get("id"),
                "title": mapped.get("title"),
                "issues": issues,
                "mapped_preview": mapped,
            })
        else:
            accepted.append(mapped)

    return accepted, rejected


def main():
    parser = argparse.ArgumentParser(
        description="Schema-aware WIT-Hub seed dry-run importer"
    )

    parser.add_argument("input", help="Input JSON file")

    parser.add_argument(
        "--output",
        default="content/seed/import_preview.json",
    )

    parser.add_argument(
        "--rejections",
        default="content/seed/import_rejections.json",
    )

    args = parser.parse_args()

    accepted, rejected = run_dry_run(args.input)

    preview = {
        "mode": "DRY RUN — NO DATABASE WRITES",
        "total_records": len(accepted) + len(rejected),
        "accepted_records": len(accepted),
        "rejected_records": len(rejected),
        "records": accepted,
    }

    rejection_report = {
        "mode": "DRY RUN — NO DATABASE WRITES",
        "rejected_records": len(rejected),
        "rejections": rejected,
    }

    output_path = Path(args.output)
    rejection_path = Path(args.rejections)

    output_path.parent.mkdir(parents=True, exist_ok=True)
    rejection_path.parent.mkdir(parents=True, exist_ok=True)

    with output_path.open("w", encoding="utf-8") as file:
        json.dump(preview, file, indent=2, ensure_ascii=False)

    with rejection_path.open("w", encoding="utf-8") as file:
        json.dump(rejection_report, file, indent=2, ensure_ascii=False)

    print("\n========== SCHEMA-AWARE DRY RUN ==========")
    print(f"Total records: {preview['total_records']}")
    print(f"Accepted: {preview['accepted_records']}")
    print(f"Rejected: {preview['rejected_records']}")
    print("Database writes: NONE")
    print(f"Preview saved to: {output_path}")
    print(f"Rejections saved to: {rejection_path}")
    print("==========================================")

    for record in rejected:
        print(f"\n[REJECTED] {record.get('id')} - {record.get('title')}")

        for issue in record["issues"]:
            print(f"  - {issue}")


if __name__ == "__main__":
    main()