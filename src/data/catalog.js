const B = (title, author, edition, call, total, available, desc) => ({ title, author, edition, call, total, available, desc });
 
const catalog = [
  { id:'cse', name:'Computer Science & Engineering', short:'CSE', blurb:'Algorithms, systems, and the machinery behind software.',
    subjects:[
      { id:'dsa', name:'Data Structures & Algorithms', blurb:'How to organize data and reason about running time.', books:[
        B('Introduction to Algorithms','Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein','3rd Edition','005.1 COR',6,2,'A comprehensive reference covering algorithm design and analysis, from sorting and graph algorithms to NP-completeness, with rigorous proofs throughout.'),
        B('Data Structures Using C','Reema Thareja','2nd Edition','005.7 THA',5,5,'An introductory text building up arrays, linked lists, trees, and graphs through C implementations, aimed at undergraduate coursework.'),
        B('Algorithm Design','Jon Kleinberg, Éva Tardos','1st Edition','005.1 KLE',4,0,'Presents algorithmic techniques such as greedy methods, divide and conquer, and dynamic programming through worked case studies.')]},
      { id:'os', name:'Operating Systems', blurb:'Processes, memory, and how a machine manages itself.', books:[
        B('Operating System Concepts','Abraham Silberschatz, Peter B. Galvin, Greg Gagne','10th Edition','005.43 SIL',7,3,'The standard survey of process scheduling, memory management, file systems, and concurrency in modern operating systems.'),
        B('Modern Operating Systems','Andrew S. Tanenbaum, Herbert Bos','4th Edition','005.43 TAN',5,1,'Explores operating system design with detailed case studies of UNIX, Linux, and Windows internals.'),
        B('Operating Systems: Internals and Design Principles','William Stallings','9th Edition','005.43 STA',4,4,'Balances theory and practice on scheduling, deadlock, virtual memory, and distributed systems.')]},
      { id:'cn', name:'Computer Networks', blurb:'How data travels from one machine to another.', books:[
        B('Computer Networking: A Top-Down Approach','James F. Kurose, Keith W. Ross','8th Edition','004.6 KUR',6,0,'Introduces networking from the application layer downward, using the internet as the running example throughout.'),
        B('Computer Networks','Andrew S. Tanenbaum, David J. Wetherall','5th Edition','004.6 TAN',5,2,'A layer-by-layer treatment of network architecture, protocols, and the history of internetworking.'),
        B('Data Communications and Networking','Behrouz A. Forouzan','5th Edition','004.6 FOR',4,4,'Covers physical transmission, error control, and routing with an emphasis on clear diagrams and worked examples.')]},
      { id:'dbms', name:'Database Management Systems', blurb:'Storing, querying, and protecting structured data.', books:[
        B('Database System Concepts','Abraham Silberschatz, Henry F. Korth, S. Sudarshan','7th Edition','005.74 SIL',6,1,'Covers relational theory, SQL, transaction processing, and storage internals in a widely used course text.'),
        B('Fundamentals of Database Systems','Ramez Elmasri, Shamkant B. Navathe','7th Edition','005.74 ELM',5,5,'Builds from ER modeling through normalization, indexing, and query optimization with applied examples.'),
        B('An Introduction to Database Systems','C. J. Date','8th Edition','005.74 DAT',3,0,'A theory-first treatment of the relational model, favored for its precision on database foundations.')]}
    ]},
  { id:'ece', name:'Electronics & Communication Engineering', short:'ECE', blurb:'Circuits, signals, and the systems that carry information.',
    subjects:[
      { id:'de', name:'Digital Electronics', blurb:'Logic gates, circuits, and digital system design.', books:[
        B('Digital Design','M. Morris Mano, Michael D. Ciletti','6th Edition','621.395 MAN',6,2,'A foundational text on combinational and sequential logic design, with coverage of Verilog HDL.'),
        B('Digital Logic and Computer Design','M. Morris Mano','1st Edition','621.395 MAN2',5,5,'Connects Boolean algebra and logic minimization to the design of digital computer components.'),
        B('Digital Fundamentals','Thomas L. Floyd','11th Edition','621.395 FLO',4,0,'An accessible introduction to number systems, logic families, and programmable logic devices.')]},
      { id:'ss', name:'Signals & Systems', blurb:'Transforming and analyzing continuous and discrete signals.', books:[
        B('Signals and Systems','Alan V. Oppenheim, Alan S. Willsky','2nd Edition','621.3822 OPP',5,1,'Develops Fourier and Laplace analysis for continuous and discrete-time signals with rigorous derivations.'),
        B('Signals and Systems','Simon Haykin, Barry Van Veen','2nd Edition','621.3822 HAY',4,4,'Pairs mathematical treatment of transforms with applied examples in communication and control systems.'),
        B('Signals & Systems','A. Nagoor Kani','3rd Edition','621.3822 NAG',3,0,'A problem-solving oriented text popular for exam preparation, with step-by-step solved examples.')]},
      { id:'mp', name:'Microprocessors & Microcontrollers', blurb:'The chips that execute instructions inside every device.', books:[
        B('Microprocessor Architecture, Programming and Applications with the 8085','Ramesh S. Gaonkar','5th Edition','004.165 GAO',5,3,'A hands-on guide to 8085 assembly programming, interfacing, and hardware architecture.'),
        B('The 8051 Microcontroller','Kenneth J. Ayala','3rd Edition','004.165 AYA',4,0,'Covers 8051 architecture, instruction sets, and embedded programming for real-time applications.'),
        B('Microprocessors and Interfacing','Douglas V. Hall','2nd Edition','004.165 HAL',4,2,'Explains processor interfacing with memory and I/O devices through practical circuit examples.')]},
      { id:'cs', name:'Communication Systems', blurb:'Modulation, transmission, and the physics of getting a message across.', books:[
        B('Communication Systems','Simon Haykin','5th Edition','621.382 HAY',5,2,'A thorough treatment of analog and digital modulation techniques and noise performance analysis.'),
        B('Principles of Communication Systems','Herbert Taub, Donald L. Schilling','3rd Edition','621.382 TAU',4,4,'Introduces AM, FM, and pulse modulation with an emphasis on circuit-level intuition.'),
        B('Digital Communications','John G. Proakis, Masoud Salehi','5th Edition','621.382 PRO',3,0,'A rigorous graduate-level text on channel coding, detection theory, and digital transmission.')]}
    ]},
  { id:'me', name:'Mechanical Engineering', short:'ME', blurb:'Energy, motion, and the machines that shape the physical world.',
    subjects:[
      { id:'thermo', name:'Thermodynamics', blurb:'Heat, work, and the laws that govern energy conversion.', books:[
        B('Engineering Thermodynamics','P. K. Nag','6th Edition','621.402 NAG',6,3,'A widely used undergraduate text covering the laws of thermodynamics, cycles, and applications.'),
        B('Fundamentals of Engineering Thermodynamics','Michael J. Moran, Howard N. Shapiro','8th Edition','621.402 MOR',5,0,'Builds thermodynamic reasoning through worked engineering problems in power and refrigeration cycles.'),
        B('Thermodynamics: An Engineering Approach','Yunus A. Cengel, Michael A. Boles','8th Edition','621.402 CEN',4,4,'Known for intuitive explanations and extensive real-world example problems across energy systems.')]},
      { id:'fm', name:'Fluid Mechanics', blurb:'How liquids and gases move, and the forces behind it.', books:[
        B('Fluid Mechanics and Hydraulic Machines','R. K. Bansal','9th Edition','620.106 BAN',5,1,'Covers fluid statics, dynamics, and hydraulic machinery with extensive numerical examples.'),
        B('Fluid Mechanics','Frank M. White','8th Edition','620.106 WHI',4,4,'A rigorous treatment of viscous flow, boundary layers, and dimensional analysis for engineers.'),
        B('Introduction to Fluid Mechanics','Robert W. Fox, Philip J. Pritchard, Alan T. McDonald','9th Edition','620.106 FOX',3,0,'Emphasizes problem-solving methodology through control volume analysis and applied case studies.')]},
      { id:'md', name:'Machine Design', blurb:'Sizing, materials, and the logic of mechanical components.', books:[
        B('Design of Machine Elements','V. B. Bhandari','4th Edition','621.815 BHA',5,2,'A practical guide to designing shafts, gears, bearings, and fasteners against failure criteria.'),
        B('Mechanical Engineering Design','Joseph E. Shigley, Richard G. Budynas','10th Edition','621.815 SHI',4,0,'A rigorous reference on stress analysis, fatigue, and design of mechanical components.'),
        B('Machine Design','R. S. Khurmi, J. K. Gupta','14th Edition','621.815 KHU',6,6,'A comprehensive design handbook widely used for its extensive standard formulas and tables.')]},
      { id:'mfg', name:'Manufacturing Processes', blurb:'Turning raw material into finished parts.', books:[
        B('Manufacturing Technology','P. N. Rao','3rd Edition','670.42 RAO',5,3,'Covers casting, welding, forming, and machining processes with process-selection guidance.'),
        B('Manufacturing Engineering and Technology','Serope Kalpakjian, Steven R. Schmid','7th Edition','670.42 KAL',4,0,'An extensive reference on materials behavior and modern manufacturing systems, including automation.'),
        B('Production Technology','R. K. Jain','17th Edition','670.42 JAI',3,1,'A widely referenced text on machine tools, metrology, and manufacturing process planning.')]}
    ]},
  { id:'ce', name:'Civil Engineering', short:'CE', blurb:'Structures, soil, and the built environment.',
    subjects:[
      { id:'sa', name:'Structural Analysis', blurb:'How buildings and bridges carry and distribute load.', books:[
        B('Structural Analysis','R. C. Hibbeler','10th Edition','624.171 HIB',6,2,'A methodical treatment of determinate and indeterminate structures using classical and matrix methods.'),
        B('Basic Structural Analysis','C. S. Reddy','2nd Edition','624.171 RED',4,0,'Introduces force and displacement methods with numerous solved problems for undergraduate study.'),
        B('Theory of Structures','S. Ramamrutham','1st Edition','624.171 RAM',5,5,'A long-standing reference on beams, trusses, and arches, favored for exam preparation.')]},
      { id:'geo', name:'Geotechnical Engineering', blurb:'The mechanics of soil beneath every foundation.', books:[
        B('Basic and Applied Soil Mechanics','Gopal Ranjan, A. S. R. Rao','2nd Edition','624.151 RAN',5,1,'Covers soil classification, consolidation, and shear strength with Indian design code references.'),
        B('Geotechnical Engineering','C. Venkatramaiah','3rd Edition','624.151 VEN',4,4,'A detailed treatment of soil properties, site investigation, and foundation behavior.'),
        B('Principles of Geotechnical Engineering','Braja M. Das, Khaled Sobhan','9th Edition','624.151 DAS',3,0,'A globally used reference blending soil mechanics theory with foundation engineering practice.')]},
      { id:'sur', name:'Surveying', blurb:'Measuring and mapping the land before anything is built.', books:[
        B('Surveying, Volume 1–3','B. C. Punmia, Ashok K. Jain, Arun K. Jain','16th Edition','526.9 PUN',6,3,'A three-volume reference spanning chain surveying, leveling, and modern instruments like total stations.'),
        B('Elementary Surveying','Charles D. Ghilani, Paul R. Wolf','14th Edition','526.9 GHI',4,0,'Introduces measurement theory, GPS surveying, and geographic information systems.'),
        B('Surveying and Levelling','N. N. Basak','2nd Edition','526.9 BAS',3,3,'A practical introduction to leveling, theodolites, and computation of areas and volumes.')]},
      { id:'ct', name:'Concrete Technology', blurb:'The material science behind the most-used building material.', books:[
        B('Concrete Technology','M. S. Shetty','8th Edition','620.136 SHE',5,2,'Covers concrete constituents, mix design, and durability, widely used across Indian universities.'),
        B('Properties of Concrete','A. M. Neville','5th Edition','620.136 NEV',4,0,'A definitive reference on concrete behavior, curing, and long-term performance.'),
        B('Concrete Technology','A. R. Santhakumar','2nd Edition','620.136 SAN',3,1,'Balances materials science with practical guidance on mix design and quality control.')]}
    ]},
  { id:'nursing', name:'Nursing & Health Sciences', short:'NUR', blurb:'Patient care, the human body, and the science of healing.',
    subjects:[
      { id:'fon', name:'Fundamentals of Nursing', blurb:'Core nursing skills, procedures, and patient care principles.', books:[
        B('Fundamentals of Nursing','Patricia A. Potter, Anne Griffin Perry','10th Edition','610.73 POT',6,2,'A widely used foundation text covering basic nursing skills, patient assessment, and clinical procedures.'),
        B('Fundamentals of Nursing: Concepts, Process and Practice','Barbara Kozier, Glenora Erb','9th Edition','610.73 KOZ',5,5,'Introduces the nursing process, critical thinking, and core competencies for beginning nursing students.'),
        B('Textbook of Fundamentals of Nursing','B. T. Basavanthappa','2nd Edition','610.73 BAS',4,0,'A comprehensive Indian nursing curriculum text covering basic nursing procedures and patient care ethics.')]},
      { id:'anp', name:'Anatomy & Physiology', blurb:'How the human body is built, and how it functions.', books:[
        B('Ross and Wilson Anatomy and Physiology in Health and Illness','Anne Waugh, Allison Grant','13th Edition','612 WAU',6,3,'A clearly illustrated guide to body systems, written specifically for nursing and allied health students.'),
        B('Principles of Anatomy and Physiology','Gerard J. Tortora, Bryan H. Derrickson','15th Edition','612 TOR',5,1,'A detailed reference on human anatomy and physiological processes, widely used across health science programs.'),
        B('Essentials of Medical Physiology','K. Sembulingam, Prema Sembulingam','8th Edition','612 SEM',4,4,'Explains physiological concepts through concise explanations and clinical correlations for exam preparation.')]},
      { id:'pharm', name:'Pharmacology for Nurses', blurb:'How drugs work, and how to administer them safely.', books:[
        B('Lippincott Illustrated Reviews: Pharmacology','Karen Whalen','7th Edition','615.1 WHA',5,0,'A visually driven review of drug classes, mechanisms of action, and clinical pharmacology basics.'),
        B('Essentials of Medical Pharmacology','K. D. Tripathi','8th Edition','615.1 TRI',6,2,'A widely referenced pharmacology text balancing drug mechanisms with practical prescribing guidance.'),
        B('Pharmacology for Nurses: A Pathophysiologic Approach','Michael Patrick Adams, Leland Norman Holland','6th Edition','615.1 ADA',4,4,'Connects drug therapy to disease processes, aimed specifically at nursing practice and patient safety.')]},
      { id:'msn', name:'Medical-Surgical Nursing', blurb:'Caring for adult patients through illness, surgery, and recovery.', books:[
        B("Brunner & Suddarth's Textbook of Medical-Surgical Nursing",'Janice L. Hinkle, Kerry H. Cheever','14th Edition','610.73 HIN',6,1,'A comprehensive reference on adult health nursing across body systems and clinical conditions.'),
        B("Lewis's Medical-Surgical Nursing",'Mariann M. Harding, Jeffrey Kwong','11th Edition','610.73 HAR',5,5,'Covers assessment and management of adult patients with an emphasis on clinical reasoning.'),
        B('Textbook of Medical-Surgical Nursing','Suzanne C. Smeltzer','12th Edition','610.73 SME',3,0,'A detailed nursing-focused guide to perioperative care, chronic illness, and emergency management.')]}
    ]}
];
 
export default catalog;
 