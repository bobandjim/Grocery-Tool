"""Moves the item list into the new store-order sections.

  python tools/migrate.py test   -> builds the test copy under dev/ from the real data (real list untouched)
  python tools/migrate.py live   -> rewrites the real "Grocery Items" (back up first)

Item keys are kept, so nothing else that points at an item breaks.
"""
import json, sys, urllib.request, urllib.parse

DB = 'https://grocery-backend-a1dc8-default-rtdb.firebaseio.com'
MAP = {
    'Produce': 'Produce',
    'Bread': 'Bread',
    'Fish': 'Seafood',
    'Meat': 'Meat',
    'Deli': 'Meat',
    'Boxed Goods': 'Packaged Goods',
    'Snacks': 'Packaged Goods',
    'Flavors & Spices': 'Packaged Goods',
    'Canned': 'Canned Goods',
    'Frozen': 'Frozen',
    'Dairy': 'Dairy',
    'Cleaning Supplies': 'Uncategorized',
    'Drinks': 'Drinks',
}

def url(path):
    return DB + '/' + urllib.parse.quote(path) + '.json'

def get(path):
    with urllib.request.urlopen(url(path)) as r:
        return json.load(r)

def put(path, data):
    req = urllib.request.Request(url(path), data=json.dumps(data).encode(), method='PUT',
                                 headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req) as r:
        r.read()

def remap(old):
    new = {}
    for cat, items in (old or {}).items():
        target = MAP.get(cat, cat)  # anything unexpected keeps its name
        if cat not in MAP:
            print(f'  note: "{cat}" not in the map, left as is')
        for key, name in (items or {}).items():
            new.setdefault(target, {})[key] = name
    return new

mode = sys.argv[1] if len(sys.argv) > 1 else ''
if mode not in ('test', 'live'):
    sys.exit(__doc__)

src = get('Grocery Items')
new = remap(src)
before = sum(len(v) for v in src.values())
after = sum(len(v) for v in new.values())
assert before == after, (before, after)
for k in sorted(new):
    print(f'  {k}: {len(new[k])}')
print(f'  total {after} items (same as before)')

if mode == 'test':
    put('dev/Grocery Items', new)
    put('dev/Cart/userID_1', get('Cart/userID_1') or {})
    print('test copy written to dev/')
else:
    put('Grocery Items', new)
    print('real list updated')
