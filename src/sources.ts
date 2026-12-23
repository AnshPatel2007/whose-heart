// Where every fact in the app comes from. The About page prints this list.

export const SOURCES = {
  pelaez: {
    short: 'Pelaez 2005', title: 'Pelaez, Boyd, Rojas & Hoover (2005). Prevalence of blood circulation misconceptions among prospective elementary teachers. Advances in Physiology Education 29, 172–181.',
    url: 'https://journals.physiology.org/doi/full/10.1152/advan.00022.2004',
    backs: 'At the end of a college biology course, 60% of 85 students described the path of blood correctly on the written exam. When 88 were interviewed about their own drawings, 25% did, and 70% had errors. Wrong paths included heart to lungs to body, and body to lungs.'
  },
  chi: {
    short: 'Chi 1994', title: 'Chi, de Leeuw, Chiu & LaVancher (1994). Eliciting self-explanations improves understanding. Cognitive Science 18, 439–477.',
    url: 'https://doi.org/10.1207/s15516709cog1803_3',
    backs: 'Students’ drawings of blood flow fall into a few recognizable models. More students reached the correct model when they were asked to explain as they read (8 of 14, against 2 of 9).'
  },
  sinha: {
    short: 'Sinha & Kapur 2021', title: 'Sinha & Kapur (2021). When problem solving followed by instruction works. Review of Educational Research 91, 761–798.',
    url: 'https://doi.org/10.3102/00346543211019105',
    backs: 'Across 53 studies, trying a problem before being taught gave a moderate advantage. Younger children (grades 2 to 5) were an exception.'
  },
  animals: {
    short: 'OpenStax Biology', title: 'OpenStax Biology, 40.1: Overview of the circulatory system.',
    url: 'https://openstax.org/books/biology/pages/40-1-overview-of-the-circulatory-system',
    backs: 'How blood travels in fish, frogs, mammals and birds, why jellyfish do without, and the trade-off in open systems like a crab’s.'
  },
  heart: {
    short: 'OpenStax Anatomy', title: 'OpenStax Anatomy and Physiology 2e, 19.1: Heart anatomy.',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy',
    backs: 'Both sides pump the same amount of blood. The left side pushes much harder and has a much thicker wall. Names of the large vessels.'
  },
  output: {
    short: 'OpenStax Anatomy', title: 'OpenStax Anatomy and Physiology 2e, 19.4: Cardiac physiology.',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-4-cardiac-physiology',
    backs: 'A resting heart pumps about 5 liters a minute. Hard exercise can raise that to about 20.'
  },
  birth: {
    short: 'OpenStax Anatomy', title: 'OpenStax Anatomy and Physiology 2e, 20.6: Development of blood vessels and fetal circulation.',
    url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-6-development-of-blood-vessels-and-fetal-circulation',
    backs: 'The shortcuts around the lungs before birth, and how they close.'
  },
  insects: {
    short: 'Georgia Tech Biology', title: 'Georgia Tech, Organismal Biology: Animal circulatory systems.',
    url: 'https://organismalbio.biosci.gatech.edu/nutrition-transport-and-homeostasis/animal-circulatory-systems',
    backs: 'Insects take in oxygen through air tubes, not blood.'
  },
  crab: {
    short: 'McMahon 2001', title: 'McMahon (2001). Control of cardiovascular function and its evolution in Crustacea. Journal of Experimental Biology 204, 923–932.',
    url: 'https://doi.org/10.1242/jeb.204.5.923',
    backs: 'In crabs and their relatives, blood goes from the heart to the body, then through the gills, then back to the heart.'
  },
  cdc: {
    short: 'CDC', title: 'CDC: About dextro-transposition of the great arteries (d-TGA).',
    url: 'https://www.cdc.gov/heart-defects/about/d-tga.html',
    backs: 'About 1 in 3,846 US babies is born with d-TGA. All of them need surgery. The arterial switch is the most common operation and is usually done in the first month.'
  },
  timing: {
    short: 'Children’s Wisconsin', title: 'Children’s Wisconsin: Arterial switch procedure.',
    url: 'https://childrenswi.org/medical-professionals/herma-heart-institute/pediatric-heart-surgery/arterial-switch-procedure',
    backs: 'The left side of a newborn’s heart starts to lose strength as the lungs get easier to push through, so the operation is usually done in the first two weeks.'
  },
  switches: {
    short: 'Haeffele & Lui 2015', title: 'Haeffele & Lui (2015). Dextro-transposition of the great arteries: long-term sequelae of atrial and arterial switch. Cardiology Clinics 33, 543–558.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26471819/',
    backs: 'The older operation leaves the right side pumping to the body. The newer one swaps the arteries.'
  },
  jatene: {
    short: 'Embryo Project', title: 'Embryo Project Encyclopedia: The arterial switch operation (1954–1975).',
    url: 'https://embryo.asu.edu/pages/arterial-switch-operation-1954-1975',
    backs: 'The first successful arterial switch was in May 1975.'
  },
  fontan: {
    short: 'Cleveland Clinic', title: 'Cleveland Clinic: Fontan procedure.',
    url: 'https://my.clevelandclinic.org/health/treatments/24545-fontan-procedure',
    backs: 'The Fontan operation sends blood from the body to the lungs without a pump, for children born with one working pumping chamber.'
  },
  fontanExercise: {
    short: 'Mahendran 2023', title: 'Mahendran, Katz, Opotowsky & Lubert (2023). Exercise pathophysiology and testing in individuals with a Fontan circulation. CJC Pediatric and Congenital Heart Disease 2, 112–123.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10642126',
    backs: 'With this path the heart has a limited ability to raise blood flow during exercise.'
  },
  mirror: {
    short: 'Cleveland Clinic', title: 'Cleveland Clinic: Situs inversus.',
    url: 'https://my.clevelandclinic.org/health/diseases/23486-situs-inversus',
    backs: 'About 1 in 10,000 people have mirror-image organs, and it is usually harmless.'
  },
  harvey: {
    short: 'Friedland 2009', title: 'Friedland (2009). Discovery of the function of the heart and circulation of blood. Cardiovascular Journal of Africa 20, 160.',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3721262/',
    backs: 'Galen thought the body consumed blood. William Harvey worked out how much a heart pumps and published in 1628.'
  },
  aaas: {
    short: 'AAAS', title: 'Edwards (2011). The circulatory system, from Galen to Harvey. American Association for the Advancement of Science.',
    url: 'https://www.aaas.org/blog/scientia/circulatory-system-galen-harvey',
    backs: 'Galen’s ideas shaped medicine for about 1,500 years. Harvey saw that the heart pumps too much blood for the body to keep making it fresh.'
  },
  need: {
    short: 'Gillooly 2017', title: 'Gillooly et al. (2017). A broad-scale comparison of aerobic activity levels in vertebrates. Proceedings of the Royal Society B.',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5326522',
    backs: 'At the same body weight, resting fish, amphibians and reptiles use about 24 times less oxygen than resting mammals and birds.'
  },
  resistance: {
    short: 'MSD Manual', title: 'MSD Manual: Normal values for cardiac index and related measurements.',
    url: 'https://www.msdmanuals.com/professional/multimedia/table/normal-values-for-cardiac-index-and-related-measurements',
    backs: 'The body resists blood flow several times more than the lungs do.'
  },
  stairs: {
    short: 'Bassett 1997', title: 'Bassett et al. (1997). Energy cost of stair climbing and descending on the college alumnus questionnaire. Medicine & Science in Sports & Exercise 29, 1250–1254.',
    url: 'https://pubmed.ncbi.nlm.nih.gov/9309638/',
    backs: 'Climbing stairs at 70 steps a minute took about 8.6 times the energy of resting.'
  }
} as const
export type SourceId = keyof typeof SOURCES
