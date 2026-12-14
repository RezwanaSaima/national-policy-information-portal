# Ministry Configuration Guide

NPIP currently indexes six Bangladesh government ministries. This guide explains how each ministry is configured and how to add new ones.

---

## Architecture

Ministry configuration lives in **two places** that must stay in sync:

| File | Purpose |
|---|---|
| `frontend/src/pages/Dashboard/data/ministries.js` | UI data: name, description, categories, accent color, policy topics |
| `rag-service/ingest/metadata.py` | Backend: `MINISTRY_REGISTRY` (ingestion metadata) + `CRAWL_REGISTRY` (web crawler) |

There is **no separate Qdrant collection per ministry**. All documents share the `npip_policies` collection; `ministry_id` is a filterable metadata field.

---

## Current ministries

| ID | Name (EN) | Name (BN) | Website |
|---|---|---|---|
| `mle` | Ministry of Labour & Employment | শ্রম ও কর্মসংস্থান মন্ত্রণালয় | mole.gov.bd |
| `moe` | Ministry of Education | শিক্ষা মন্ত্রণালয় | moedu.gov.bd |
| `moef` | Ministry of Environment, Forest & Climate Change | পরিবেশ, বন ও জলবায়ু পরিবর্তন মন্ত্রণালয় | moef.gov.bd |
| `moa` | Ministry of Agriculture | কৃষি মন্ত্রণালয় | moa.gov.bd |
| `mohfw` | Ministry of Health & Family Welfare | স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয় | mohfw.gov.bd |
| `mof` | Ministry of Finance | অর্থ মন্ত্রণালয় | mof.gov.bd |

---

## Adding a new ministry

### Step 1 — Choose an ID

Pick a short lowercase alphabetic ID, e.g. `moha` for Ministry of Home Affairs. This ID is the foreign key between all systems — never change it after documents are ingested.

### Step 2 — Register in `MINISTRY_REGISTRY` (backend)

Edit `rag-service/ingest/metadata.py`:

```python
MINISTRY_REGISTRY: dict[str, MinistryInfo] = {m.id: m for m in [
    # ... existing entries ...
    MinistryInfo(
        "moha",
        "Ministry of Home Affairs",
        "স্বরাষ্ট্র মন্ত্রণালয়",
        "MoHA",
        "https://mha.gov.bd",
    ),
]}
```

### Step 3 — Add a crawl config (optional)

If you want to use `crawl_cli.py` to discover documents from the ministry website, add an entry to `CRAWL_REGISTRY` in the same file:

```python
CRAWL_REGISTRY: dict[str, CrawlConfig] = {
    # ... existing entries ...
    "moha": CrawlConfig(
        seed_urls=(
            "https://mha.gov.bd/site/view/circular",
            "https://mha.gov.bd/site/view/publication",
        ),
        allowed_domains=("mha.gov.bd",),
        allowed_path_prefixes=("/site/view", "/site/page", "/sites/default/files"),
        max_depth=3,
    ),
}
```

**`CrawlConfig` fields:**

| Field | Type | Description |
|---|---|---|
| `seed_urls` | tuple[str] | Starting pages for BFS link discovery |
| `allowed_domains` | tuple[str] | Only follow links on these domains |
| `allowed_path_prefixes` | tuple[str] | Only follow links whose path starts with one of these |
| `max_depth` | int | Maximum BFS depth (default: 3) |

Most Bangladesh ministry portals follow the Bangladesh National Web Portal pattern:
- Circulars: `/site/view/circular`
- Publications: `/site/view/publication` or `/site/page/publications`
- Acts/Laws: `/site/view/law_policy` or `/site/view/acts`
- PDFs: `/sites/default/files/...`

### Step 4 — Add to the frontend ministry data

Edit `frontend/src/pages/Dashboard/data/ministries.js` and add an entry to the `ministries` array:

