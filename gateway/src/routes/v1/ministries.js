import { ministryShape } from '../../lib/schemas.js'
import { getDb } from '../../lib/db.js'

// Seed data — replaced by database query once PostgreSQL is wired in
const MINISTRIES = [
  // ── Core governance ──────────────────────────────────────────────────────
  { id: 'mof',        name: 'Ministry of Finance',                                                       nameBn: 'অর্থ মন্ত্রণালয়',                                         acronym: 'MoF',        website: 'https://mof.gov.bd',             documentCount: 3241 },
  { id: 'moha',       name: 'Ministry of Home Affairs',                                                  nameBn: 'স্বরাষ্ট্র মন্ত্রণালয়',                                   acronym: 'MoHA',       website: 'https://mha.gov.bd',             documentCount: 2876 },
  { id: 'mofa',       name: 'Ministry of Foreign Affairs',                                               nameBn: 'পররাষ্ট্র মন্ত্রণালয়',                                    acronym: 'MoFA',       website: 'https://mofa.gov.bd',            documentCount: 1089 },
  { id: 'mod',        name: 'Ministry of Defence',                                                       nameBn: 'প্রতিরক্ষা মন্ত্রণালয়',                                   acronym: 'MoD',        website: 'https://mod.gov.bd',             documentCount: 176  },
  { id: 'molaw',      name: 'Ministry of Law, Justice and Parliamentary Affairs',                        nameBn: 'আইন, বিচার ও সংসদ বিষয়ক মন্ত্রণালয়',                   acronym: 'MoLJPA',     website: 'https://minlaw.gov.bd',          documentCount: 1765 },
  { id: 'mopa',       name: 'Ministry of Public Administration',                                         nameBn: 'জনপ্রশাসন মন্ত্রণালয়',                                    acronym: 'MoPA',       website: 'https://mopa.gov.bd',            documentCount: 698  },
  { id: 'moplanning', name: 'Ministry of Planning',                                                      nameBn: 'পরিকল্পনা মন্ত্রণালয়',                                    acronym: 'MoP',        website: 'https://plancomm.gov.bd',        documentCount: 1245 },
  { id: 'molwa',      name: 'Ministry of Liberation War Affairs',                                        nameBn: 'মুক্তিযুদ্ধ বিষয়ক মন্ত্রণালয়',                          acronym: 'MoLWA',      website: 'https://molwa.gov.bd',           documentCount: 165  },

  // ── Education & social ───────────────────────────────────────────────────
  { id: 'moe',        name: 'Ministry of Education',                                                     nameBn: 'শিক্ষা মন্ত্রণালয়',                                       acronym: 'MoE',        website: 'https://moedu.gov.bd',           documentCount: 2154 },
  { id: 'mopme',      name: 'Ministry of Primary and Mass Education',                                    nameBn: 'প্রাথমিক ও গণশিক্ষা মন্ত্রণালয়',                         acronym: 'MoPME',      website: 'https://mopme.gov.bd',           documentCount: 489  },
  { id: 'mohfw',      name: 'Ministry of Health and Family Welfare',                                     nameBn: 'স্বাস্থ্য ও পরিবার কল্যাণ মন্ত্রণালয়',                   acronym: 'MoHFW',      website: 'https://mohfw.gov.bd',           documentCount: 1987 },
  { id: 'mosw',       name: 'Ministry of Social Welfare',                                                nameBn: 'সমাজকল্যাণ মন্ত্রণালয়',                                   acronym: 'MoSW',       website: 'https://msw.gov.bd',             documentCount: 356  },
  { id: 'mowca',      name: 'Ministry of Women and Children Affairs',                                    nameBn: 'মহিলা ও শিশু বিষয়ক মন্ত্রণালয়',                         acronym: 'MoWCA',      website: 'https://mowca.gov.bd',           documentCount: 342  },
  { id: 'moys',       name: 'Ministry of Youth and Sports',                                              nameBn: 'যুব ও ক্রীড়া মন্ত্রণালয়',                                acronym: 'MoYS',       website: 'https://mysc.gov.bd',            documentCount: 198  },
  { id: 'moca',       name: 'Ministry of Cultural Affairs',                                              nameBn: 'সংস্কৃতি বিষয়ক মন্ত্রণালয়',                              acronym: 'MoCA',       website: 'https://moca.gov.bd',            documentCount: 213  },
  { id: 'morfl',      name: 'Ministry of Religious Affairs',                                             nameBn: 'ধর্ম বিষয়ক মন্ত্রণালয়',                                   acronym: 'MoRA',       website: 'https://mora.gov.bd',            documentCount: 287  },

  // ── Economy & trade ──────────────────────────────────────────────────────
  { id: 'mocom',      name: 'Ministry of Commerce',                                                      nameBn: 'বাণিজ্য মন্ত্রণালয়',                                      acronym: 'MoCom',      website: 'https://mincom.gov.bd',          documentCount: 621  },
  { id: 'moind',      name: 'Ministry of Industries',                                                    nameBn: 'শিল্প মন্ত্রণালয়',                                        acronym: 'MoInd',      website: 'https://moind.gov.bd',           documentCount: 318  },
  { id: 'motj',       name: 'Ministry of Textiles and Jute',                                             nameBn: 'বস্ত্র ও পাট মন্ত্রণালয়',                                 acronym: 'MoTJ',       website: 'https://motj.gov.bd',            documentCount: 243  },
  { id: 'mle',        name: 'Ministry of Labour and Employment',                                         nameBn: 'শ্রম ও কর্মসংস্থান মন্ত্রণালয়',                           acronym: 'MLE',        website: 'https://mole.gov.bd',            documentCount: 754  },
  { id: 'moewoe',     name: "Ministry of Expatriates' Welfare and Overseas Employment",                  nameBn: 'প্রবাসী কল্যাণ ও বৈদেশিক কর্মসংস্থান মন্ত্রণালয়',       acronym: 'MoEWOE',     website: 'https://probashi.gov.bd',        documentCount: 265  },

  // ── Agriculture & natural resources ─────────────────────────────────────
  { id: 'moa',        name: 'Ministry of Agriculture',                                                   nameBn: 'কৃষি মন্ত্রণালয়',                                         acronym: 'MoA',        website: 'https://moa.gov.bd',             documentCount: 1432 },
  { id: 'mofl',       name: 'Ministry of Fisheries and Livestock',                                       nameBn: 'মৎস্য ও প্রাণিসম্পদ মন্ত্রণালয়',                         acronym: 'MoFL',       website: 'https://mofl.gov.bd',            documentCount: 387  },
  { id: 'mofood',     name: 'Ministry of Food',                                                          nameBn: 'খাদ্য মন্ত্রণালয়',                                        acronym: 'MoFood',     website: 'https://mofood.gov.bd',          documentCount: 334  },
  { id: 'mowr',       name: 'Ministry of Water Resources',                                               nameBn: 'পানি সম্পদ মন্ত্রণালয়',                                   acronym: 'MoWR',       website: 'https://mowr.gov.bd',            documentCount: 398  },
  { id: 'mola',       name: 'Ministry of Land',                                                          nameBn: 'ভূমি মন্ত্রণালয়',                                         acronym: 'MoL',        website: 'https://minland.gov.bd',         documentCount: 876  },
  { id: 'moef',       name: 'Ministry of Environment, Forest and Climate Change',                        nameBn: 'পরিবেশ, বন ও জলবায়ু পরিবর্তন মন্ত্রণালয়',               acronym: 'MoEFCC',     website: 'https://moef.gov.bd',            documentCount: 987  },

  // ── Infrastructure & energy ──────────────────────────────────────────────
  { id: 'mopemr',     name: 'Ministry of Power, Energy and Mineral Resources',                           nameBn: 'বিদ্যুৎ, জ্বালানি ও খনিজ সম্পদ মন্ত্রণালয়',             acronym: 'MoPEMR',     website: 'https://powerdivision.gov.bd',   documentCount: 1156 },
  { id: 'mortb',      name: 'Ministry of Road Transport and Bridges',                                    nameBn: 'সড়ক পরিবহন ও সেতু মন্ত্রণালয়',                           acronym: 'MoRTB',      website: 'https://moritb.gov.bd',          documentCount: 1198 },
  { id: 'morailways', name: 'Ministry of Railways',                                                      nameBn: 'রেলপথ মন্ত্রণালয়',                                        acronym: 'MoRailways', website: 'https://railway.gov.bd',         documentCount: 254  },
  { id: 'mos',        name: 'Ministry of Shipping',                                                      nameBn: 'নৌপরিবহন মন্ত্রণালয়',                                    acronym: 'MoS',        website: 'https://moship.gov.bd',          documentCount: 154  },
  { id: 'mocat',      name: 'Ministry of Civil Aviation and Tourism',                                    nameBn: 'বেসামরিক বিমান পরিবহন ও পর্যটন মন্ত্রণালয়',             acronym: 'MoCAT',      website: 'https://mocat.gov.bd',           documentCount: 187  },
  { id: 'mohpw',      name: 'Ministry of Housing and Public Works',                                      nameBn: 'গৃহায়ন ও গণপূর্ত মন্ত্রণালয়',                            acronym: 'MoHPW',      website: 'https://mohpw.gov.bd',           documentCount: 276  },

  // ── Digital & science ────────────────────────────────────────────────────
  { id: 'moict',      name: 'Ministry of Posts, Telecommunications and IT',                              nameBn: 'ডাক, টেলিযোগাযোগ ও তথ্যপ্রযুক্তি মন্ত্রণালয়',           acronym: 'MoICT',      website: 'https://moptcit.gov.bd',         documentCount: 543  },
  { id: 'moscitech',  name: 'Ministry of Science and Technology',                                        nameBn: 'বিজ্ঞান ও প্রযুক্তি মন্ত্রণালয়',                         acronym: 'MoST',       website: 'https://most.gov.bd',            documentCount: 412  },
  { id: 'moi',        name: 'Ministry of Information and Broadcasting',                                  nameBn: 'তথ্য ও সম্প্রচার মন্ত্রণালয়',                             acronym: 'MoI',        website: 'https://moi.gov.bd',             documentCount: 312  },

  // ── Local & regional ─────────────────────────────────────────────────────
  { id: 'molgrdc',    name: 'Ministry of Local Government, Rural Development and Co-operatives',         nameBn: 'স্থানীয় সরকার, পল্লী উন্নয়ন ও সমবায় মন্ত্রণালয়',       acronym: 'MoLGRDC',    website: 'https://lgd.gov.bd',             documentCount: 1350 },
  { id: 'modmr',      name: 'Ministry of Disaster Management and Relief',                                nameBn: 'দুর্যোগ ব্যবস্থাপনা ও ত্রাণ মন্ত্রণালয়',                acronym: 'MoDMR',      website: 'https://modmr.gov.bd',           documentCount: 231  },
  { id: 'mochta',     name: 'Ministry of Chittagong Hill Tracts Affairs',                                nameBn: 'পার্বত্য চট্টগ্রাম বিষয়ক মন্ত্রণালয়',                    acronym: 'MoCHTA',     website: 'https://mochta.gov.bd',          documentCount: 143  },
]

