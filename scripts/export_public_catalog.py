"""Export only approved catalog records to the frontend's public content file."""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from pydantic import ValidationError

from scripts.import_catalog import ROOT, plan_import, read_records

INTERNSHIP_CATEGORIES = {
    'internship',
    'research internship',
    'international internship',
}


def build_public_catalog(opportunities, projects, manifest):
    schema_review = manifest.get('schema_review', {})
    if schema_review.get('status') != 'approved' or not schema_review.get('reviewed_by', '').strip():
        raise ValueError('Schema review must be approved before exporting public content.')

    entries = plan_import(opportunities, projects, manifest)
    approved_entries = [
        entry for entry in entries
        if entry['mapping']['publication_status'] == 'approved'
    ]
    invalid_approved = [entry for entry in approved_entries if entry['issues']]
    if invalid_approved:
        details = ', '.join(
            f"{entry['id']} ({'; '.join(entry['issues'])})"
            for entry in invalid_approved
        )
        raise ValueError(f'Approved records have validation issues: {details}')

    catalog = {'internships': [], 'events': [], 'projects': []}
    for entry in approved_entries:
        row = entry['row']
        if entry['group'] == 'projects':
            catalog['projects'].append({
                'id': row['id'],
                'title': row['title'],
                'category': row['category'],
                'description': row['summary'],
                'team': row['team'],
                'year': row['year'],
                'problem': row['problem'],
                'solution': row['solution'],
                'technologies': row['technologies'],
                'url': row['url'],
            })
        elif row['content_kind'] == 'event':
            catalog['events'].append({
                'id': row['id'],
                'title': row['title'],
                'category': row['category'],
                'description': row['description'],
                'organization': row['organization'],
                'url': row['url'],
                'source': row['source'],
                'tags': row['tags'],
                'location': row['location'],
                'start_date': row['start_date'],
                'end_date': row['end_date'],
                'timezone': row['timezone'],
            })
        elif (row['content_kind'] == 'opportunity'
              and row['category'] in INTERNSHIP_CATEGORIES):
            catalog['internships'].append({
                'id': row['id'],
                'title': row['title'],
                'category': row['category'],
                'description': row['description'],
                'organization': row['organization'],
                'url': row['url'],
                'source': row['source'],
                'tags': row['tags'],
                'location': row['location'],
                'deadline_date': row['deadline_date'],
                'eligibility': row['eligibility'],
            })

    for items in catalog.values():
        items.sort(key=lambda item: item['title'].casefold())
    return {
        'version': 1,
        'generated_at': datetime.now(timezone.utc).isoformat(),
        **catalog,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        '--output',
        default=str(ROOT / 'frontend/public/content/catalog.json'),
        help='Output path for the public catalog JSON',
    )
    args = parser.parse_args()

    try:
        opportunities = read_records(ROOT / 'content/seed/opportunities.draft.json', 'opportunities')
        projects = read_records(ROOT / 'content/seed/student_projects.draft.json', 'projects')
        manifest = json.loads((ROOT / 'content/seed/catalog_mapping.json').read_text(encoding='utf-8'))
        catalog = build_public_catalog(opportunities, projects, manifest)
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    except (OSError, ValueError, TypeError, AttributeError, ValidationError) as exc:
        parser.exit(2, f'Public catalog export blocked: {exc}\n')

    print(
        'Exported approved records: '
        f"{len(catalog['internships'])} internships, "
        f"{len(catalog['events'])} events, "
        f"{len(catalog['projects'])} projects."
    )


if __name__ == '__main__':
    main()
