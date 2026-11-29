"""Compare master-map routes with the Astro pages and blog content currently present."""
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET

WORKBOOK = Path('docs/master docs/RestaBee-SEO-Keyword-Page-Map.xlsx')
NS = {
    'm': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
}


def route_exists(route: str) -> bool:
    if route == '/':
        return Path('src/pages/index.astro').is_file()
    if route == '/blog/':
        return Path('src/pages/blog/index.astro').is_file()
    if route.startswith('/blog/'):
        slug = route.strip('/').split('/')[-1]
        return Path(f'src/content/blog/{slug}.json').is_file()
    route_path = route.strip('/')
    return (Path(f'src/pages/{route_path}.astro').is_file()
            or Path(f'src/pages/{route_path}/index.astro').is_file())


with ZipFile(WORKBOOK) as workbook:
    book = ET.fromstring(workbook.read('xl/workbook.xml'))
    relationships = ET.fromstring(workbook.read('xl/_rels/workbook.xml.rels'))
    relation_targets = {item.attrib['Id']: item.attrib['Target'] for item in relationships}
    shared_strings = []
    if 'xl/sharedStrings.xml' in workbook.namelist():
        strings = ET.fromstring(workbook.read('xl/sharedStrings.xml'))
        shared_strings = [''.join(text.text or '' for text in item.findall('.//m:t', NS))
                          for item in strings.findall('m:si', NS)]

    sheet = next(item for item in book.findall('m:sheets/m:sheet', NS)
                 if item.attrib['name'] == 'Page & Content Map')
    target = relation_targets[sheet.attrib[f"{{{NS['r']}}}id"]].lstrip('/')
    target = target if target.startswith('xl/') else f'xl/{target}'
    page_map = ET.fromstring(workbook.read(target))

    missing = []
    for row in page_map.findall('.//m:sheetData/m:row', NS):
        values = {}
        for cell in row.findall('m:c', NS):
            value = cell.find('m:v', NS)
            result = value.text if value is not None else ''
            if cell.attrib.get('t') == 's' and result:
                result = shared_strings[int(result)]
            values[cell.attrib['r'][0]] = result
        route = values.get('C', '')
        if not route or route == 'URL path' or route_exists(route):
            continue
        missing.append((values.get('A', ''), values.get('B', ''), route, values.get('D', '')))

for priority, page_type, route, keyword in missing:
    print(f'{priority}\t{page_type}\t{route}\t{keyword}')
print(f'TOTAL_NOT_BUILT\t{len(missing)}')
