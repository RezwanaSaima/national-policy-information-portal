import { DOC_TYPES, LANGUAGES, documentShape } from '../../lib/schemas.js'
import { getDb } from '../../lib/db.js'

// Seed data — replaced by database query once PostgreSQL is wired in
const DOCUMENTS = [
  // ── Ministry of Finance ───────────────────────────────────────────────────
  {
    id: 'doc-001',
    title: 'National Budget 2024-25 at a Glance',
    titleBn: 'জাতীয় বাজেট ২০২৪-২৫ একনজরে',
    type: 'policy',
    ministry: 'Ministry of Finance',
    ministryId: 'mof',
    language: 'EN',
    date: '2024-06-06',
    description: 'Summary of Bangladesh national budget for fiscal year 2024-25 including revenue, expenditure and development allocations.',
    fileUrl: 'https://mof.portal.gov.bd/sites/default/files/files/mof.portal.gov.bd/budget_mof/020ecd9a_fcbc_4ae4_962a_c1700f92e6f3/Brief_ST_00%20(1).pdf',
  },
  {
    id: 'doc-002',
    title: 'Bangladesh Economic Review 2024 — Executive Summary',
    titleBn: 'বাংলাদেশ অর্থনৈতিক সমীক্ষা ২০২৪ — নির্বাহী সারসংক্ষেপ',
    type: 'policy',
    ministry: 'Ministry of Finance',
    ministryId: 'mof',
    language: 'EN',
    date: '2024-01-01',
    description: 'Executive summary of Bangladesh\'s macroeconomic performance in FY 2023-24, including GDP growth of 5.82%, per capita GDP of USD 2,675, and key sectoral indicators.',
    fileUrl: 'https://mof.portal.gov.bd/sites/default/files/files/mof.portal.gov.bd/page/f2d8fabb_29c1_423a_9d37_cdb500260002/BER_2024_09.%20Executive_Summary_Eng_U.pdf',
  },
  {
    id: 'doc-003',
    title: 'Bangladesh Economic Review 2024 — Chapter 7: Agriculture',
    titleBn: 'বাংলাদেশ অর্থনৈতিক সমীক্ষা ২০২৪ — অধ্যায় ৭: কৃষি',
    type: 'policy',
    ministry: 'Ministry of Finance',
    ministryId: 'mof',
    language: 'EN',
    date: '2024-01-01',
    description: 'Agriculture sector analysis from the 2024 Economic Review — food grain production, crop policy, irrigation expansion and rural livelihoods.',
    fileUrl: 'https://mof.portal.gov.bd/sites/default/files/files/mof.portal.gov.bd/page/f2d8fabb_29c1_423a_9d37_cdb500260002/BER_2024_16.%20Chapter-7_Eng.pdf',
  },
  {
    id: 'doc-004',
    title: 'Public Procurement Rules, 2008',
    titleBn: 'সরকারি ক্রয় বিধিমালা ২০০৮',
    type: 'rule',
    ministry: 'Ministry of Finance',
    ministryId: 'mof',
    language: 'EN',
    date: '2008-01-01',
    description: 'Regulations governing the procurement of goods, works and services by public entities in Bangladesh.',
    fileUrl: null,
  },

  // ── Ministry of Labour and Employment ────────────────────────────────────
  {
    id: 'doc-005',
    title: 'Bangladesh Labour Act, 2006 (up to Amendment 2018)',
    titleBn: 'বাংলাদেশ শ্রম আইন, ২০০৬ (সংশোধনী ২০১৮ পর্যন্ত)',
    type: 'act',
    ministry: 'Ministry of Labour and Employment',
    ministryId: 'mle',
    language: 'EN',
    date: '2018-01-01',
    description: 'Consolidated legislation governing employment conditions, worker rights, wages, trade unions, occupational safety and industrial relations in Bangladesh.',
    fileUrl: 'https://mole.portal.gov.bd/sites/default/files/files/mole.portal.gov.bd/legislative_information/9934fb16_a880_45fd_9274_908038afa8b6/Labour%20Law%202006.pdf',
  },

  // ── Ministry of Environment, Forest and Climate Change ───────────────────
  {
    id: 'doc-006',
    title: 'National Adaptation Plan of Bangladesh (2023–2050)',
    titleBn: 'বাংলাদেশের জাতীয় অভিযোজন পরিকল্পনা (২০২৩–২০৫০)',
    type: 'policy',
    ministry: 'Ministry of Environment, Forest and Climate Change',
    ministryId: 'moef',
    language: 'EN',
    date: '2023-01-01',
    description: 'National Adaptation Plan setting out Bangladesh\'s medium and long-term strategies for climate change adaptation across key sectors including water, agriculture, health and coastal zones.',
    fileUrl: 'https://moef.portal.gov.bd/sites/default/files/files/moef.portal.gov.bd/npfblock/903c6d55_3fa3_4d24_a4e1_0611eaa3cb69/National%20Adaptation%20Plan%20of%20Bangladesh%20(2023-2050)%20(1).pdf',
  },
  {
    id: 'doc-008',
    title: 'Bangladesh NDC Roadmap and Sectoral Action Plan',
    titleBn: 'বাংলাদেশের এনডিসি রোডম্যাপ এবং সেক্টরাল অ্যাকশন প্ল্যান',
    type: 'policy',
    ministry: 'Ministry of Environment, Forest and Climate Change',
    ministryId: 'moef',
    language: 'EN',
    date: '2022-11-01',
    description: 'Nationally Determined Contributions roadmap outlining sectoral emission reduction targets and adaptation commitments for energy, transport, industry and forestry sectors.',
    fileUrl: 'https://moef.portal.gov.bd/sites/default/files/files/moef.portal.gov.bd/page/ac0ce881_4b1d_4844_a426_1b6ee36d2453/NDC%20Roadmap%20and%20Sectoral%20Action%20%20Plan.pdf',
  },
  {
    id: 'doc-009',
    title: 'Forest Act, 1927 (Amended 2000)',
    titleBn: 'বন আইন ১৯২৭ (সংশোধিত ২০০০)',
    type: 'act',
    ministry: 'Ministry of Environment, Forest and Climate Change',
    ministryId: 'moef',
    language: 'EN+BN',
    date: '2000-01-01',
    description: 'Legislation governing the management, protection and use of forest resources in Bangladesh.',
    fileUrl: null,
  },

  // ── Ministry of Disaster Management and Relief ───────────────────────────
  {
    id: 'doc-010',
    title: 'Bangladesh Gazette — Disaster Management and Relief (July 2024)',
    titleBn: 'বাংলাদেশ গেজেট — দুর্যোগ ব্যবস্থাপনা ও ত্রাণ মন্ত্রণালয় (জুলাই ২০২৪)',
    type: 'gazette',
    ministry: 'Ministry of Disaster Management and Relief',
    ministryId: 'modmr',
    language: 'BN',
    date: '2024-07-02',
    description: 'Official gazette notification from the Ministry of Disaster Management and Relief issued in July 2024.',
    fileUrl: 'http://modmr.portal.gov.bd/sites/default/files/files/modmr.portal.gov.bd/news/9e39ed21_7337_4388_bb60_afb45611dd8e/Bangladesh%20Gazette%20Ministry%20of%20Disaster%20Management%20and%20Relief%202.7.24.pdf',
  },

  // ── Ministry of Education ─────────────────────────────────────────────────
  {
    id: 'doc-011',
    title: 'National Education Policy 2010',
    titleBn: 'জাতীয় শিক্ষানীতি ২০১০',
    type: 'policy',
    ministry: 'Ministry of Education',
    ministryId: 'moe',
    language: 'EN+BN',
    date: '2010-01-01',
    description: 'Comprehensive framework for educational development at primary, secondary and tertiary levels including teacher training, curriculum reform and access expansion.',
    fileUrl: null,
  },

  // ── Ministry of Health and Family Welfare ────────────────────────────────
  {
    id: 'doc-012',
    title: 'National Health Policy 2011',
    titleBn: 'জাতীয় স্বাস্থ্য নীতি ২০১১',
    type: 'policy',
    ministry: 'Ministry of Health and Family Welfare',
    ministryId: 'mohfw',
    language: 'EN+BN',
    date: '2011-01-01',
    description: 'Policy framework for universal healthcare access with 15 goals, 10 principles and 32 strategies including primary health care, emergency services and health equity.',
    fileUrl: null,
  },

  // ── Ministry of Agriculture ───────────────────────────────────────────────
  {
    id: 'doc-013',
    title: 'National Agriculture Policy 2018',
    titleBn: 'জাতীয় কৃষি নীতি ২০১৮',
    type: 'policy',
    ministry: 'Ministry of Agriculture',
    ministryId: 'moa',
    language: 'EN+BN',
    date: '2018-01-01',
    description: 'Policy to ensure food security, increase crop productivity, improve farmer incomes, promote diversification and ensure profitable sustainable agriculture.',
    fileUrl: null,
  },

  // ── Ministry of Land ──────────────────────────────────────────────────────
  {
    id: 'doc-014',
    title: 'Circular: Digitisation of Land Records',
    titleBn: 'পরিপত্র: ভূমি রেকর্ড ডিজিটাইজেশন',
    type: 'circular',
    ministry: 'Ministry of Land',
    ministryId: 'mola',
    language: 'BN',
    date: '2023-12-15',
    description: 'Guidelines for digitisation of land registration, mutation and survey records across all district offices.',
    fileUrl: null,
  },

  // ── Ministry of Public Administration ────────────────────────────────────
  {
    id: 'doc-015',
    title: 'National Integrity Strategy 2012',
    titleBn: 'জাতীয় শুদ্ধাচার কৌশল ২০১২',
    type: 'policy',
    ministry: 'Ministry of Public Administration',
    ministryId: 'mopa',
    language: 'EN+BN',
    date: '2012-01-01',
    description: 'Government-wide anti-corruption and integrity strategy covering public service, judiciary, legislature and private sector accountability mechanisms.',
    fileUrl: null,
  },
]

