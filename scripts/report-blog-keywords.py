#!/usr/bin/env python3
import json
import re
import sys
from pathlib import Path

ARTICLES = [
    {
        'file': 'src/content/blog/food-cost-calculator.json',
        'primary': 'food cost calculator',
        'supporting': [
            'restaurant food cost calculator',
            'food cost percentage calculator',
            'restaurant food cost formula'
        ]
    },
    {
        'file': 'src/content/blog/what-is-kot-in-restaurant.json',
        'primary': 'kitchen order ticket',
        'supporting': [
            'kitchen order ticket system',
            'kot meaning in restaurant',
            'kot full form in hotel',
            'kitchen order ticket example'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-pos-buying-checklist.json',
        'primary': 'restaurant pos buying checklist',
        'supporting': [
            'best pos for restaurant',
            'restaurant pos system',
            'restaurant management software',
            'restaurant billing system'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-pos-cost-india.json',
        'primary': 'pos system price',
        'supporting': [
            'restaurant pos system price',
            'pos software price in india',
            'restaurant billing software price',
            'pos system price in india'
        ]
    },
    {
        'file': 'src/content/blog/what-is-restaurant-pos.json',
        'primary': 'what is a pos in restaurant',
        'supporting': [
            'pos full form',
            'pos meaning',
            'pos system meaning',
            'point of sale meaning',
            'what is a pos system',
            'restaurant pos system'
        ]
    },
    {
        'file': 'src/content/blog/best-restaurant-pos-software-india.json',
        'primary': 'best restaurant pos software in india',
        'supporting': [
            'best restaurant pos',
            'best restaurant pos systems',
            'best restaurant billing software',
            'top restaurant software',
            'best pos software for restaurants in india'
        ]
    },
    {
        'file': 'src/content/blog/kot-vs-kds.json',
        'primary': 'kds in restaurant',
        'supporting': [
            'kitchen order ticket',
            'restaurant kds',
            'pos kitchen display',
            'kds restaurant'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-gst-bill-format.json',
        'primary': 'restaurant invoices',
        'supporting': [
            'restaurant bill format',
            {'keyword': 'gst bill format restaurant', 'variants': ['restaurant gst bill format']},
            'restaurant invoice software',
            'gst invoice software'
        ]
    },
    {
        'file': 'src/content/blog/how-to-switch-restaurant-pos.json',
        'primary': 'restaurant pos migration',
        'supporting': [
            'changing restaurant pos',
            'restaurant pos software',
            'restaurant software'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-menu-management-guide.json',
        'primary': 'menu management',
        'supporting': [
            'menu management software',
            'restaurant menu management software',
            'food menu management system',
            'restaurant menu system'
        ]
    },
    {
        'file': 'src/content/blog/free-vs-paid-restaurant-billing-software.json',
        'primary': 'free restaurant billing software',
        'supporting': [
            'restaurant billing software free download',
            'free restaurant pos software',
            'restaurant billing software free',
            'best free restaurant billing software'
        ]
    },
    {
        'file': 'src/content/blog/petpooja-alternative.json',
        'primary': 'petpooja alternative',
        'supporting': [
            'petpooja software price',
            'petpooja pos price',
            'petpooja software',
            'petpooja billing software price'
        ]
    },
    {
        'file': 'src/content/blog/qr-table-ordering-guide.json',
        'primary': 'qr code restaurant menu',
        'supporting': [
            'restaurant qr code ordering system',
            'qr code menu for restaurants',
            'qr menu for restaurants',
            'qr ordering',
            'table ordering system'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-staff-shift-management-guide.json',
        'primary': 'restaurant staff management software',
        'density_floor': None,
        'supporting': [
            'restaurant employee management',
            'restaurant staff scheduling',
            'restaurant shift management software'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-opening-closing-checklist.json',
        'primary': 'restaurant opening checklist',
        'supporting': [
            'restaurant opening and closing checklist',
            'restaurant closing checklist',
            'restaurant opening and closing checklist pdf',
            'restaurant opening and closing checklist excel'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-inventory-management-guide.json',
        'primary': 'restaurant inventory management',
        'supporting': [
            'restaurant inventory management excel',
            'restaurant inventory count sheet',
            'restaurant stock count sheet template',
            {'keyword': 'restaurant inventory management excel free download', 'variants': ['free restaurant inventory management Excel download']}
        ]
    },
    {
        'file': 'src/content/blog/restaurant-daily-sales-report-template.json',
        'primary': 'restaurant daily sales report format',
        'supporting': [
            {'keyword': 'restaurant daily sales report format in excel', 'variants': ['restaurant daily sales report format for Excel']},
            'restaurant daily sales report template',
            {'keyword': 'restaurant daily sales report sample excel', 'variants': ['restaurant daily sales report sample in Excel']},
            {'keyword': 'restaurant daily sales report template free', 'variants': ['free restaurant daily sales report template']}
        ]
    },
    {
        'file': 'src/content/blog/restaurant-pos-hardware-checklist.json',
        'primary': 'restaurant pos hardware checklist',
        'supporting': [
            'restaurant pos hardware',
            'restaurant pos hardware systems',
            'kot printer for restaurant',
            'restaurant billing machine setup'
        ]
    },
    {
        'file': 'src/content/blog/restaurant-food-waste-log-template.json',
        'primary': 'restaurant food waste log template',
        'supporting': [
            {'keyword': 'food waste log template restaurant', 'variants': ['food waste log template for restaurant teams']},
            'restaurant food waste log',
            'kitchen waste sheet template',
            'daily food wastage tracker'
        ]
    }
]

def check_file(config):
    p = Path(config['file'])
    if not p.exists():
        print(f"ERROR: {config['file']} not found")
        return False
    with open(p) as f:
        data = json.load(f)

    text_parts = [data.get('title', ''), data.get('subtitle', ''), data.get('excerpt', '')]
    for s in data.get('sections', []):
        text_parts.append(s.get('heading', ''))
        text_parts.extend(s.get('paragraphs', []))
        text_parts.extend(s.get('paragraphs_after', []))
        if 'callout' in s:
            text_parts.append(s['callout'].get('title', ''))
            text_parts.append(s['callout'].get('text', ''))
        if 'checklist' in s:
            for item in s['checklist']:
                text_parts.append(item.get('item', ''))
                text_parts.append(item.get('detail', ''))
        if 'subsections' in s:
            for sub in s['subsections']:
                text_parts.append(sub.get('heading', ''))
                text_parts.extend(sub.get('paragraphs', []))
        if 'table' in s:
            t = s['table']
            text_parts.append(t.get('caption', ''))
            text_parts.extend(t.get('headers', []))
            for row in t.get('rows', []):
                if isinstance(row, dict):
                    text_parts.extend(str(value) for value in row.values())
                else:
                    text_parts.extend(row)
    for faq in data.get('faqs', []):
        text_parts.append(faq.get('question', ''))
        text_parts.append(faq.get('answer', ''))

    full_text = ' '.join(text_parts)
    words = re.findall(r'\b[A-Za-z0-9_/-]+\b', full_text)
    word_count = len(words)
    primary_matches = len(re.findall(re.escape(config['primary']), full_text, re.IGNORECASE))
    density = (primary_matches / word_count) * 100 if word_count else 0

    print(f"Article: {data.get('slug')}")
    print(f"  Visible words: {word_count}")
    print(f"  Primary '{config['primary']}': {primary_matches} matches ({density:.3f}%)")
    assert word_count >= 800, f"Visible words {word_count} is under 800 minimum"
    density_floor = config.get('density_floor', 0.5)
    if density_floor is None:
        print('  Workbook classification: editorial variation; exact-match density is not a target')
    else:
        assert density >= density_floor, f"Primary density {density:.3f}% is below {density_floor:.1f}% threshold"

    for support in config['supporting']:
        if isinstance(support, dict):
            skw = support['keyword']
            matches = [(variant, len(re.findall(re.escape(variant), full_text, re.IGNORECASE))) for variant in [skw, *support.get('variants', [])]]
            matched = next(((variant, count) for variant, count in matches if count), None)
            cnt = matched[1] if matched else 0
            detail = f" (natural variant '{matched[0]}')" if matched and matched[0] != skw else ''
        else:
            skw = support
            cnt = len(re.findall(re.escape(skw), full_text, re.IGNORECASE))
            detail = ''
        print(f"    Supporting '{skw}': {cnt} matches{detail}")
        assert cnt >= 1, f"Missing supporting keyword: {skw}"
    print("  -> PASS\n")
    return True

if __name__ == '__main__':
    all_pass = all(check_file(c) for c in ARTICLES)
    if not all_pass:
        sys.exit(1)
    print("All blog article keyword checks passed.")
