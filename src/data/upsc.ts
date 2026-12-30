/** Topic list follows the published UPSC syllabus headings, split into study-sized topics. */
export type Subject = { id: string; name: string; paper: string; hue: string; topics: string[] };
const t = (s: string) => s.split('|');
export const SUBJECTS: Subject[] = [
  { id: 'polity', name: 'Polity', paper: 'Prelims GS I, Mains GS II', hue: '#7d2f2a', topics: t('Making of the Constitution|Preamble and features|Fundamental Rights|Directive Principles|Fundamental Duties|Amendment and basic structure|President and Governor|Prime Minister and Council|Parliament|State legislatures|Supreme Court and High Courts|Federalism and Centre–State relations|Emergency provisions|Panchayats and Municipalities|Constitutional bodies|Statutory and other bodies|Elections and parties') },
  { id: 'history', name: 'Modern History', paper: 'Prelims GS I, Mains GS I', hue: '#80552a', topics: t('Decline of the Mughals|British expansion|Economic impact of British rule|Revolt of 1857|Social and religious reform|Early nationalism and Congress|Swadeshi and Home Rule|Gandhian movements|Revolutionaries and the Left|Acts and constitutional reforms|Quit India to Partition|After Independence') },
  { id: 'culture', name: 'Ancient, Medieval, Culture', paper: 'Prelims GS I, Mains GS I', hue: '#8a6a35', topics: t('Indus Valley|Vedic age|Buddhism and Jainism|Mauryas and after|Guptas and Harsha|Cholas and the South|Delhi Sultanate|Vijayanagara and Bahmani|Mughal empire|Bhakti and Sufi|Temple architecture|Painting, music and dance') },
  { id: 'geo', name: 'Geography', paper: 'Prelims GS I, Mains GS I', hue: '#2f5b4d', topics: t('Interior of the Earth|Landforms and plates|Atmosphere and winds|Monsoon|Oceans and currents|Indian physiography|Rivers and drainage|Soils and vegetation|Agriculture and irrigation|Minerals and industry|Population and settlement|World mapping') },
  { id: 'economy', name: 'Economy', paper: 'Prelims GS I, Mains GS III', hue: '#27465f', topics: t('National income|Money and banking|Monetary policy and inflation|Budget and fiscal policy|Taxation and GST|External sector|Agriculture and food security|Industry and infrastructure|Poverty and employment|Inclusive growth|Capital markets|International institutions') },
  { id: 'env', name: 'Environment', paper: 'Prelims GS I, Mains GS III', hue: '#3f6334', topics: t('Ecology basics|Biodiversity hotspots|Protected areas|Species in the news|Climate change|Pollution|Environmental laws|Conventions and summits|Wetlands and Ramsar sites|Renewable energy') },
  { id: 'sci', name: 'Science and Technology', paper: 'Prelims GS I, Mains GS III', hue: '#45406f', topics: t('Everyday physics|Chemistry around us|Human biology and disease|Biotechnology|Space programme|Defence technology|Nuclear programme|Computing and AI|Intellectual property|Health and vaccines') },
  { id: 'csat', name: 'CSAT', paper: 'Prelims GS II, qualifying at 33%', hue: '#5a5148', topics: t('Comprehension|Logical reasoning|Number system|Percentages and averages|Time, speed and work|Ratio and mixtures|Permutation and probability|Data interpretation|Decision making') },
  { id: 'society', name: 'Indian Society', paper: 'Mains GS I', hue: '#76405a', topics: t('Features of Indian society|Diversity|Role of women|Population issues|Urbanisation|Effects of globalisation|Communalism and regionalism|Secularism and social empowerment') },
  { id: 'gov', name: 'Governance and World Affairs', paper: 'Mains GS II', hue: '#2c5563', topics: t('Transparency and accountability|e-Governance|Civil services|Welfare schemes|Health and education|India and neighbours|Groupings and agreements|International institutions|Indian diaspora') },
  { id: 'sec', name: 'Security and Disaster', paper: 'Mains GS III', hue: '#4c3a30', topics: t('Extremism and development|Border management|Cyber security|Money laundering|Organised crime and terror|Security forces|Disaster management') },
  { id: 'ethics', name: 'Ethics', paper: 'Mains GS IV', hue: '#6b5a24', topics: t('Ethics and human interface|Attitude|Aptitude and values|Emotional intelligence|Thinkers and moral philosophers|Public service ethics|Probity in governance|Case studies') },
  { id: 'essay', name: 'Essay', paper: 'Mains Paper I', hue: '#5b2f45', topics: t('Structure and flow|Philosophical themes|Social themes|Economic themes|Quotes and examples|Full-length practice') },
];
/** Fact cards: front | back. Checked against the text of the Constitution of India. */
const deck = (id: string, name: string, s: string) => s.trim().split('\n').map((l, i) => { const [f, b] = l.split('|'); return { id: `${id}${i}`, deck: name, f: f.trim(), b: b.trim() }; });
export const CARDS = [
  ...deck('a', 'Articles', `Article 1|India, that is Bharat, shall be a Union of States
Article 3|Formation of new States and alteration of areas, boundaries or names
Article 12|Definition of the State, for Fundamental Rights
Article 13|Laws inconsistent with Fundamental Rights are void
Article 14|Equality before law and equal protection of the laws
Article 15|No discrimination on grounds of religion, race, caste, sex or place of birth
Article 16|Equality of opportunity in public employment
Article 17|Abolition of untouchability
Article 18|Abolition of titles
Article 19|Six freedoms, including speech, assembly and movement
Article 20|Protection in respect of conviction: no double jeopardy, no self-incrimination
Article 21|Protection of life and personal liberty
Article 21A|Free and compulsory education for children aged 6 to 14
Article 22|Protection against arrest and detention in certain cases
Article 23|Prohibition of trafficking and forced labour
Article 24|No child below 14 in factories, mines or hazardous work
Article 25|Freedom of conscience and to profess, practise and propagate religion
Article 29|Protection of interests of minorities
Article 30|Right of minorities to establish and run educational institutions
Article 32|Right to constitutional remedies in the Supreme Court
Article 39A|Equal justice and free legal aid
Article 40|Organisation of village panchayats
Article 44|Uniform civil code for citizens
Article 50|Separation of judiciary from executive
Article 51A|Fundamental Duties
Article 72|President’s power to pardon
Article 76|Attorney General for India
Article 110|Definition of Money Bills
Article 112|Annual Financial Statement (the Budget)
Article 123|President’s power to issue Ordinances
Article 143|President’s power to consult the Supreme Court
Article 148|Comptroller and Auditor General of India
Article 161|Governor’s power to pardon
Article 213|Governor’s power to issue Ordinances
Article 226|High Courts’ power to issue writs
Article 249|Parliament may legislate on a State List matter in the national interest
Article 280|Finance Commission
Article 300A|Right to property as a legal right
Article 312|All-India Services
Article 315|Public Service Commissions for the Union and the States
Article 324|Election Commission: superintendence of elections
Article 338|National Commission for Scheduled Castes
Article 343|Official language of the Union
Article 352|National Emergency
Article 356|President’s Rule in a State
Article 360|Financial Emergency
Article 368|Power of Parliament to amend the Constitution`),
  ...deck('s', 'Schedules', `First Schedule|States and Union Territories
Second Schedule|Salaries and allowances of the President, Governors, Speakers, Judges and CAG
Third Schedule|Forms of oaths and affirmations
Fourth Schedule|Allocation of Rajya Sabha seats
Fifth Schedule|Administration of Scheduled Areas and Scheduled Tribes
Sixth Schedule|Tribal areas in Assam, Meghalaya, Tripura and Mizoram
Seventh Schedule|Union, State and Concurrent Lists
Eighth Schedule|Recognised languages (22)
Ninth Schedule|Acts protected from challenge on certain grounds; added by the 1st Amendment
Tenth Schedule|Disqualification on grounds of defection; added by the 52nd Amendment
Eleventh Schedule|29 subjects for Panchayats; added by the 73rd Amendment
Twelfth Schedule|18 subjects for Municipalities; added by the 74th Amendment`),
  ...deck('m', 'Amendments', `1st Amendment, 1951|Added the Ninth Schedule and Article 15(4)
7th Amendment, 1956|Reorganised States on the basis of the States Reorganisation Act
42nd Amendment, 1976|Added Socialist, Secular and Integrity to the Preamble; added Fundamental Duties
44th Amendment, 1978|Property ceased to be a Fundamental Right; armed rebellion replaced internal disturbance
52nd Amendment, 1985|Anti-defection law
61st Amendment, 1988|Voting age lowered from 21 to 18
73rd Amendment, 1992|Constitutional status for Panchayats
74th Amendment, 1992|Constitutional status for Municipalities
86th Amendment, 2002|Right to education: Article 21A
101st Amendment, 2016|Goods and Services Tax
103rd Amendment, 2019|10% reservation for economically weaker sections
106th Amendment, 2023|One-third reservation for women in the Lok Sabha and State Assemblies`),
  ...deck('j', 'Judgments', `Kesavananda Bharati, 1973|Basic structure doctrine
Golaknath, 1967|Parliament cannot take away Fundamental Rights by amendment
Maneka Gandhi, 1978|Procedure under Article 21 must be just, fair and reasonable
Minerva Mills, 1980|Limited amending power and harmony of Parts III and IV are basic structure
S. R. Bommai, 1994|Limits on President’s Rule; floor test; secularism is basic structure
Indra Sawhney, 1992|27% OBC reservation upheld; 50% ceiling; creamy layer
Vishaka, 1997|Guidelines against sexual harassment at the workplace
K. S. Puttaswamy, 2017|Privacy is a Fundamental Right
Shreya Singhal, 2015|Struck down Section 66A of the IT Act
Navtej Singh Johar, 2018|Decriminalised consensual same-sex relations`),
];
export type Q = { id: string; s: string; q: string; o: string[]; a: number; why: string };
const q = (s: string, text: string, o: string, a: number, why: string): Omit<Q, 'id'> => ({ s, q: text, o: o.split('|'), a, why });
/** Original practice questions written for XVII. These are not past UPSC questions. */
export const QS: Q[] = [
  q('polity', 'Which writ is issued to release a person from unlawful detention?', 'Mandamus|Habeas corpus|Certiorari|Quo warranto', 1, 'Habeas corpus means “you may have the body”. Mandamus orders a duty to be done, certiorari quashes an order, and quo warranto questions the right to hold an office.'),
  q('polity', 'A Money Bill can be introduced in:', 'Either House of Parliament|The Lok Sabha only|The Rajya Sabha only|A joint sitting only', 1, 'Article 109 says a Money Bill shall not be introduced in the Council of States. It also needs the President’s recommendation under Article 117.'),
  q('polity', 'Fundamental Duties were added to the Constitution on the recommendation of the:', 'Sarkaria Commission|Balwant Rai Mehta Committee|Swaran Singh Committee|Rajamannar Committee', 2, 'The Swaran Singh Committee, 1976. The 42nd Amendment then added Part IVA. The others deal with Centre–State relations or panchayats.'),
  q('polity', 'Consider these statements about the Rajya Sabha. 1. It is not subject to dissolution. 2. One-third of its members retire every second year. Which are correct?', '1 only|2 only|Both 1 and 2|Neither 1 nor 2', 2, 'Both come from Article 83(1): the House is permanent, with about a third of members retiring every second year.'),
  q('polity', 'Who presides over a joint sitting of the two Houses of Parliament?', 'The President|The Vice-President|The Speaker of the Lok Sabha|The Prime Minister', 2, 'Under Article 118(4) the Speaker presides. The Chairman of the Rajya Sabha does not preside over a joint sitting.'),
  q('polity', 'The Finance Commission is constituted by the:', 'Parliament|President|Union Finance Minister|NITI Aayog', 1, 'Article 280: the President constitutes it every fifth year, or earlier if needed.'),
  q('polity', 'A proclamation of National Emergency must be approved by both Houses within:', '14 days|One month|Two months|Six months', 1, 'One month, since the 44th Amendment. It was two months before that. President’s Rule still has two months.'),
  q('polity', 'Which Fundamental Rights cannot be suspended even during a National Emergency?', 'Articles 14 and 19|Articles 19 and 21|Articles 20 and 21|Articles 21 and 32', 2, 'The 44th Amendment protected Articles 20 and 21 from suspension under Article 359.'),
  q('polity', 'The oath of office to the President of India is administered by the:', 'Vice-President|Prime Minister|Chief Justice of India|Speaker of the Lok Sabha', 2, 'Article 60: the Chief Justice of India or, in their absence, the senior-most available judge of the Supreme Court.'),
  q('history', 'The Permanent Settlement of 1793 was introduced under:', 'Warren Hastings|Lord Cornwallis|Lord Wellesley|Lord Dalhousie', 1, 'Cornwallis fixed land revenue permanently with the zamindars in Bengal, Bihar and Orissa.'),
  q('history', 'Who founded the Satyashodhak Samaj in 1873?', 'Jyotirao Phule|B. R. Ambedkar|M. G. Ranade|Gopal Ganesh Agarkar', 0, 'Jyotirao Phule founded it in Pune to work against caste oppression.'),
  q('history', 'The Lucknow Pact of 1916 was an agreement between the:', 'Moderates and the British|Congress and the Muslim League|Congress and the Swaraj Party|Princes and the Congress', 1, 'It set out joint constitutional demands and accepted separate electorates. The Moderates and Extremists also reunited at Lucknow that year.'),
  q('history', 'Which event led Gandhi to withdraw the Non-Cooperation Movement?', 'Jallianwala Bagh|Chauri Chaura|Kakori|Simon Commission', 1, 'In February 1922 a crowd set fire to the police station at Chauri Chaura, killing policemen.'),
  q('history', 'Dyarchy in the provinces was introduced by the:', 'Indian Councils Act, 1909|Government of India Act, 1919|Government of India Act, 1935|Indian Independence Act, 1947', 1, 'The 1919 Act split provincial subjects into reserved and transferred. The 1935 Act ended provincial dyarchy and brought it to the Centre on paper.'),
  q('history', 'Purna Swaraj was adopted as the goal of the Congress at which session?', 'Calcutta, 1928|Lahore, 1929|Karachi, 1931|Haripura, 1938', 1, 'The Lahore session, with Jawaharlal Nehru as president. 26 January 1930 was then observed as Independence Day.'),
  q('culture', 'The Great Bath was found at:', 'Harappa|Mohenjo-daro|Lothal|Kalibangan', 1, 'Mohenjo-daro, in Sindh. Lothal is known for its dockyard and Kalibangan for a ploughed field.'),
  q('culture', 'The Brihadisvara Temple at Thanjavur was built by:', 'Rajendra Chola I|Rajaraja Chola I|Kulottunga I|Narasimhavarman II', 1, 'Rajaraja I completed it around 1010 CE. Rajendra I built the temple of the same name at Gangaikonda Cholapuram.'),
  q('culture', 'Kathakali is a classical dance-drama of:', 'Tamil Nadu|Karnataka|Kerala|Andhra Pradesh', 2, 'Kerala. Bharatanatyam belongs to Tamil Nadu and Kuchipudi to Andhra Pradesh.'),
  q('culture', 'Who wrote the Arthashastra, by tradition?', 'Megasthenes|Kautilya|Kalidasa|Banabhatta', 1, 'Kautilya, also called Chanakya. Megasthenes wrote Indica and Banabhatta wrote Harshacharita.'),
  q('geo', 'Black cotton soil in India is mainly derived from:', 'Granite|Basaltic lava|Sandstone|River alluvium', 1, 'Regur forms from the weathering of Deccan basalt. It is rich in clay and holds moisture well.'),
  q('geo', 'Which of these rivers flows into the Arabian Sea?', 'Godavari|Mahanadi|Narmada|Kaveri', 2, 'The Narmada flows west through a rift valley. The other three drain into the Bay of Bengal.'),
  q('geo', 'The Tropic of Cancer does NOT pass through:', 'Rajasthan|Odisha|Jharkhand|Mizoram', 1, 'It crosses Gujarat, Rajasthan, Madhya Pradesh, Chhattisgarh, Jharkhand, West Bengal, Tripura and Mizoram. Odisha lies just south of it.'),
  q('geo', 'El Niño refers to unusual warming of surface waters in the:', 'Bay of Bengal|North Atlantic|Central and eastern equatorial Pacific|Southern Indian Ocean', 2, 'It often weakens the Indian monsoon, though not every El Niño year brings drought.'),
  q('geo', 'The Coriolis force is zero at the:', 'Poles|Equator|Tropics|Arctic Circle', 1, 'It depends on the sine of latitude, so it is zero at the Equator and greatest at the poles.'),
  q('economy', 'When the RBI raises the repo rate, the usual aim is to:', 'Raise inflation|Bring down inflation|Increase government spending|Lower the exchange rate', 1, 'Costlier borrowing slows credit and demand, which eases price pressure.'),
  q('economy', 'Fiscal deficit is:', 'Revenue expenditure minus revenue receipts|Total expenditure minus total receipts excluding borrowings|Imports minus exports|Interest payments minus tax receipts', 1, 'The first option is the revenue deficit. Fiscal deficit shows the government’s total borrowing need.'),
  q('economy', 'The GST Council is chaired by the:', 'Prime Minister|Union Finance Minister|RBI Governor|Cabinet Secretary', 1, 'Article 279A makes the Union Finance Minister the chairperson, with State ministers as members.'),
  q('economy', 'The Monetary Policy Committee of the RBI has how many members?', 'Four|Five|Six|Seven', 2, 'Six: three from the RBI and three appointed by the Central Government. The Governor has a casting vote.'),
  q('economy', 'Headline retail inflation in India is measured by the:', 'WPI|CPI (Combined)|GDP deflator|Index of Industrial Production', 1, 'The inflation target is set in terms of CPI (Combined), released by the National Statistics Office.'),
  q('env', 'The Montreal Protocol deals with:', 'Hazardous waste|Ozone-depleting substances|Migratory species|Wetlands', 1, 'Signed in 1987. The Basel Convention covers hazardous waste, Bonn covers migratory species and Ramsar covers wetlands.'),
  q('env', 'The energy available as we move up a food chain:', 'Increases|Decreases|Stays the same|First rises, then falls', 1, 'Only about a tenth of the energy passes to the next level, so the energy pyramid is always upright.'),
  q('env', 'Which was the first national park set up in India?', 'Kaziranga|Jim Corbett|Bandipur|Gir', 1, 'It was set up in 1936 as Hailey National Park, in present-day Uttarakhand.'),
  q('env', 'The hangul, or Kashmir stag, is mainly found in:', 'Dachigam National Park|Hemis National Park|Keibul Lamjao National Park|Namdapha National Park', 0, 'Dachigam. Hemis is known for the snow leopard and Keibul Lamjao for the sangai.'),
  q('sci', 'Deficiency of vitamin D in children causes:', 'Scurvy|Rickets|Beriberi|Night blindness', 1, 'Scurvy comes from lack of vitamin C, beriberi from B1 and night blindness from vitamin A.'),
  q('sci', 'Chandrayaan-3 landed on the Moon in:', 'July 2019|August 2023|September 2023|January 2024', 1, 'On 23 August 2023, near the lunar south pole.'),
  q('sci', 'CRISPR-Cas9 is a tool for:', 'Editing genes|Imaging the brain|Storing data|Purifying water', 0, 'A guide RNA leads the Cas9 enzyme to a chosen place in the DNA, where it cuts.'),
  q('sci', 'Which gas makes up most of the Earth’s atmosphere?', 'Oxygen|Argon|Nitrogen|Carbon dioxide', 2, 'Nitrogen is about 78%, oxygen about 21% and argon a little under 1%.'),
  q('csat', 'A train 150 m long passes a pole in 9 seconds. Its speed is:', '50 km/h|54 km/h|60 km/h|66 km/h', 2, '150 ÷ 9 = 16.67 m/s. Multiply by 3.6 to get 60 km/h.'),
  q('csat', 'If 6 workers finish a job in 12 days, 9 workers finish it in:', '6 days|8 days|9 days|18 days', 1, 'The work is 72 worker-days. 72 ÷ 9 = 8 days.'),
  q('csat', 'A price rises by 20% and then falls by 20%. The net change is:', 'No change|A 4% fall|A 4% rise|A 2% fall', 1, '1.20 × 0.80 = 0.96, which is a 4% fall.'),
].map((x, i) => ({ ...x, id: 'q' + i }));
export const PROMPTS = [
  ['GS II', 'The Governor’s office is meant to be a bridge between the Union and the States. Examine where it has fallen short, and suggest reforms.', 15, 250],
  ['GS I', 'Why did the national movement gain a mass base only after 1919? Discuss.', 10, 150],
  ['GS III', 'Food inflation is hard to manage through monetary policy alone. Explain with reference to India.', 15, 250],
  ['GS IV', 'What does it mean for a civil servant to be impartial and yet compassionate? Illustrate with an example.', 10, 150],
  ['GS I', 'Discuss how rapid urbanisation is changing the Indian family.', 10, 150],
  ['GS III', 'Disaster preparedness in India still leans on relief rather than prevention. Critically examine.', 15, 250],
  ['GS II', 'Has the Right to Information Act changed the culture of public offices? Give reasons.', 10, 150],
  ['Essay', 'A river does not argue with the stone; it goes around.', 125, 1100],
] as [string, string, number, number][];