export async function documentRoutes(app) {
  // List documents — supports type / ministry / language / text search / pagination
  app.get('/documents', {
    schema: {
      querystring: {
        type: 'object',
        properties: {
          type:       { type: 'string', enum: DOC_TYPES },
          ministryId: { type: 'string' },
          language:   { type: 'string', enum: LANGUAGES },
          q:          { type: 'string', maxLength: 256 },
          page:       { type: 'integer', minimum: 1, default: 1 },
          limit:      { type: 'integer', minimum: 1, maximum: 50, default: 20 },
        },
        additionalProperties: false,
      },
      response: {
        200: {
          type: 'object',
          properties: {
            data:  { type: 'array', items: documentShape },
            total: { type: 'integer' },
            page:  { type: 'integer' },
            limit: { type: 'integer' },
            pages: { type: 'integer' },
          },
        },
      },
    },
  }, async (request, reply) => {
    const { type, ministryId, language, q, page = 1, limit = 20 } = request.query
    const sql = getDb()

    if (sql) {
      // ── PostgreSQL path ────────────────────────────────────────────────────
      const conditions = ['d.is_current = true']
      const params = []
      let i = 1

      if (type)       { conditions.push(`d.document_type = $${i++}`); params.push(type) }
      if (ministryId) { conditions.push(`d.ministry_id = $${i++}`);   params.push(ministryId) }
      if (language) {
        conditions.push(`d.language = $${i++}`)
        params.push(language.toUpperCase())
      }
      if (q) {
        conditions.push(`(d.title_en ILIKE $${i} OR d.title_bn ILIKE $${i} OR d.metadata->>'description' ILIKE $${i})`)
        params.push(`%${q}%`)
        i++
      }

      const where = conditions.join(' AND ')
      const offset = (page - 1) * limit

      const [countRow] = await sql`
        SELECT COUNT(*) AS total FROM documents d WHERE ${sql.unsafe(where)}
      `.execute(...params)

      const rows = await sql`
        SELECT
          d.id::text,
          d.title_en        AS title,
          d.title_bn        AS "titleBn",
          d.document_type   AS type,
          m.name_en         AS ministry,
          d.ministry_id     AS "ministryId",
          d.language,
          d.publication_date::text AS date,
          d.metadata->>'description' AS description,
          d.source_url      AS "fileUrl"
        FROM documents d
        LEFT JOIN ministries m ON m.id = d.ministry_id
        WHERE ${sql.unsafe(where)}
        ORDER BY d.publication_date DESC NULLS LAST
        LIMIT ${limit} OFFSET ${offset}
      `.execute(...params)

      const total = Number(countRow.total)
      return reply.send({ data: rows, total, page, limit, pages: Math.ceil(total / limit) })
    }

    // ── Seed data fallback (no DB) ─────────────────────────────────────────
    let result = DOCUMENTS
    if (type)       result = result.filter(d => d.type === type)
    if (ministryId) result = result.filter(d => d.ministryId === ministryId)
    if (language)   result = result.filter(d => d.language === language)
    if (q) {
      const lq = q.toLowerCase()
      result = result.filter(d =>
        d.title.toLowerCase().includes(lq) ||
        (d.titleBn && d.titleBn.includes(q)) ||
        (d.description && d.description.toLowerCase().includes(lq))
      )
    }

    const total = result.length
    const offset = (page - 1) * limit
    const data = result.slice(offset, offset + limit)
    reply.send({ data, total, page, limit, pages: Math.ceil(total / limit) })
  })

  // Single document by ID
  app.get('/documents/:id', {
    schema: {
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: {
        200: documentShape,
      },
    },
  }, async (request, reply) => {
    const sql = getDb()

    if (sql) {
      const [row] = await sql`
        SELECT
          d.id::text,
          d.title_en        AS title,
          d.title_bn        AS "titleBn",
          d.document_type   AS type,
          m.name_en         AS ministry,
          d.ministry_id     AS "ministryId",
          d.language,
          d.publication_date::text AS date,
          d.metadata->>'description' AS description,
          d.source_url      AS "fileUrl"
        FROM documents d
        LEFT JOIN ministries m ON m.id = d.ministry_id
        WHERE d.id = ${request.params.id}
      `
      if (!row) throw app.httpErrors.notFound(`Document '${request.params.id}' not found`)
      return reply.send(row)
    }

    const doc = DOCUMENTS.find(d => d.id === request.params.id)
    if (!doc) throw app.httpErrors.notFound(`Document '${request.params.id}' not found`)
    reply.send(doc)
  })
}