```js
{
  id:             'moha',       // must match MINISTRY_REGISTRY key exactly
  name:           'Ministry of Home Affairs',
  nameBn:         'স্বরাষ্ট্র মন্ত্রণালয়',
  acronym:        'MOHA',
  icon:           'Shield',     // any Lucide icon name
  shortDescription:   'Internal security, police, immigration and border management',
  shortDescriptionBn: 'অভ্যন্তরীণ নিরাপত্তা, পুলিশ, অভিবাসন ও সীমান্ত ব্যবস্থাপনা',
  description:    'Full English description for the ministry detail page.',
  descriptionBn:  'Full Bengali description.',
  documentCount:  0,            // updated as documents are ingested
  accentColor:    '#5DA4E8',    // brand color for cards and charts
  buildingType:   'admin',      // 'parliament' | 'admin' | 'court' | 'hospital'
  established:    '1971',
  website:        'https://mha.gov.bd',
  categories: [
    { id: 'acts',      labelEn: 'Acts & Laws',           labelBn: 'আইন ও বিধি',      count: 0 },
    { id: 'circulars', labelEn: 'Circulars',             labelBn: 'পরিপত্র',          count: 0 },
    { id: 'gazettes',  labelEn: 'Gazette Notifications', labelBn: 'গেজেট বিজ্ঞপ্তি', count: 0 },
    { id: 'policies',  labelEn: 'Policy Documents',      labelBn: 'নীতি দলিল',        count: 0 },
  ],
  policyTopics: [
    { en: 'Border Security', bn: 'সীমান্ত নিরাপত্তা' },
    { en: 'Immigration',     bn: 'অভিবাসন'           },
    // add more as relevant
  ],
  recentDocuments: [],
},
```

**`accentColor` guide** — pick a distinct color that doesn't clash with existing ministries:

| Ministry | Accent |
|---|---|
| mle (Labour) | `#C8A84B` (gold) |
| moe (Education) | `#4AB8FF` (blue) |
| moef (Environment) | `#4ADE80` (green) |
| moa (Agriculture) | `#86EFAC` (light green) |
| mohfw (Health) | `#F472B6` (pink) |
| mof (Finance) | `#5DA4E8` (steel blue) |

### Step 5 — Ingest documents

```bash
cd rag-service

# Crawl (if crawl config added)
python crawl_cli.py crawl --ministry moha --output-dir ./docs/moha/

# Or ingest manually downloaded PDFs
python ingest_cli.py ingest \
  --file docs/moha/some_act.pdf \
  --ministry moha \
  --type act \
  --title "Bangladesh Border Guard Act 2010" \
  --date 2010-01-01
```

### Step 6 — Update document counts (optional)

Run:

```bash
python ingest_cli.py stats
```

Then update the `documentCount` and category `count` fields in `ministries.js` to reflect actual ingested data.

---

## Document types reference

| Type ID | Bengali | Typical format |
|---|---|---|
| `act` | আইন | Legislated law; formal numbered sections |
| `circular` | পরিপত্র / সার্কুলার | Internal/external directive issued by ministry |
| `policy` | নীতি | Policy document, strategy, framework |
| `gazette` | গেজেট | Official gazette notification |
| `rule` | বিধিমালা | Subordinate legislation implementing an Act |
| `order` | আদেশ | Executive order |

---

## Qdrant payload schema

Every chunk in `npip_policies` carries this metadata:

```
text             string     chunk text content
chunk_index      int        0-based position within document
total_chunks     int        total chunks from this document
page             int|null   PDF page number (1-based)
document_id      string     stable UUID for the source document
document_title   string     English title
document_title_bn string|null  Bengali title
document_type    string     act | circular | policy | gazette | rule | order
language         string     EN | BN | EN+BN
date             string|null  YYYY-MM-DD
file_url         string|null  public URL of the source PDF
file_name        string     original filename
ministry_id      string     e.g. "mof" — the primary filter key
ministry_name    string     full English name
ministry_name_bn string     full Bengali name
ministry_acronym string
ingested_at      string     ISO-8601 UTC timestamp
```

All payload fields except `text` are indexed in Qdrant for fast metadata filtering.
