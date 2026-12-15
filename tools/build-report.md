# Career data build report

Built from OEWS May 2025 and O*NET db_31_0_excel.zip.

OEWS (May 2025): 825 detailed occupations with annual wages
- No OEWS state wage file in data/oews, so no local pay is built (see README, "Local pay")
Employment Projections: 831 occupations
- long hours: 716 occupations have a "more than 40 hours" share

## Calibration against hand-tuned careers
Each trait is rescaled with a straight-line fit from O*NET's measure to the hand-tuned values. r is how well they agree (1 = perfectly).

| Trait | Pairs | r | Scale |
|---|---|---|---|
| c | 40 | 0.82 | y = -0.14 + 1.08x |
| tr | 43 | – | rule by job family |
| s | 40 | 0.66 | y = -0.30 + 1.19x |
| cu | 40 | 0.50 | y = 0.23 + 0.75x |
| l | 40 | 0.61 | y = 0.06 + 0.72x |
| au | 40 | 0.16 | y = 0.10 + 0.61x |
| v | 40 | 0.24 | y = 0.43 + 0.50x |
| p | 40 | 0.37 | y = 0.32 + 0.56x |
| da | 40 | 0.74 | y = -0.55 + 1.34x |
| th | 40 | 0.73 | y = -0.02 + 1.21x |
| rp | 43 | – | rule by job family |
| h | 40 | 0.01 | y = 0.38 + 0.50x |
| o | 43 | 0.59 | y = 0.10 + 1.37x |
| w | 40 | 0.55 | y = -0.48 + 1.42x |
| pr | 40 | 0.47 | y = 0.14 + 0.72x |
| en | 42 | 0.36 | y = -0.23 + 0.63x |
| pu | 42 | 0.83 | y = 0.11 + 0.91x |
- override 11-9131 Postmasters and Mail Superintendents: {"pay":[88,97,107],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; less than 5 years of experience in a related job; then moderate-term on-the-job training. Postmasters are usually promoted from inside the Postal Service, after work as a clerk, carrier or supervisor."}
- override 11-9161 Emergency Management Directors: {"pay":[61,93,146],"edu":2,"ease":"Medium","d":{"tr":0.25},"trv":"Some","wlb":"Demanding"}
- override 11-9171 Funeral Home Managers: {"pay":[56,79,130],"edu":1,"ease":"Medium","step":"Typical entry: associate's degree; less than 5 years of experience in a related job. Most states require a funeral director license: an accredited mortuary science program, a 1–3 year apprenticeship, and a board exam."}
- override 13-1011 Agents and Business Managers of Artists, Performers, and Athletes: {"pay":[56,83,216],"edu":2,"ease":"Medium","step":"Typical entry: bachelor's degree; less than 5 years of experience in a related job. Sports agents must register with each league's players union (the NFL, for example, requires a graduate degree or years of negotiating experience, a fee and an exam); California licenses talent agencies."}
- override 13-1032 Insurance Appraisers, Auto Damage: {"pay":[62,78,97],"edu":1,"ease":"Easy","d":{"th":0.45},"trv":"Rare","wlb":"Demanding","step":"Typical entry: postsecondary nondegree award; then moderate-term on-the-job training. Many states license auto damage appraisers or adjusters, and employers usually want 3–5 years of collision estimating experience."}
- override 17-1012 Landscape Architects: {"pay":[59,80,117],"edu":2,"ease":"Medium","step":"Typical entry: bachelor's degree; then internship/residency. All 50 states require a license: the LARE exam plus supervised experience."}
- override 17-1021 Cartographers and Photogrammetrists: {"pay":[60,81,114],"edu":2,"ease":"Medium","d":{"c":0.3},"trv":"Rare","wlb":"Demanding"}
- override 17-2031 Bioengineers and Biomedical Engineers: {"pay":[79,109,152],"edu":2,"ease":"Medium","titles":"Biomedical Engineer, Process Engineer, Research Engineer"}
- override 17-2111 Health and Safety Engineers, Except Mining Safety Engineers and Inspectors: {"pay":[80,115,157],"edu":2,"ease":"Medium","step":"Typical entry: bachelor's degree. A PE license (FE exam, experience, then PE exam) and the CSP certification are common for moving up."}
- override 17-2131 Materials Engineers: {"pay":[80,113,159],"edu":2,"ease":"Medium","d":{"th":0.45},"trv":"Some","wlb":"Mixed"}
- override 17-2171 Petroleum Engineers: {"pay":[94,145,226],"edu":2,"ease":"Medium","d":{"tr":0.35},"trv":"Regular","wlb":"Demanding"}
- override 17-3013 Mechanical Drafters: {"pay":[53,72,96],"edu":1,"ease":"Easy","wlb":"Mixed"}
- override 17-3021 Aerospace Engineering and Operations Technologists and Technicians: {"pay":[63,83,118],"edu":1,"ease":"Easy","d":{"th":0.65},"trv":"Rare","wlb":"Demanding","step":"Typical entry: associate's degree. Defense jobs may require a security clearance, which usually means U.S. citizenship."}
- override 17-3025 Environmental Engineering Technologists and Technicians: {"pay":[44,60,86],"edu":1,"ease":"Medium","d":{"tr":0.25},"trv":"Some","wlb":"Demanding","step":"Typical entry: associate's degree. OSHA HAZWOPER safety training is often required."}
- override 17-3027 Mechanical Engineering Technologists and Technicians: {"pay":[54,75,97],"edu":1,"ease":"Easy","wlb":"Mixed"}
- override 17-3028 Calibration Technologists and Technicians: {"pay":[52,68,99],"edu":1,"ease":"Easy","d":{"tr":0.3},"trv":"Regular","wlb":"Mixed","step":"Typical entry: associate's degree. The ASQ Certified Calibration Technician (CCT) credential needs 3–5 years of experience."}
- override 19-1012 Food Scientists and Technologists: {"pay":[61,89,131],"edu":2,"ease":"Medium","d":{"tr":0.25},"trv":"Some","wlb":"Demanding"}
- override 19-1013 Soil and Plant Scientists: {"pay":[55,79,121],"edu":2,"ease":"Hard","d":{"tr":0.25},"trv":"Some","wlb":"Demanding"}
- override 19-1022 Microbiologists: {"pay":[61,88,136],"edu":2,"ease":"Medium","titles":"Bacteriologist, Microbiological Analyst, Microbiologist"}
- override 19-1023 Zoologists and Wildlife Biologists: {"pay":[55,77,111],"edu":2,"ease":"Medium","d":{"cu":0.45},"trv":"Rare","wlb":"Demanding"}
- override 19-1031 Conservation Scientists: {"pay":[53,73,101],"edu":2,"ease":"Medium","step":"Typical entry: bachelor's degree. Federal soil conservationist jobs require at least 30 semester hours in natural resource or agriculture courses, 12 of them in soils or plant science."}
- override 19-1041 Epidemiologists: {"pay":[66,87,126],"edu":3,"ease":"Hard","d":{"c":0.3},"trv":"Rare","wlb":"Demanding"}
- override 19-2011 Astronomers: {"pay":[89,129,181],"edu":3,"ease":"Hard","titles":"Astronomer, Astrophysicist, Research Astrophysicist"}
- override 19-2042 Geoscientists, Except Hydrologists and Geographers: {"pay":[67,102,170],"edu":2,"ease":"Medium","d":{"tr":0.3},"trv":"Regular","wlb":"Demanding","step":"Typical entry: bachelor's degree. About 38 states license Professional Geologists (ASBOG exams), which is needed to sign public reports."}
- override 19-4013 Food Science Technicians: {"pay":[43,52,71],"edu":1,"ease":"Easy","d":{"th":0.55},"trv":"Some","wlb":"Mixed"}
- override 19-4043 Geological Technicians, Except Hydrologic Technicians: {"pay":[40,53,86],"edu":1,"ease":"Medium","step":"Typical entry: associate's degree; then moderate-term on-the-job training. Many postings, especially in oil and gas, prefer a bachelor's in geology or a related science."}
- override 19-4051 Nuclear Technicians: {"pay":[86,110,129],"edu":1,"ease":"Easy","titles":"Health Physics Technician (HP Tech), Nuclear Auxiliary Operator, Nuclear Equipment Operator (NEO), Radiation Protection Technician (RPT)"}
- override 19-4092 Forensic Science Technicians: {"pay":[53,72,106],"edu":2,"ease":"Medium","step":"Typical entry: bachelor's degree; then moderate-term on-the-job training. A proficiency exam or lab approval may be needed before working cases alone, and some states license analysts."}
- override 19-5012 Occupational Health and Safety Technicians: {"pay":[49,62,90],"edu":0,"ease":"Easy","titles":"Construction Safety Consultant, Industrial Hygiene Technician, Safety Specialist, Safety Technician"}
- override 21-2021 Directors, Religious Activities and Education: {"pay":[39,52,86],"edu":2,"ease":"Medium","d":{"h":0.6},"trv":"Rare","wlb":"Demanding"}
- override 23-1021 Administrative Law Judges, Adjudicators, and Hearing Officers: {"pay":[71,118,184],"edu":3,"ease":"Hard","step":"Typical entry: doctoral or professional degree; 5 years or more of experience in a related job; then short-term on-the-job training. A law license is required; federal administrative law judges must be licensed attorneys."}
- override 23-2093 Title Examiners, Abstractors, and Searchers: {"pay":[43,59,83],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Some states require a title license, so check your state."}
- override 25-2023 Career/Technical Education Teachers, Middle School: {"pay":[54,65,91],"edu":2,"ease":"Medium","d":{"th":0.45},"trv":"Rare","wlb":"Demanding"}
- override 25-2051 Special Education Teachers, Preschool: {"pay":[49,65,111],"edu":2,"ease":"Medium","d":{"tr":0.2},"trv":"Some","wlb":"Mixed"}
- override 25-3031 Substitute Teachers, Short-Term: {"pay":[31,42,60],"edu":1,"ease":"Medium"}
- override 25-4011 Archivists: {"pay":[45,65,97],"edu":3,"ease":"Hard","titles":"Archivist, Digital Archivist, Records Manager, State Archivist"}
- override 25-4012 Curators: {"pay":[45,63,95],"edu":3,"ease":"Hard","d":{"tr":0.2},"trv":"Some","wlb":"Demanding"}
- override 25-4013 Museum Technicians and Conservators: {"pay":[37,51,78],"edu":2,"ease":"Hard","step":"Typical entry: bachelor's degree. Conservators usually need a 2–4 year master's in conservation, and only a handful of U.S. programs exist."}
- override 27-1014 Special Effects Artists and Animators: {"pay":[67,102,158],"edu":2,"ease":"Hard","sk":["design","media","programming"],"d":{"c":0.35},"trv":"Rare","wlb":"Demanding"}
- override 27-1021 Commercial and Industrial Designers: {"pay":[60,84,124],"edu":2,"ease":"Medium","sub":{"machines":0.74,"tech":0.42,"art":0.6,"factory":0.3}}
- override 27-1022 Fashion Designers: {"pay":[46,81,127],"edu":2,"ease":"Medium","step":"Typical entry: bachelor's degree. A portfolio is required, and most jobs are in New York and California."}
- override 27-1023 Floral Designers: {"pay":[31,37,48],"edu":0,"ease":"Easy","sub":{"art":0.7}}
- override 27-2021 Athletes and Sports Competitors: {"pay":[32,67,426],"edu":0,"ease":"Hard"}
- override 27-2023 Umpires, Referees, and Other Sports Officials: {"pay":[29,41,70],"edu":0,"ease":"Easy","wlb":"Mixed","d":{"tr":0.3},"trv":"Regular"}
- override 27-2032 Choreographers: {"pay":[38,55,107],"edu":0,"ease":"Easy","d":{"tr":0.2},"trv":"Some","wlb":"Mixed"}
- override 27-2041 Music Directors and Composers: {"pay":[46,74,135],"edu":2,"ease":"Medium","d":{"tr":0.2},"trv":"Some","wlb":"Demanding"}
- override 27-3011 Broadcast Announcers and Radio Disc Jockeys: {"pay":[32,47,107],"edu":2,"ease":"Hard"}
- override 27-3023 News Analysts, Reporters, and Journalists: {"pay":[41,62,121],"edu":2,"ease":"Medium","wlb":"Demanding"}
- override 27-3042 Technical Writers: {"pay":[64,90,130],"edu":2,"ease":"Medium","titles":"Technical Writer, Documentation Specialist, Engineering Writer, Information Developer"}
- override 27-3092 Court Reporters and Simultaneous Captioners: {"pay":[48,72,116],"edu":1,"ease":"Medium","d":{"tr":0.25},"trv":"Some","wlb":"Mixed","step":"Typical entry: postsecondary nondegree award; then short-term on-the-job training. Many states require a license or certification (state CSR or NCRA); school usually takes 2–3 years and ends with speed tests of about 225 words per minute."}
- override 27-4012 Broadcast Technicians: {"pay":[36,60,104],"edu":1,"ease":"Medium"}
- override 27-4014 Sound Engineering Technicians: {"pay":[44,73,119],"edu":1,"ease":"Easy","d":{"tr":0.3},"trv":"Regular","wlb":"Demanding"}
- override 27-4031 Camera Operators, Television, Video, and Film: {"pay":[45,75,121],"edu":2,"ease":"Medium","d":{"tr":0.5,"h":0.7},"trv":"Regular","wlb":"Demanding"}
- override 29-1022 Oral and Maxillofacial Surgeons: {"pay":[205,352,526],"edu":3,"ease":"Hard"}
- override 29-1291 Acupuncturists: {"pay":[40,55,102],"edu":3,"ease":"Hard"}
- override 29-1292 Dental Hygienists: {"pay":[79,98,117],"edu":1,"ease":"Medium"}
- override 29-2036 Medical Dosimetrists: {"pay":[122,147,176],"edu":3,"ease":"Hard"}
- override 33-1011 First-Line Supervisors of Correctional Officers: {"pay":[56,78,116],"edu":0,"ease":"Medium"}
- override 33-1012 First-Line Supervisors of Police and Detectives: {"pay":[73,106,149],"edu":0,"ease":"Hard"}
- override 33-1021 First-Line Supervisors of Firefighting and Prevention Workers: {"pay":[63,94,130],"edu":1,"ease":"Hard"}
- override 33-1091 First-Line Supervisors of Security Workers: {"pay":[41,56,82],"edu":0,"ease":"Medium"}
- override 33-2021 Fire Inspectors and Investigators: {"pay":[53,76,107],"edu":1,"ease":"Medium","step":"Typical entry: postsecondary nondegree award; 5 years or more of experience in a related job; then moderate-term on-the-job training. State certification (NFPA 1031 for inspectors, 1033 for investigators) is usually required."}
- override 33-3011 Bailiffs: {"pay":[38,57,86],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Many sheriff's offices require a peace officer license and law enforcement experience, plus a background check, polygraph and physical test."}
- override 33-3021 Detectives and Criminal Investigators: {"pay":[62,94,141],"edu":0,"ease":"Hard"}
- override 33-3052 Transit and Railroad Police: {"pay":[63,90,123],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Officers must finish a police academy and hold a state peace officer license; freight railroads often want about 18 months of prior police experience."}
- override 33-9011 Animal Control Workers: {"pay":[35,46,63],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Training and certification rules vary by state."}
- override 33-9021 Private Detectives and Investigators: {"pay":[39,51,86],"edu":0,"ease":"Medium"}
- override 37-3012 Pesticide Handlers, Sprayers, and Applicators, Vegetation: {"pay":[37,46,56],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Most states require a pesticide applicator license (a core exam plus a category exam)."}
- override 39-1013 First-Line Supervisors of Gambling Services Workers: {"pay":[46,64,80],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; less than 5 years of experience in a related job. A state or tribal gaming license is required, and most supervisors first work 1–3 years as dealers."}
- override 39-1014 First-Line Supervisors of Entertainment and Recreation Workers, Except Gambling Services: {"pay":[37,49,71],"edu":0,"ease":"Medium"}
- override 39-2011 Animal Trainers: {"pay":[32,40,65],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. No state license is required; the optional CPDT-KA certification needs 300 hours of training experience plus an exam."}
- override 39-3012 Gambling and Sports Book Writers and Runners: {"pay":[25,35,47],"edu":0,"ease":"Easy","titles":"Casino Floor Runner, Keno Runner, Racebook Writer, Sportsbook Writer"}
- override 39-3093 Locker Room, Coatroom, and Dressing Room Attendants: {"pay":[29,36,49],"edu":0,"ease":"Easy","d":{"th":0.75},"trv":"Rare","wlb":"Mixed"}
- override 39-4011 Embalmers: {"pay":[43,59,72],"edu":1,"ease":"Medium","step":"Typical entry: associate's degree; then long-term on-the-job training. Most states require a license: an accredited mortuary science program, the national board exam, and a 1–3 year apprenticeship."}
- override 39-4021 Funeral Attendants: {"pay":[29,36,46],"edu":0,"ease":"Easy","titles":"Funeral Assistant, Funeral Attendant, Funeral Home Assistant, Transfer Care Specialist"}
- override 39-4031 Morticians, Undertakers, and Funeral Arrangers: {"pay":[38,55,80],"edu":1,"ease":"Medium","step":"Typical entry: associate's degree; then long-term on-the-job training. Funeral directors need a state license: usually age 21, an accredited mortuary science program, a board exam, and a 1–3 year internship."}
- override 39-5011 Barbers: {"pay":[30,38,68],"edu":1,"ease":"Medium","d":{"en":0.6},"trv":"Rare","wlb":"Demanding","step":"Typical entry: postsecondary nondegree award. Every state requires a barber license, usually after 600–1,500+ hours of barber school and a state exam."}
- override 41-2012 Gambling Change Persons and Booth Cashiers: {"pay":[27,36,51],"edu":0,"ease":"Easy","step":"Typical entry: no formal educational credential; then short-term on-the-job training. A state or tribal gaming license, a background check, and usually a drug test are required."}
- override 41-9091 Door-to-Door Sales Workers, News and Street Vendors, and Related Workers: {"pay":[34,41,49],"edu":0,"ease":"Easy","wlb":"Mixed"}
- override 43-2021 Telephone Operators: {"pay":[34,42,57],"edu":0,"ease":"Easy","titles":"Directory Assistance Operator (Directory Assistance Op), PBX Operator, Phone Operator (Telephone Operator), TELECOM Op (Telecommunications Operator)"}
- override 43-3041 Gambling Cage Workers: {"pay":[32,38,47],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then short-term on-the-job training. Most states with casinos require a gaming license and background check."}
- override 43-4011 Brokerage Clerks: {"pay":[54,66,91],"edu":0,"ease":"Easy","titles":"Registered Sales Assistant, Sales Assistant, Trading Assistant, Brokerage Clerk"}
- override 43-9031 Desktop Publishers: {"pay":[40,55,85],"edu":1,"ease":"Easy","titles":"Compositor, Computer Typesetter, Desktop Publishing Specialist, Electronic Console Display Operator"}
- override 43-9111 Statistical Assistants: {"pay":[39,50,73],"edu":2,"ease":"Medium","titles":"Actuarial Assistant, Actuarial Technician (Actuarial Tech), Research Assistant, Statistical Clerk"}
- override 45-2011 Agricultural Inspectors: {"pay":[40,50,72],"edu":2,"ease":"Medium","d":{"tr":0.25},"trv":"Some","wlb":"Mixed"}
- override 45-2041 Graders and Sorters, Agricultural Products: {"pay":[32,36,41],"edu":0,"ease":"Easy","sk":["handson","safety"],"d":{"v":0.3},"trv":"Rare","wlb":"Mixed"}
- override 45-2093 Farmworkers, Farm, Ranch, and Aquacultural Animals: {"pay":[29,37,50],"edu":0,"ease":"Easy","sk":["handson","safety","training"]}
- override 45-4011 Forest and Conservation Workers: {"pay":[36,44,51],"edu":0,"ease":"Easy","titles":"Forestry Support Specialist, Reforestation Worker, Tree Planter"}
- override 45-4022 Logging Equipment Operators: {"pay":[40,50,68],"edu":0,"ease":"Easy","d":{"cu":0.25},"trv":"Rare","wlb":"Demanding","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Logger safety training is often expected, and a commercial driver's license (CDL) helps."}
- override 49-9063 Musical Instrument Repairers and Tuners: {"pay":[34,46,65],"edu":1,"ease":"Easy"}
- override 51-2011 Aircraft Structure, Surfaces, Rigging, and Systems Assemblers: {"pay":[53,65,95],"edu":0,"ease":"Easy","sk":["handson","training","teaching"]}
- override 51-2031 Engine and Other Machine Assemblers: {"pay":[42,54,76],"edu":0,"ease":"Easy","sk":["handson"]}
- override 51-2051 Fiberglass Laminators and Fabricators: {"pay":[38,47,59],"edu":0,"ease":"Easy","sk":["handson","safety"],"d":{"th":0.9},"trv":"Rare","wlb":"Mixed","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. A respirator fit test is usually required."}
- override 51-2061 Timing Device Assemblers and Adjusters: {"pay":[28,63,76],"edu":0,"ease":"Easy","titles":"Calibration Specialist, Calibrator, Time Stamp Assembler"}
- override 51-3091 Food and Tobacco Roasting, Baking, and Drying Machine Operators and Tenders: {"pay":[35,45,57],"edu":0,"ease":"Easy","d":{"pr":0.15,"cu":0.25},"trv":"Rare","wlb":"Demanding"}
- override 51-3093 Food Cooking Machine Operators and Tenders: {"pay":[34,42,51],"edu":0,"ease":"Easy","d":{"au":0.4},"trv":"Rare","wlb":"Mixed"}
- override 51-4022 Forging Machine Setters, Operators, and Tenders, Metal and Plastic: {"pay":[40,49,64],"edu":0,"ease":"Easy","titles":"Forge Operator, Forge Press Operator, Hammer Operator, Process Technician (Process Tech)"}
- override 51-4032 Drilling and Boring Machine Tool Setters, Operators, and Tenders, Metal and Plastic: {"pay":[39,49,63],"edu":0,"ease":"Easy","titles":"CNC Drilling Operator (Computer Numerical Control Drilling Operator), Drill Operator, Drill Setup Operator, Machine Operator"}
- override 51-4034 Lathe and Turning Machine Tool Setters, Operators, and Tenders, Metal and Plastic: {"pay":[40,51,65],"edu":0,"ease":"Easy","d":{"cu":0.25,"pr":0.2},"trv":"Rare","wlb":"Mixed"}
- override 51-4061 Model Makers, Metal and Plastic: {"pay":[44,63,93],"edu":0,"ease":"Easy","titles":"Metal Model Maker, Model Builder, Model Maker, Molding Technician (Molding Tech)"}
- override 51-4062 Patternmakers, Metal and Plastic: {"pay":[46,58,76],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Many learn through a registered patternmaker apprenticeship of about 5 years (Wisconsin's is 9,824 work hours plus 576 class hours)."}
- override 51-4122 Welding, Soldering, and Brazing Machine Setters, Operators, and Tenders: {"pay":[39,48,62],"edu":0,"ease":"Easy","titles":"Robotic Welding Operator, Spot Welder, Welding Machine Operator, Machine Operator"}
- override 51-4193 Plating Machine Setters, Operators, and Tenders, Metal and Plastic: {"pay":[36,44,55],"edu":0,"ease":"Easy","sk":["handson","safety","training","operations"]}
- override 51-5113 Print Binding and Finishing Workers: {"pay":[35,42,54],"edu":0,"ease":"Easy","sub":{"factory":0.7}}
- override 51-6052 Tailors, Dressmakers, and Custom Sewers: {"pay":[33,42,57],"edu":0,"ease":"Easy","d":{"en":0.35},"trv":"Rare","wlb":"Mixed"}
- override 51-6062 Textile Cutting Machine Setters, Operators, and Tenders: {"pay":[31,39,47],"edu":0,"ease":"Easy","sk":["handson","safety","training"]}
- override 51-6064 Textile Winding, Twisting, and Drawing Out Machine Setters, Operators, and Tenders: {"pay":[34,39,46],"edu":0,"ease":"Easy","d":{"v":0.3},"trv":"Rare","wlb":"Mixed"}
- override 51-6092 Fabric and Apparel Patternmakers: {"pay":[38,63,109],"edu":0,"ease":"Easy","titles":"Pattern Designer, Pattern Maker, Pattern Technician, Production Pattern Maker"}
- override 51-6093 Upholsterers: {"pay":[35,46,59],"edu":0,"ease":"Easy","d":{"pr":0.15},"trv":"Rare","wlb":"Mixed"}
- override 51-7021 Furniture Finishers: {"pay":[35,45,55],"edu":0,"ease":"Easy","d":{"v":0.55},"trv":"Rare","wlb":"Mixed"}
- override 51-7032 Patternmakers, Wood: {"pay":[39,50,72],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Many learn through a registered patternmaker apprenticeship of about 5 years (Wisconsin's is 9,824 work hours plus 576 class hours)."}
- override 51-8011 Nuclear Power Reactor Operators: {"pay":[104,123,140],"edu":0,"ease":"Hard","step":"Typical entry: high school diploma or equivalent; then long-term on-the-job training. Most first spend several years as non-licensed plant operators, then finish 18–24 months of training, a medical exam and the NRC operator exam; the license covers one plant and must be kept current."}
- override 51-8012 Power Distributors and Dispatchers: {"pay":[81,107,143],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; then long-term on-the-job training. Operators whose work can affect the power grid must pass a NERC System Operator Certification exam."}
- override 51-8013 Power Plant Operators: {"pay":[71,102,126],"edu":0,"ease":"Medium"}
- override 51-8091 Chemical Plant and System Operators: {"pay":[54,78,105],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Employers often want 2–3 years of industrial or military experience or a process technology degree, plus a TWIC security card."}
- override 51-8092 Gas Plant Operators: {"pay":[69,88,108],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; then long-term on-the-job training. Employers often give aptitude tests, and most plants run rotating 12-hour day and night shifts."}
- override 51-8093 Petroleum Pump System Operators, Refinery Operators, and Gaugers: {"pay":[67,97,111],"edu":0,"ease":"Medium"}
- override 51-9021 Crushing, Grinding, and Polishing Machine Setters, Operators, and Tenders: {"pay":[38,49,65],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Quarry and mine jobs require federal MSHA new-miner training (24 hours, 8 of them before starting)."}
- override 51-9071 Jewelers and Precious Stone and Metal Workers: {"pay":[38,53,79],"edu":0,"ease":"Easy","sk":["handson","design","customer","sales"],"d":{"th":0.85},"trv":"Rare","wlb":"Demanding"}
- override 51-9081 Dental Laboratory Technicians: {"pay":[39,50,70],"edu":0,"ease":"Easy","sk":["handson","healthcare","training","pm","teaching","customer"]}
- override 51-9082 Medical Appliance Technicians: {"pay":[39,48,68],"edu":0,"ease":"Easy","titles":"Central Fabrication Technician, Orthotic Technician (Orthotic Tech), Prosthetic Technician (Prosthetic Tech)","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. ABC technician certification is optional: an accredited program, or a high school diploma plus 2 years of supervised bench work, then an exam."}
- override 51-9141 Semiconductor Processing Technicians: {"pay":[42,51,74],"edu":0,"ease":"Easy","d":{"h":0.7},"trv":"Rare","wlb":"Demanding"}
- override 51-9191 Adhesive Bonding Machine Operators and Tenders: {"pay":[34,46,57],"edu":0,"ease":"Easy","d":{"pr":0.15},"trv":"Rare","wlb":"Demanding"}
- override 51-9192 Cleaning, Washing, and Metal Pickling Equipment Operators and Tenders: {"pay":[36,44,54],"edu":0,"ease":"Easy","d":{"v":0.4},"trv":"Rare","wlb":"Mixed"}
- override 51-9193 Cooling and Freezing Equipment Operators and Tenders: {"pay":[35,41,56],"edu":0,"ease":"Easy","titles":"Certified Refrigeration Operator, Freezer Operator, Freezer Person, Refrigeration Operator"}
- override 51-9195 Molders, Shapers, and Casters, Except Metal and Plastic: {"pay":[38,46,57],"edu":0,"ease":"Easy","sk":["handson","safety","training"],"sub":{"factory":0.7}}
- override 51-9197 Tire Builders: {"pay":[44,57,70],"edu":0,"ease":"Easy","titles":"Green Tire Builder, Retread Technician, Tire Builder, Tire Retreader","d":{"h":0.7},"trv":"Rare","wlb":"Demanding"}
- override 53-2012 Commercial Pilots: {"pay":[72,123,229],"edu":1,"ease":"Hard"}
- override 53-2021 Air Traffic Controllers: {"pay":[91,148,203],"edu":1,"ease":"Hard","d":{"h":0.75},"trv":"Rare","wlb":"Demanding","step":"Typical entry: associate's degree; then long-term on-the-job training. Applicants must be U.S. citizens, apply before age 31, pass the ATSA aptitude test, a medical exam and a security check, and finish the FAA Academy; controllers must retire at 56."}
- override 53-2022 Airfield Operations Specialists: {"pay":[39,57,90],"edu":0,"ease":"Easy","d":{"th":0.7},"trv":"Rare","wlb":"Mixed","step":"Typical entry: high school diploma or equivalent; then long-term on-the-job training. A TSA background check is required, and many airports prefer an aviation degree."}
- override 53-3011 Ambulance Drivers and Attendants, Except Emergency Medical Technicians: {"pay":[29,35,42],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Employers usually require a clean driving record, often age 21+, an emergency vehicle operator course (EVOC), CPR, and a background check."}
- override 53-3054 Taxi Drivers: {"pay":[36,42,68],"edu":0,"ease":"Easy","titles":"Taxi Driver, Cab Driver, Rideshare Driver, Uber or Lyft Driver"}
- override 53-4011 Locomotive Engineers: {"pay":[68,81,101],"edu":0,"ease":"Medium","step":"Typical entry: high school diploma or equivalent; less than 5 years of experience in a related job; then moderate-term on-the-job training. Most start as railroad conductors."}
- override 53-4013 Rail Yard Engineers, Dinkey Operators, and Hostlers: {"pay":[49,61,90],"edu":0,"ease":"Easy","titles":"Hostler, Rail Yard Engineer, Railcar Switcher, Yard Engineer"}
- override 53-4022 Railroad Brake, Signal, and Switch Operators and Locomotive Firers: {"pay":[52,69,82],"edu":0,"ease":"Easy","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Railroads require age 21+, a background check, and random drug and alcohol tests."}
- override 53-5011 Sailors and Marine Oilers: {"pay":[38,52,76],"edu":0,"ease":"Medium"}
- override 53-5021 Captains, Mates, and Pilots of Water Vessels: {"pay":[56,92,149],"edu":1,"ease":"Hard"}
- override 53-5031 Ship Engineers: {"pay":[70,110,151],"edu":1,"ease":"Medium","titles":"Ferry Engineer, Port Engineer, Towboat Engineer, Tug Boat Engineer","step":"Typical entry: postsecondary nondegree award; less than 5 years of experience in a related job. A Coast Guard Merchant Mariner Credential with an engine endorsement and a TWIC card are required; most get there through a 4-year maritime academy or years at sea (an oiler needs at least 3 years to become third engineer)."}
- override 53-6032 Aircraft Service Attendants: {"pay":[35,40,52],"edu":0,"ease":"Easy","d":{"cu":0.3,"pr":0.2},"trv":"Rare","wlb":"Demanding"}
- override 53-6041 Traffic Technicians: {"pay":[43,59,80],"edu":0,"ease":"Easy","titles":"Traffic Control Technician (Traffic Control Tech), Traffic Signal Technician (TST), Traffic Survey Technician (Traffic Survey Tech), Transportation Technician (Transportation Tech)","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Traffic signal jobs usually also want electronics training and IMSA certification."}
- override 53-6051 Transportation Inspectors: {"pay":[50,92,124],"edu":0,"ease":"Medium","titles":"Aviation Safety Inspector, Marine Cargo Surveyor, Petroleum Inspector, Railroad Safety Inspector","d":{"tr":0.5},"trv":"Regular","wlb":"Mixed","step":"Typical entry: high school diploma or equivalent; then moderate-term on-the-job training. Most inspectors first spend years in the industry they inspect; FAA aviation safety inspectors, for example, need pilot or mechanic certificates and long experience."}
- override 53-6061 Passenger Attendants: {"pay":[30,38,44],"edu":0,"ease":"Easy","d":{"pr":0.3},"trv":"Rare","wlb":"Demanding"}
- override 53-7011 Conveyor Operators and Tenders: {"pay":[37,42,54],"edu":0,"ease":"Easy","d":{"pr":0.1},"trv":"Rare","wlb":"Demanding"}
- override 53-7021 Crane and Tower Operators: {"pay":[48,68,93],"edu":0,"ease":"Medium"}
- override 53-7041 Hoist and Winch Operators: {"pay":[39,56,106],"edu":0,"ease":"Easy","sk":["handson","safety","training"]}
- override 53-7071 Gas Compressor and Gas Pumping Station Operators: {"pay":[52,77,95],"edu":0,"ease":"Easy","titles":"Compressor Station Operator, Compressor Technician, LNG Plant Operator (Liquefied Natural Gas Plant Operator), Plant Operator"}
- override 53-7073 Wellhead Pumpers: {"pay":[48,70,90],"edu":0,"ease":"Easy","d":{"tr":0.4},"trv":"Regular","wlb":"Demanding","step":"Typical entry: high school diploma or equivalent; less than 5 years of experience in a related job; then moderate-term on-the-job training. A valid driver's license and a good driving record are required."}
- override 53-7121 Tank Car, Truck, and Ship Loaders: {"pay":[43,59,77],"edu":0,"ease":"Easy","titles":"Loader Operator, Rail Car Loader, Tank Car Loader, Truck Loader"}

## Result
- 756 careers written to careers-bls.js
- 43 of them fold into hand-tuned careers (same SOC code)
- 23 have thin O*NET data, so much of their fingerprint is estimated from similar jobs (marked est)
- 69 occupations skipped ("All Other" catch-all groups, or incomplete wages)

<details><summary>Skipped occupations</summary>

- 11-9039 Education Administrators, All Other
- 11-9179 Personal Service Managers, All Other
- 11-9199 Managers, All Other
- 13-1199 Business Operations Specialists, All Other
- 13-2099 Financial Specialists, All Other
- 15-1299 Computer Occupations, All Other
- 15-2099 Mathematical Science Occupations, All Other
- 17-2199 Engineers, All Other
- 17-3019 Drafters, All Other
- 17-3029 Engineering Technologists and Technicians, Except Drafters, All Other
- 19-1029 Biological Scientists, All Other
- 19-1099 Life Scientists, All Other
- 19-2099 Physical Scientists, All Other
- 19-3039 Psychologists, All Other
- 19-3099 Social Scientists and Related Workers, All Other
- 19-4099 Life, Physical, and Social Science Technicians, All Other
- 21-1019 Counselors, All Other
- 21-1029 Social Workers, All Other
- 21-1099 Community and Social Service Specialists, All Other
- 21-2099 Religious Workers, All Other
- 23-2099 Legal Support Workers, All Other
- 25-1069 Social Sciences Teachers, Postsecondary, All Other
- 25-1199 Postsecondary Teachers, All Other
- 25-2059 Special Education Teachers, All Other
- 25-3099 Teachers and Instructors, All Other
- 25-9099 Educational Instruction and Library Workers, All Other
- 27-1019 Artists and Related Workers, All Other
- 27-1029 Designers, All Other
- 27-3099 Media and Communication Workers, All Other
- 27-4099 Media and Communication Equipment Workers, All Other
- 29-1029 Dentists, All Other Specialists
- 29-1129 Therapists, All Other
- 29-1229 Physicians, All Other
- 29-1249 Surgeons, All Other
- 29-1299 Healthcare Diagnosing or Treating Practitioners, All Other
- 29-2099 Health Technologists and Technicians, All Other
- 29-9099 Healthcare Practitioners and Technical Workers, All Other
- 31-9099 Healthcare Support Workers, All Other
- 33-1099 First-Line Supervisors of Protective Service Workers, All Other
- 33-9099 Protective Service Workers, All Other
- 35-2019 Cooks, All Other
- 35-9099 Food Preparation and Serving Related Workers, All Other
- 37-2019 Building Cleaning Workers, All Other
- 37-3019 Grounds Maintenance Workers, All Other
- 39-3019 Gambling Service Workers, All Other
- 39-3099 Entertainment Attendants and Related Workers, All Other
- 39-9099 Personal Care and Service Workers, All Other
- 41-9099 Sales and Related Workers, All Other
- 43-2099 Communications Equipment Operators, All Other
- 43-3099 Financial Clerks, All Other
- 43-4199 Information and Record Clerks, All Other
- 43-9199 Office and Administrative Support Workers, All Other
- 45-2099 Agricultural Workers, All Other
- 45-4029 Logging Workers, All Other
- 47-3019 Helpers, Construction Trades, All Other
- 47-5049 Underground Mining Machine Operators, All Other
- 47-5099 Extraction Workers, All Other
- 49-9069 Precision Instrument and Equipment Repairers, All Other
- 49-9099 Installation, Maintenance, and Repair Workers, All Other
- 51-3099 Food Processing Workers, All Other
- 51-4199 Metal Workers and Plastic Workers, All Other
- 51-6099 Textile, Apparel, and Furnishings Workers, All Other
- 51-7099 Woodworkers, All Other
- 51-8099 Plant and System Operators, All Other
- 51-9199 Production Workers, All Other
- 53-3099 Motor Vehicle Operators, All Other
- 53-4099 Rail Transportation Workers, All Other
- 53-6099 Transportation Workers, All Other
- 53-7199 Material Moving Workers, All Other
</details>

## Highest median pay (spot check)
- Pediatric Surgeons: median $559k, code ISR, edu 3
- Cardiologists: median $496k, code IRS, edu 3
- Radiologists: median $421k, code IRC, edu 3
- Orthopedic Surgeons, Except Pediatric: median $359k, code IRS, edu 3
- Anesthesiologists: median $391k, code ISR, edu 3
- Dermatologists: median $329k, code IRS, edu 3
- Emergency Medicine Physicians: median $336k, code ISC, edu 3
- Ophthalmologists, Except Pediatric: median $300k, code ISR, edu 3
- Oral and Maxillofacial Surgeons: median $352k, code IRS, edu 3
- Physicians, Pathologists: median $312k, code IRC, edu 3
- Obstetricians and Gynecologists: median $293k, code ISR, edu 3
- Psychiatrists: median $282k, code ISC, edu 3
- General Internal Medicine Physicians: median $257k, code ISR, edu 3
- Prosthodontists: median $311k, code RIS, edu 3
- Neurologists: median $249k, code ISR, edu 3
