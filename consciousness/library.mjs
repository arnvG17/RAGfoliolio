const up = "https://sanskritdocuments.org/doc_upanishhat/";
const wis = "https://www.wisdomlib.org/hinduism/book/";
const sep = "https://plato.stanford.edu/entries/";
const library = {
  gas: [
    "From molecules to gas properties · NASA",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/gas-properties-definitions/",
  ],
  life: [
    "What is life and what does it need? · NASA",
    "https://science.nasa.gov/universe/search-for-life/life-on-other-planets-what-is-life-and-what-does-it-need/",
  ],
  ys: [
    "The Yoga Sūtras of Patañjali · Internet Encyclopedia of Philosophy",
    "https://iep.utm.edu/yoga/",
  ],
  vp: [
    "Vivekananda · Rāja Yoga, on prāṇa",
    "https://en.wikisource.org/wiki/The_Complete_Works_of_Swami_Vivekananda/Volume_1/Raja-Yoga/Prana",
  ],
  s: [
    "Sāṅkhya · Internet Encyclopedia of Philosophy",
    "https://iep.utm.edu/sankhya/",
  ],
  g: [
    "Bhagavad Gītā · Sanskrit text",
    "https://sanskritdocuments.org/doc_giitaa/bhagvadnew.html",
  ],
  ny: [
    "Nyāya · Internet Encyclopedia of Philosophy",
    "https://iep.utm.edu/nyaya/",
  ],
  adv: ["Śaṅkara · Stanford Encyclopedia of Philosophy", sep + "shankara/"],
  cat: [
    "The categories of Navya-Nyāya · Stanford",
    sep + "early-modern-india/",
  ],
  q: ["Measurement and decoherence · Stanford", sep + "qm-decoherence/"],
  a: ["Aitareya Upaniṣad 3.1.3", up + "aitareya.html"],
  k: ["Kaṭha Upaniṣad 1.3.3–4", up + "katha.html"],
  ch: ["Chāndogya Upaniṣad 3.14 and 6.8–16", up + "chhaandogya.html"],
  b: [
    "Bṛhadāraṇyaka Upaniṣad 1.4.10",
    wis + "the-brihadaranyaka-upanishad/d/doc117939.html",
  ],
  rv: [
    "Ṛgveda 1.164.46",
    wis + "rig-veda-english-translation/d/doc830789.html",
  ],
  j: [
    "ज्ञानेश्वरी · अध्याय ६ · ओव्या ७६–७९",
    "https://www.transliteral.org/pages/z110630145225/view",
  ],
  je: [
    "Jñāneśvarī on Gītā 6.6 · English",
    wis + "jnaneshwari-bhavartha-dipika/d/doc492239.html",
  ],
  y: [
    "Patañjali · Yoga Sūtras",
    "https://sanskritdocuments.org/doc_yoga/yogasuutra.html",
  ],
  v: [
    "Vivekananda · Rāja Yoga, on concentration",
    "https://en.wikisource.org/wiki/Yoga_Sutras_%28Vivekananda%29",
  ],
  citta: [
    "Yogabhāṣya on Yoga Sūtra 1.1",
    wis + "yoga-sutras-with-commentaries/d/doc1216600.html",
  ],
  crystal: [
    "Yoga Sūtra 1.41 and commentary",
    wis + "yoga-sutras-with-commentaries/d/doc1216640.html",
  ],
  ay: [
    "Caraka Saṃhitā · Doṣa",
    "https://www.carakasamhitaonline.com/index.php?title=Dosha",
  ],
  m: ["Māṇḍūkya Upaniṣad 1–12", up + "maandu.html"],
  m7: [
    "Śaṅkara on the fourth · verse 7",
    wis + "mandukya-upanishad-karika-bhashya/d/doc143606.html",
  ],
  dna: [
    "Gene · National Human Genome Research Institute",
    "https://www.genome.gov/genetics-glossary/Gene",
  ],
  memory: [
    "Memory and the hippocampus · 2025",
    "https://pmc.ncbi.nlm.nih.gov/articles/pmid/40345378/",
  ],
  inter: [
    "Neural circuits of interoception · 2021",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC8054704/",
  ],
  cos: [
    "The Big Bang · NASA",
    "https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-big-bang/",
  ],
  bh: [
    "Anatomy of a black hole · NASA",
    "https://science.nasa.gov/universe/black-holes/anatomy/",
  ],
  newton: [
    "Newton’s laws of motion · NASA",
    "https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/newtons-laws-of-motion/",
  ],
  lab: [
    "Cogitate Consortium · Nature, 2025",
    "https://www.nature.com/articles/s41586-025-08888-1",
  ],
};
const chapters = [
  [
    1,
    "index",
    "The infinite thread",
    "अनन्त",
    "Who is it that sees the world change?",
  ],
  [6, "witness", "The witness", "पुरुष", "When does a body become my body?"],
  [
    12,
    "discernment",
    "The discerning mind",
    "बुद्धि",
    "What happens between seeing and knowing?",
  ],
  [
    16,
    "identity",
    "Circles of identity",
    "अहंकार",
    "How far can the word “I” reach?",
  ],
  [23, "within", "The journey within", "मनस्", "Where does an action begin?"],
  [
    31,
    "memory",
    "The marks we carry",
    "संस्कार",
    "How does a sensation become a habit?",
  ],
  [
    41,
    "stillness",
    "The quieting of the mind",
    "चित्त",
    "What remains as each layer falls away?",
  ],
  [
    53,
    "fourth",
    "The fourth",
    "तुरीय",
    "Who witnesses waking, dreaming and sleep?",
  ],
  [
    58,
    "return",
    "The return",
    "ब्रह्मन्",
    "What do I hear now when someone calls my name?",
  ],
].map(([first, slug, title, sa, question], i) => ({
  first,
  slug,
  title,
  sa,
  question,
  no: i + 1,
  url: slug + ".html",
}));
const terms =
  `2|अनन्त|Ananta|Without end. The thread gives the eye a path it can follow indefinitely.|infinity endless
5|अनादि|Anādi|Without a beginning in time.|beginningless
5|प्रकृति|Prakṛti|Nature, including the processes that give rise to thought and perception in Sāṅkhya.|प्रकृती prakriti prakruti nature
5|अव्यक्त|Avyakta|Unmanifest, before distinguishable forms emerge.|avyaktam अव्यक्तम्
6|पुरुष|Puruṣa|Conscious witness, distinct from the changing processes of nature in Sāṅkhya.|purusha purush
7|व्यक्त|Vyakta|Manifest, available in a distinct form.|vyaktam
8|साक्षी|Sākṣī|A witness, the presence to which a change appears.|sakshi observer
9|अण्डज|Aṇḍaja|Egg-born, one of four traditional accounts of birth.|andaja
10|अहम्|Aham|The first-person pronoun, I.|self
11|बुद्धि|Buddhi|Intellect, especially the capacity to determine or discern.|बुद्धी judgment
13|विवेक|Viveka|The ability to tell things apart.|discernment
14|न्याय|Nyāya|A school of inquiry concerned with knowledge and reasoning.|nyay logic
14|प्रमाण|Pramāṇa|A way of arriving at knowledge.|praman evidence
15|अहंकार|Ahaṃkāra|The I-maker, the activity through which I take something to be mine.|ahankar ahankara ahamkar ego identity
16|व्यष्टि|Vyaṣṭi|An individual unit of a larger whole.|व्यष्टी vyashti
17|समष्टि|Samaṣṭi|The collective or whole.|समष्टी samashti
18|सृष्टि|Sṛṣṭi|Creation or the world that emerges.|सृष्टी srushti srishti cosmos
18|महाभूत|Mahābhūta|A great element, such as earth or water.|elements panchamahabhuta
19|ज्ञानेश्वरी|Jñāneśvarī|Sant Jñāneśvar’s medieval Marathi commentary on the Gītā.|Dnyaneshwari Jnaneshwari Dnyaneshwar Gyaneshwari Jnaneshwar
20|ब्रह्मन्|Brahman|Ultimate reality, understood in Advaita as nondual.|brahm
20|अद्वैत|Advaita|Nonduality. In Śaṅkara’s teaching, the self and Brahman are one.|advait vedanta शंकर
21|दीक्षा|Dīkṣā|Initiation into a practice or tradition.|diksha
23|सूक्ष्म शरीर|Sūkṣma śarīra|The subtle body, a way of describing capacities behind bodily experience.|sukshma sharira
24|मनस्|Manas|The faculty that gathers impressions and directs attention.|मानस् mind reins
25|ज्ञानेन्द्रिय|Jñānendriya|A faculty of sense perception.|gyanendriya dnyanendriya
26|कर्मेन्द्रिय|Karmendriya|A faculty of action.|action organ
27|यम|Yama|Ethical restraint, the first limb of yoga.|
27|नियम|Niyama|An observance cultivated in daily life.|
28|स्थूल शरीर|Sthūla śarīra|The physical body.|sthula sharira
29|दोष|Doṣa|One of three organising principles in Ayurveda.|dosha vata pitta kapha tridosha
30|आसन|Āsana|A seat or posture.|asan
31|तन्मात्र|Tanmātra|A subtle element linked to a sensory quality.|tanmatra
34|वैशेषिक|Vaiśeṣika|A tradition that examines kinds of things and their properties.|vaisheshika
35|स्मृति|Smṛti|Recollection or memory.|smriti स्मृती
36|संस्कार|Saṃskāra|An impression that shapes a later response.|sanskar samskara
37|गुण|Guṇa|Here, one of the three strands of nature. Elsewhere, a quality.|guna sattva rajas tamas सत्त्व रजस् तमस्
39|प्राण|Prāṇa|Life breath or vitality.|prana pranayama breath
40|सांख्य|Sāṅkhya|A philosophy that distinguishes nature from its conscious witnesses.|samkhya sankhya
41|प्रत्याहार|Pratyāhāra|Withdrawal of the senses from their objects.|pratyahara
42|धारणा|Dhāraṇā|Holding attention at a chosen place.|dharana focus
42|ध्यान|Dhyāna|Sustaining a flow of attention.|dhyan meditation
43|समाधि|Samādhi|Absorption in which the object fills awareness.|samadhi
43|संयम|Saṃyama|Concentration, meditation and absorption brought together.|samyama
44|जीवात्मन्|Jīvātman|The individual self.|jivatma jiva
45|चित्त|Citta|The field of mental activity in Yoga.|chitta चित्त्
47|चैतन्य|Caitanya|Consciousness or sentience.|chaitanya awareness
47|परमात्मन्|Paramātman|The highest self.|paramatma
48|योग|Yoga|A discipline of stilling mental activity in Patañjali. The author also uses the word for union.|yog
49|मोक्ष|Mokṣa|Liberation from bondage.|moksha freedom
49|कैवल्य|Kaivalya|In classical Yoga, the independence of the seer.|liberation
50|चक्र|Cakra|A wheel or centre in a subtle body map.|chakra chakras
53|माया|Māyā|The power of appearance in the author’s account.|maya illusion
54|जाग्रत्|Jāgrat|Waking, the condition of outward awareness.|jagrat vaishvanara
55|स्वप्न|Svapna|Dream, the condition of inward experience.|swapna taijasa
55|सुषुप्ति|Suṣupti|Deep, dreamless sleep.|sushupti prajna
56|तुरीय|Turīya|The fourth, approached through inquiry into waking, dream and deep sleep.|turiya turya the fourth fourth state
56|ॐ|Oṃ|The syllable explored as A, U and M in the Māṇḍūkya Upaniṣad.|aum om mandukya
58|आन्वीक्षिकी|Ānvīkṣikī|Inquiry or reflective investigation.|anvikshiki अन्वेषिकी
59|कोऽहम्|Ko’ham|Who am I? The question to which the journey returns.|koham ko ham कोहम`
    .split("\n")
    .map((x) => x.split("|"));
export { chapters, terms, library };
