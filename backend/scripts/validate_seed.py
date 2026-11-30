
#!/usr/bin/env python3

"""
Validate Jiyeong's draft opportunity seed data before database import.

This script does NOT write to PostgreSQL.
It validates raw JSON, applies provisional mapping rules,
and generates a validation report.
"""

import argparse
import json
import sys
from pathlib import Path
from datetime import date


# ==========================================
# 1. PROVISIONAL CATEGORY MAPPING
# ==========================================

CATEGORY_MAPPING = {
    # Internship
    "research internship": "internship",
    "internship": "internship",
    "international internship": "internship",

    # Scholarships
    "scholarship": "scholarship",

    # Awards and recognition
    "award": "award",
    "recognition": "award",

    # Competitions
    "competition": "competition",
    "hackathon": "hackathon",

    # Conference
    "conference support": "conference",
    "conference": "conference",
    "conference session": "conference",

    # Workshop and learning events
    "workshop series": "workshop",
    "workshop": "workshop",
    "seminar": "seminar",
    "info session": "seminar",

    # Career
    "career event": "career",

    # Mentorship
    "mentorship program": "mentorship",

    # Research
    "research directory": "research",
    "research opportunity": "research",
    "research advising": "research",

    # Programs
    "course / program": "program",
    "innovation program": "program",
    "capstone program": "program",
    "accelerator": "program",
    "leadership program": "leadership",

    # Project showcase
    "student project showcase": "showcase",

    # Other
    "makerspace": "makerspace",
}


# ==========================================
# 2. BASIC VALIDATION CONFIGURATION
# ==========================================

REQUIRED_FIELDS = [
    "id",
    "title",
    "type",
    "organizer",
    "url",
]

VALID_DEADLINE_STATUSES = {
    "fixed",
    "rolling",
    "none",
    "unknown",
}

VALID_ELIGIBILITY_STATUSES = {
    "restricted",
    "unrestricted",
    "unknown",
}


# ==========================================
# 3. HELPER FUNCTIONS
# ==========================================

def is_valid_date(value):
    """Check whether a value is a valid ISO date."""

    if not isinstance(value, str):
        return False

    try:
        date.fromisoformat(value)
        return True
    except ValueError:
        return False


def normalize_category(raw_type):
    """Map a source type to our provisional category taxonomy."""

    if not isinstance(raw_type, str):
        return None

    return CATEGORY_MAPPING.get(raw_type.strip().lower())


def add_issue(record, severity, message):
    """Append an issue to a record's validation results."""

    record["issues"].append({
        "severity": severity,
        "message": message,
    })


# ==========================================
# 4. VALIDATE INDIVIDUAL RECORD
# ==========================================

def validate_record(item, seen_ids):

    result = {
        "id": item.get("id", "<missing id>"),
        "title": item.get("title", "<missing title>"),
        "issues": [],
        "mapped_category": None,
    }

    # ---------- Required fields ----------

    for field in REQUIRED_FIELDS:

        if field not in item or item[field] is None:
            add_issue(
                result,
                "error",
                f"Missing required field: {field}"
            )

        elif isinstance(item[field], str) and not item[field].strip():
            add_issue(
                result,
                "error",
                f"Required field is empty: {field}"
            )

    # ---------- ID validation ----------

    record_id = item.get("id")

    if record_id is not None:

        if record_id in seen_ids:
            add_issue(
                result,
                "error",
                f"Duplicate ID: {record_id}"
            )

        seen_ids.add(record_id)

    # ---------- Category mapping ----------

    raw_type = item.get("type")
    mapped_category = normalize_category(raw_type)

    result["mapped_category"] = mapped_category

    if raw_type and mapped_category is None:
        add_issue(
            result,
            "error",
            f"Unknown category mapping: {raw_type}"
        )

    # ---------- URL validation ----------

    url = item.get("url")

    if url and isinstance(url, str):

        if not url.startswith(("http://", "https://")):
            add_issue(
                result,
                "warning",
                "URL does not start with http:// or https://"
            )

    # ---------- Deadline validation ----------

    deadline = item.get("deadline")

    if deadline:

        if not is_valid_date(deadline):
            add_issue(
                result,
                "warning",
                f"Deadline is not a valid ISO date: {deadline}"
            )

    # ---------- Eligibility validation ----------

    eligibility = item.get("eligibility")

    if eligibility is not None and not isinstance(eligibility, str):
        add_issue(
            result,
            "warning",
            "Eligibility should be a string"
        )

    # ---------- Topics validation ----------

    topics = item.get("topics")

    if topics is not None:

        if not isinstance(topics, list):
            add_issue(
                result,
                "warning",
                "Topics should be a list"
            )

        elif not all(isinstance(topic, str) for topic in topics):
            add_issue(
                result,
                "warning",
                "Every topic should be a string"
            )

    # ---------- Boolean field validation ----------

    boolean_fields = [
        "women_focused",
        "robotics_hardware",
    ]

    for field in boolean_fields:

        value = item.get(field)

        if value is not None and not isinstance(value, bool):
            add_issue(
                result,
                "warning",
                f"{field} should be a boolean"
            )

    # ---------- Schedule validation ----------

    event_date = item.get("event_date")
    event_end_date = item.get("event_end_date")

    if event_date and not is_valid_date(event_date):
        add_issue(
            result,
            "warning",
            f"Invalid event_date: {event_date}"
        )

    if event_end_date and not is_valid_date(event_end_date):
        add_issue(
            result,
            "warning",
            f"Invalid event_end_date: {event_end_date}"
        )

    if (
        is_valid_date(event_date)
        and is_valid_date(event_end_date)
    ):

        if event_end_date < event_date:
            add_issue(
                result,
                "error",
                "event_end_date is earlier than event_date"
            )

    # ---------- Editorial status ----------

    publication_status = item.get("publication_status")

    if publication_status not in {"draft", "draft_review"}:
        add_issue(
            record,
            "warning",
            f"Unexpected publication status: {publication_status}"
        )

    return result


