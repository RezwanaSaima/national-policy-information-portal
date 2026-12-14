"""
Sample Bangladesh government policy documents for initial seeding.
Text is drawn from publicly available official government policy summaries.
"""
from __future__ import annotations

# Each entry: (text_en, text_bn, metadata)
# metadata keys match the Qdrant payload schema in ingest/collection.py
SAMPLE_CHUNKS: list[dict] = [
    {
        "text": (
            "The National Education Policy 2010 of Bangladesh was formulated to create a "
            "skilled, knowledge-based, and enlightened nation. The policy aims to achieve "
            "universal primary education, eliminate illiteracy, and develop a secular, "
            "humane, and scientific educational system. It introduces compulsory primary "
            "education up to grade 8 and promotes mother tongue-based multilingual education. "
            "The policy allocates at least 20% of the national budget to education. Technical "
            "and vocational education is emphasized to meet national manpower requirements. "
            "A unified curriculum is introduced from pre-primary to class V."
        ),
        "document_title": "National Education Policy 2010",
        "document_title_bn": "জাতীয় শিক্ষানীতি ২০১০",
        "ministry_name": "Ministry of Education",
        "ministry_id": "moe",
        "document_type": "policy",
        "document_id": "seed-edu-001",
        "date": "2010-05-31",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://moedu.gov.bd/",
    },
    {
        "text": (
            "The National Education Policy 2010 provides for free and compulsory education "
            "at the primary level for all children. Secondary education will be for four years "
            "(class VI-IX) and higher secondary for two years (class XI-XII). The policy "
            "mandates physical education, creative arts, and moral education at all levels. "
            "It prohibits private coaching by teachers during school hours and emphasises "
            "regular in-service teacher training. A Teachers' Commission is established to "
            "oversee recruitment, training and professional standards. The policy also "
            "stresses digital literacy and ICT education from primary level."
        ),
        "document_title": "National Education Policy 2010",
        "document_title_bn": "জাতীয় শিক্ষানীতি ২০১০",
        "ministry_name": "Ministry of Education",
        "ministry_id": "moe",
        "document_type": "policy",
        "document_id": "seed-edu-001",
        "date": "2010-05-31",
        "language": "EN",
        "chunk_index": 1,
        "page": 2,
        "file_url": "https://moedu.gov.bd/",
    },
    {
        "text": (
            "The Bangladesh Labour Act 2006 (Act No. 42 of 2006) consolidates and amends "
            "the laws relating to employment of labour, labour relations, environment of work, "
            "safety and health at work. The Act sets the minimum working age at 14 years for "
            "light work and 18 years for hazardous work. Standard working hours are 8 hours "
            "per day and 48 hours per week. Workers are entitled to one paid rest day per week. "
            "Annual leave entitlement is one day for every 18 days of work in a factory. "
            "Maternity leave is 16 weeks (8 weeks before and 8 weeks after delivery) with "
            "full wages. The Act requires employers to provide health and safety measures "
            "including fire prevention, sanitation, and first aid facilities."
        ),
        "document_title": "Bangladesh Labour Act 2006",
        "document_title_bn": "বাংলাদেশ শ্রম আইন ২০০৬",
        "ministry_name": "Ministry of Labour and Employment",
        "ministry_id": "mle",
        "document_type": "act",
        "document_id": "seed-lab-001",
        "date": "2006-10-11",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://mole.gov.bd/",
    },
    {
        "text": (
            "Under the Bangladesh Labour Act 2006, every worker is entitled to a minimum "
            "wage fixed by the Minimum Wage Board. Trade unions have the right to collective "
            "bargaining at the enterprise level. Strikes and lockouts are regulated — a 21-day "
            "notice must be given before any strike in essential services. The Act establishes "
            "Labour Courts at the district level to resolve disputes. Overtime pay is double "
            "the normal wage. Workers in factories with 25 or more workers are entitled to "
            "participation in profit sharing through a Workers Welfare Fund (5% of net profit). "
            "Dismissal without cause entitles the worker to 30 days' compensation per year of service."
        ),
        "document_title": "Bangladesh Labour Act 2006",
        "document_title_bn": "বাংলাদেশ শ্রম আইন ২০০৬",
        "ministry_name": "Ministry of Labour and Employment",
        "ministry_id": "mle",
        "document_type": "act",
        "document_id": "seed-lab-001",
        "date": "2006-10-11",
        "language": "EN",
        "chunk_index": 1,
        "page": 3,
        "file_url": "https://mole.gov.bd/",
    },
    {
        "text": (
            "The National Health Policy 2011 of Bangladesh aims to establish a universal, "
            "equitable, and quality health system accessible to all citizens. The policy "
            "commits to achieving Millennium Development Goals and Health for All targets. "
            "Primary healthcare is the cornerstone — community clinics (one per 6,000 "
            "population) provide basic health services at the grassroots level. The policy "
            "mandates free healthcare at public hospitals for the poor and marginalised. "
            "Essential medicines are to be made available at all public health facilities "
            "free of charge. The policy emphasises maternal and child health, nutrition, "
            "and control of communicable diseases including tuberculosis, malaria, and HIV/AIDS."
        ),
        "document_title": "National Health Policy 2011",
        "document_title_bn": "জাতীয় স্বাস্থ্য নীতি ২০১১",
        "ministry_name": "Ministry of Health and Family Welfare",
        "ministry_id": "mohfw",
        "document_type": "policy",
        "document_id": "seed-health-001",
        "date": "2011-03-14",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://mohfw.gov.bd/",
    },
    {
        "text": (
            "Under the National Health Policy 2011, all public hospitals must maintain "
            "bed occupancy reports and submit them to the Directorate General of Health "
            "Services (DGHS). The policy targets a doctor-to-patient ratio of 1:2000 "
            "by 2021. Medical education reforms include upgrading district hospitals to "
            "teaching hospitals. Telemedicine is promoted to extend specialist services "
            "to rural areas. The policy mandates tobacco control in line with FCTC "
            "obligations. Public-private partnerships (PPP) are encouraged for specialized "
            "medical services. Vaccination coverage targets 100% immunization for all "
            "children under the Expanded Programme on Immunization (EPI)."
        ),
        "document_title": "National Health Policy 2011",
        "document_title_bn": "জাতীয় স্বাস্থ্য নীতি ২০১১",
        "ministry_name": "Ministry of Health and Family Welfare",
        "ministry_id": "mohfw",
        "document_type": "policy",
        "document_id": "seed-health-001",
        "date": "2011-03-14",
        "language": "EN",
        "chunk_index": 1,
        "page": 4,
        "file_url": "https://mohfw.gov.bd/",
    },
    {
        "text": (
            "The Right to Information Act 2009 (RTI Act) of Bangladesh guarantees every "
            "citizen the right to obtain information from any government authority. Any "
            "citizen may submit a written request to the Information Officer of a government "
            "body. The authority must respond within 20 working days (or 30 days if the "
            "information concerns life or liberty). The Information Commission, an independent "
            "body, adjudicates complaints. Information that may be withheld includes matters "
            "of national security, personal privacy, and ongoing court proceedings. "
            "All government authorities must proactively disclose 20 categories of information "
            "on their websites annually. Failure to provide information attracts penalties "
            "including fines and disciplinary action."
        ),
        "document_title": "Right to Information Act 2009",
        "document_title_bn": "তথ্য অধিকার আইন ২০০৯",
        "ministry_name": "Cabinet Division",
        "ministry_id": "mopa",
        "document_type": "act",
        "document_id": "seed-rti-001",
        "date": "2009-04-05",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://cabinet.gov.bd/",
    },
    {
        "text": (
            "বাংলাদেশের জাতীয় শিক্ষানীতি ২০১০ অনুযায়ী, প্রাথমিক শিক্ষা অষ্টম শ্রেণি পর্যন্ত "
            "বাধ্যতামূলক এবং অবৈতনিক। সকল শিশুর জন্য প্রাথমিক শিক্ষা নিশ্চিত করতে সরকার "
            "উপবৃত্তি প্রদান করে। মাধ্যমিক শিক্ষা চার বছরের (নবম-দশম শ্রেণি) এবং উচ্চ "
            "মাধ্যমিক দুই বছরের (একাদশ-দ্বাদশ শ্রেণি)। কারিগরি ও বৃত্তিমূলক শিক্ষার উপর "
            "বিশেষ গুরুত্ব দেওয়া হয়েছে। শিক্ষার মান উন্নয়নে ধারাবাহিক মূল্যায়ন পদ্ধতি "
            "চালু করা হয়েছে। ডিজিটাল বাংলাদেশ গড়ার লক্ষ্যে তথ্য ও যোগাযোগ প্রযুক্তি "
            "শিক্ষা বাধ্যতামূলক করা হয়েছে।"
        ),
        "document_title": "National Education Policy 2010",
        "document_title_bn": "জাতীয় শিক্ষানীতি ২০১০",
        "ministry_name": "Ministry of Education",
        "ministry_id": "moe",
        "document_type": "policy",
        "document_id": "seed-edu-002",
        "date": "2010-05-31",
        "language": "BN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://moedu.gov.bd/",
    },
    {
        "text": (
            "বাংলাদেশ শ্রম আইন ২০০৬ অনুযায়ী, প্রতিটি শ্রমিক নিম্নতম মজুরি পাওয়ার "
            "অধিকারী। নিম্নতম মজুরি বোর্ড প্রতি শিল্প সেক্টরের জন্য আলাদাভাবে মজুরি "
            "নির্ধারণ করে। কারখানায় দৈনিক ৮ ঘণ্টা এবং সাপ্তাহিক ৪৮ ঘণ্টার বেশি কাজ "
            "করানো যাবে না। অতিরিক্ত কাজের জন্য সাধারণ মজুরির দ্বিগুণ হারে পারিশ্রমিক "
            "প্রদান করতে হবে। মাতৃত্বকালীন ছুটি ১৬ সপ্তাহ এবং পূর্ণ বেতন প্রদান বাধ্যতামূলক। "
            "২৫ বা তার বেশি শ্রমিক কর্মরত প্রতিষ্ঠানে শ্রমিক কল্যাণ তহবিল গঠন করতে হবে।"
        ),
        "document_title": "Bangladesh Labour Act 2006",
        "document_title_bn": "বাংলাদেশ শ্রম আইন ২০০৬",
        "ministry_name": "Ministry of Labour and Employment",
        "ministry_id": "mle",
        "document_type": "act",
        "document_id": "seed-lab-002",
        "date": "2006-10-11",
        "language": "BN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://mole.gov.bd/",
    },
    {
        "text": (
            "The National Budget 2024-25 of Bangladesh was presented in June 2024 with a "
            "total outlay of BDT 7.97 trillion (approximately USD 72 billion). The budget "
            "allocates 15.7% of total expenditure to education and technology, making it "
            "the largest sectoral allocation. The health sector receives 5.4% of the total "
            "budget. Annual Development Programme (ADP) stands at BDT 2.65 trillion. "
            "Priority sectors include agriculture (BDT 356 billion), energy and power "
            "(BDT 290 billion), and transport and communications (BDT 871 billion). "
            "The social protection safety net receives BDT 1.36 trillion covering 39.4% "
            "of total national budget. Revenue target is set at BDT 5.41 trillion."
        ),
        "document_title": "National Budget 2024-25",
        "document_title_bn": "জাতীয় বাজেট ২০২৪-২৫",
        "ministry_name": "Ministry of Finance",
        "ministry_id": "mof",
        "document_type": "policy",
        "document_id": "seed-budget-2024",
        "date": "2024-06-06",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://mof.gov.bd/",
    },
    {
        "text": (
            "The National Digital Security Act 2018 (DSA) of Bangladesh provides legal "
            "framework for cybersecurity and digital offences. The Act establishes the "
            "Digital Security Agency under the Ministry of ICT. Offences include hacking, "
            "spreading malware, digital fraud, and publishing offensive content. Penalties "
            "range from 3 years to 14 years imprisonment depending on severity. The Act "
            "criminalizes the propagation of content that is offensive or threatens national "
            "unity. A Digital Security Council chaired by the Prime Minister coordinates "
            "national cybersecurity policy. Critical information infrastructure (CII) "
            "includes banking, telecommunications, energy and transport systems."
        ),
        "document_title": "Digital Security Act 2018",
        "document_title_bn": "ডিজিটাল নিরাপত্তা আইন ২০১৮",
        "ministry_name": "Ministry of Posts, Telecommunications and Information Technology",
        "ministry_id": "moict",
        "document_type": "act",
        "document_id": "seed-dsa-001",
        "date": "2018-10-08",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://ictd.gov.bd/",
    },
    {
        "text": (
            "The Bangladesh Environmental Conservation Act 1995 (amended 2010) regulates "
            "environmental protection and sustainable development. The Department of "
            "Environment (DoE) under the Ministry of Environment, Forest and Climate Change "
            "is the primary enforcement body. Industries must obtain Environmental Clearance "
            "Certificates (ECC) before commencing operations. Projects are categorized into "
            "four types (Green, Orange A, Orange B, Red) based on environmental impact. "
            "Red-category industries include tanneries, cement plants, power plants, and "
            "textile dyeing units. Environmental Impact Assessment (EIA) is mandatory for "
            "all Red-category projects. Violation of environmental standards attracts fines "
            "up to BDT 10 lakh and imprisonment up to 10 years."
        ),
        "document_title": "Bangladesh Environmental Conservation Act 1995",
        "document_title_bn": "বাংলাদেশ পরিবেশ সংরক্ষণ আইন ১৯৯৫",
        "ministry_name": "Ministry of Environment, Forest and Climate Change",
        "ministry_id": "moef",
        "document_type": "act",
        "document_id": "seed-env-001",
        "date": "1995-02-08",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://moef.gov.bd/",
    },
    {
        "text": (
            "The National Agriculture Policy 2018 of Bangladesh aims to ensure food security, "
            "increase agricultural productivity, and promote sustainable farming. The policy "
            "targets achieving rice self-sufficiency and reducing post-harvest losses to below "
            "10%. Subsidies on fertilizers (urea, TSP, MoP) are maintained to keep input "
            "costs affordable for smallholders. The policy promotes climate-smart agriculture "
            "including drought-tolerant, saline-tolerant, and flood-tolerant crop varieties. "
            "Agricultural credit at concessional rates (4% interest) is provided through "
            "commercial banks and Bangladesh Krishi Bank. The policy also promotes organic "
            "farming and safe food production."
        ),
        "document_title": "National Agriculture Policy 2018",
        "document_title_bn": "জাতীয় কৃষিনীতি ২০১৮",
        "ministry_name": "Ministry of Agriculture",
        "ministry_id": "moa",
        "document_type": "policy",
        "document_id": "seed-agri-001",
        "date": "2018-06-20",
        "language": "EN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://moa.gov.bd/",
    },
    {
        "text": (
            "তথ্য অধিকার আইন ২০০৯ অনুযায়ী, প্রতিটি সরকারি কর্তৃপক্ষে একজন দায়িত্বপ্রাপ্ত "
            "তথ্য কর্মকর্তা থাকবেন। যেকোনো নাগরিক নির্ধারিত ফরমে বা সাদা কাগজে লিখিত "
            "আবেদনের মাধ্যমে তথ্য চাইতে পারবেন। ২০ কার্যদিবসের মধ্যে তথ্য প্রদান করতে "
            "হবে। তথ্য প্রদানে ব্যর্থ হলে তথ্য কমিশনে অভিযোগ করা যাবে। তথ্য কমিশন "
            "স্বাধীন সংস্থা হিসেবে কাজ করে এবং এর সিদ্ধান্ত বাধ্যকর। প্রতি বছর "
            "সরকারি কর্তৃপক্ষকে ২০ ধরনের তথ্য স্বপ্রণোদিতভাবে ওয়েবসাইটে প্রকাশ করতে হবে।"
        ),
        "document_title": "Right to Information Act 2009",
        "document_title_bn": "তথ্য অধিকার আইন ২০০৯",
        "ministry_name": "Cabinet Division",
        "ministry_id": "mopa",
        "document_type": "act",
        "document_id": "seed-rti-002",
        "date": "2009-04-05",
        "language": "BN",
        "chunk_index": 0,
        "page": 1,
        "file_url": "https://cabinet.gov.bd/",
    },
]