export async function ministryRoutes(app) {
  app.get('/ministries', {
    schema: {
      response: {
        200: {
          type: 'object',
          properties: {
            data:  { type: 'array', items: ministryShape },
            total: { type: 'integer' },
          },
        },
      },
    },
  }, async (_req, reply) => {
    const sql = getDb()
    if (sql) {
      const rows = await sql`
        SELECT
          m.id,
          m.name_en         AS name,
          m.name_bn         AS "nameBn",
          m.acronym,
          m.website_url     AS website,
          COUNT(d.id)::int  AS "documentCount"
        FROM ministries m
        LEFT JOIN documents d ON d.ministry_id = m.id AND d.is_current = true
        WHERE m.is_active = true
        GROUP BY m.id
        ORDER BY m.name_en
      `
      return reply.send({ data: rows, total: rows.length })
    }
    reply.send({ data: MINISTRIES, total: MINISTRIES.length })
  })

  app.get('/ministries/:id', {
    schema: {
      params: {
        type: 'object',
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
      response: {
        200: ministryShape,
      },
    },
  }, async (request, reply) => {
    const sql = getDb()
    if (sql) {
      const [row] = await sql`
        SELECT
          m.id,
          m.name_en         AS name,
          m.name_bn         AS "nameBn",
          m.acronym,
          m.website_url     AS website,
          COUNT(d.id)::int  AS "documentCount"
        FROM ministries m
        LEFT JOIN documents d ON d.ministry_id = m.id AND d.is_current = true
        WHERE m.id = ${request.params.id}
        GROUP BY m.id
      `
      if (!row) throw app.httpErrors.notFound(`Ministry '${request.params.id}' not found`)
      return reply.send(row)
    }
    const ministry = MINISTRIES.find(m => m.id === request.params.id)
    if (!ministry) throw app.httpErrors.notFound(`Ministry '${request.params.id}' not found`)
    reply.send(ministry)
  })
}