# ==========================================
# 5. VALIDATE ENTIRE JSON FILE
# ==========================================

def validate_file(input_path):

    input_path = Path(input_path)

    if not input_path.exists():
        raise FileNotFoundError(
            f"Input file not found: {input_path}"
        )

    with input_path.open("r", encoding="utf-8") as file:
        data = json.load(file)

    # Check the JSON root structure
    if not isinstance(data, dict):
        raise ValueError(
            "Expected the JSON root to be an object."
        )

    # Read metadata
    metadata = data.get("meta", {})

    # Read opportunity records
    opportunities = data.get("opportunities")

    if not isinstance(opportunities, list):
        raise ValueError(
            "Expected 'opportunities' to be a list."
        )

    results = []
    seen_ids = set()

    for item in opportunities:

        if not isinstance(item, dict):

            results.append({
                "id": "<invalid record>",
                "title": "<invalid record>",
                "issues": [{
                    "severity": "error",
                    "message": "Record is not a JSON object"
                }],
                "mapped_category": None,
            })

            continue

        result = validate_record(item, seen_ids)
        results.append(result)

    return results, metadata

# ==========================================
# 6. GENERATE REPORT
# ==========================================

def generate_report(results, input_path):

    total = len(results)

    error_records = [
        result for result in results
        if any(
            issue["severity"] == "error"
            for issue in result["issues"]
        )
    ]

    warning_records = [
        result for result in results
        if any(
            issue["severity"] == "warning"
            for issue in result["issues"]
        )
    ]

    passed_records = [
        result for result in results
        if not result["issues"]
    ]

    report = {
        "input_file": str(input_path),
        "total_records": total,
        "passed_records": len(passed_records),
        "records_with_errors": len(error_records),
        "records_with_warnings": len(warning_records),
        "results": results,
    }

    return report


# ==========================================
# 7. COMMAND LINE INTERFACE
# ==========================================

def main():

    parser = argparse.ArgumentParser(
        description="Validate WIT-Hub opportunity seed JSON."
    )

    parser.add_argument(
        "input",
        help="Path to the input JSON file"
    )

    parser.add_argument(
        "--output",
        default="validation_report.json",
        help="Path to the output report"
    )

    args = parser.parse_args()

    try:

        results, metadata = validate_file(args.input)
        report = generate_report(results, args.input)
        report["source_metadata"] = metadata

        output_path = Path(args.output)

        with output_path.open("w", encoding="utf-8") as file:
            json.dump(
                report,
                file,
                indent=2,
                ensure_ascii=False
            )

        # ---------- Console summary ----------

        print("\n========== VALIDATION SUMMARY ==========")

        print(f"Total records: {report['total_records']}")
        print(f"Passed: {report['passed_records']}")
        print(f"Records with errors: {report['records_with_errors']}")
        print(f"Records with warnings: {report['records_with_warnings']}")

        print(f"\nReport saved to: {output_path}")

        # ---------- Show errors ----------

        for result in results:

            for issue in result["issues"]:

                if issue["severity"] == "error":

                    print(
                        f"\n[ERROR] {result['id']} "
                        f"- {result['title']}"
                    )

                    print(f"  {issue['message']}")

        print("\n=======================================\n")

        if report["records_with_errors"] > 0:
            sys.exit(1)

    except Exception as error:

        print(f"\nValidation failed: {error}")
        sys.exit(2)


if __name__ == "__main__":
    main()
