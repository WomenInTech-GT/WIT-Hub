"""Export draft catalog records to a clearly marked, demo-only frontend asset."""
from __future__ import annotations

import argparse
import json
from datetime import datetime, timezone
from pathlib import Path

from pydantic import ValidationError

from scripts.export_public_catalog import INTERNSHIP_CATEGORIES
from scripts.import_catalog import ROOT, plan_import, read_records


def build_demo_catalog(opportunities, projects, manifest):
    entries = plan_import(opportunities, projects, manifest)
    catalog = {
        'internships': [],
        'events': [],
        'projects': [],
        'opportunities': [],
        'programs': [],
        'resources': [],
    }

    for entry in entries:
        mapping = entry['mapping']
        if mapping['publication_status'] != 'draft_review':
            continue

        source = entry['source']
        if entry['group'] == 'projects':
            permission_evidence = mapping['permission_evidence']
            if (mapping['publication_permission'] != 'granted'
                    or not isinstance(permission_evidence, str)
                    or not permission_evidence.strip()):
                raise ValueError(
                    f"{entry['id']}: explicit publication permission and evidence "
                    'are required for the public demo preview.'
                )
            row = entry['row']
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
                'publication_status': row['publication_status'],
            })
            continue

        row = entry['row']
        item = {
            'id': row['id'],
            'title': row['title'],
            'category': row['category'],
            'description': row['description'] or 'Description pending editorial review.',
            'organization': row['organization'],
            'url': row['url'],
            'source': row['source'],
            'tags': row['tags'],
            'location': row['location'],
            'start_date': row['start_date'],
            'end_date': row['end_date'],
            'deadline_date': row['deadline_date'],
            'source_type': source.get('type'),
            'publication_status': row['publication_status'],
        }

        if row['content_kind'] == 'event':
            collection = 'events'
        elif row['content_kind'] == 'program':
            collection = 'programs'
        elif row['content_kind'] == 'resource':
            collection = 'resources'
        elif row['category'] in INTERNSHIP_CATEGORIES:
            collection = 'internships'
        else:
            collection = 'opportunities'
        catalog[collection].append(item)

    for items in catalog.values():
        items.sort(key=lambda item: item['title'].casefold())

    return {
        'version': 1,
        'demo_only': True,
        'notice': (
            'Unverified demo preview. These draft listings have not been approved; '
            'details may be incomplete or out of date. Requester-confirmed project '
            'display permission does not mean the records are editorially approved.'
        ),
        'generated_at': datetime.now(timezone.utc).isoformat(),
        **catalog,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        '--output',
        default=str(ROOT / 'frontend/public/content/catalog.demo.json'),
        help='Output path for the demo-only catalog JSON',
    )
    args = parser.parse_args()

    try:
        opportunities = read_records(ROOT / 'content/seed/opportunities.draft.json', 'opportunities')
        projects = read_records(ROOT / 'content/seed/student_projects.draft.json', 'projects')
        manifest = json.loads((ROOT / 'content/seed/catalog_mapping.json').read_text(encoding='utf-8'))
        catalog = build_demo_catalog(opportunities, projects, manifest)
        output = Path(args.output)
        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    except (OSError, ValueError, TypeError, AttributeError, ValidationError) as exc:
        parser.exit(2, f'Demo catalog export blocked: {exc}\n')

    print(
        'Exported demo-only draft records: '
        f"{len(catalog['internships'])} internships, "
        f"{len(catalog['events'])} events, "
        f"{len(catalog['projects'])} projects, "
        f"{len(catalog['opportunities'])} other opportunities, "
        f"{len(catalog['programs'])} programs, "
        f"{len(catalog['resources'])} resources."
    )


if __name__ == '__main__':
    main()
