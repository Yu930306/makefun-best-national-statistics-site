// NationLens data: 12 countries, 6 indicators.
// Every figure below was read from the World Bank's World Development
// Indicators (WDI) public API on 2026-11-27. Population, GDP, GDP per
// capita, surface area and GDP growth are 2024 values; life expectancy is
// 2023, the latest year the World Bank publishes for it. Population
// density is derived here as population divided by surface area and is
// labelled as derived wherever it is shown. Values are stored in full;
// the views round them for display.

const COUNTRIES = [
  {
    code: 'US', name: 'United States', region: 'North America',
    population: 340003797, gdp: 29298013000000, gdpPerCapita: 86169.66,
    lifeExpectancy: 78.39, area: 9831510, gdpGrowth: 2.79,
  },
  {
    code: 'CN', name: 'China', region: 'East Asia',
    population: 1408975000, gdp: 18729668435848, gdpPerCapita: 13293.12,
    lifeExpectancy: 77.95, area: 9562910, gdpGrowth: 4.96,
  },
  {
    code: 'DE', name: 'Germany', region: 'Europe',
    population: 83516593, gdp: 4685592577804.69, gdpPerCapita: 56103.73,
    lifeExpectancy: 81.04, area: 357680, gdpGrowth: -0.50,
  },
  {
    code: 'JP', name: 'Japan', region: 'East Asia',
    population: 123975371, gdp: 4190008188358.57, gdpPerCapita: 33797.10,
    lifeExpectancy: 84.04, area: 377974.71, gdpGrowth: -0.24,
  },
  {
    code: 'IN', name: 'India', region: 'South Asia',
    population: 1450935791, gdp: 3760813470500.86, gdpPerCapita: 2591.99,
    lifeExpectancy: 72.00, area: 3287263, gdpGrowth: 7.10,
  },
  {
    code: 'GB', name: 'United Kingdom', region: 'Europe',
    population: 69281000, gdp: 3695539513534.15, gdpPerCapita: 53341.31,
    lifeExpectancy: 81.24, area: 243610, gdpGrowth: 1.08,
  },
  {
    code: 'FR', name: 'France', region: 'Europe',
    population: 68551653, gdp: 3160442622465.08, gdpPerCapita: 46103.08,
    lifeExpectancy: 82.83, area: 606410, gdpGrowth: 1.19,
  },
  {
    code: 'CA', name: 'Canada', region: 'North America',
    population: 41262329, gdp: 2270076189683.46, gdpPerCapita: 55015.71,
    lifeExpectancy: 81.63, area: 15634410, gdpGrowth: 2.05,
  },
  {
    code: 'BR', name: 'Brazil', region: 'South America',
    population: 211998573, gdp: 2185821610689.31, gdpPerCapita: 10310.55,
    lifeExpectancy: 75.85, area: 8510420, gdpGrowth: 3.42,
  },
  {
    code: 'KR', name: 'South Korea', region: 'East Asia',
    population: 51751065, gdp: 1875388209406.8, gdpPerCapita: 36238.64,
    lifeExpectancy: 83.43, area: 100460, gdpGrowth: 2.00,
  },
  {
    code: 'MX', name: 'Mexico', region: 'North America',
    population: 130861007, gdp: 1830489311088.89, gdpPerCapita: 13988.04,
    lifeExpectancy: 75.07, area: 1957193.9, gdpGrowth: 1.35,
  },
  {
    code: 'AU', name: 'Australia', region: 'Oceania',
    population: 27194286, gdp: 1757022451652.83, gdpPerCapita: 64609.99,
    lifeExpectancy: 83.05, area: 7741220, gdpGrowth: 1.37,
  },
];

// Population density (people per sq km) is derived from the two World
// Bank figures above, so it is computed here rather than typed in.
for (const c of COUNTRIES) c.density = c.population / c.area;

const INDICATORS = [
  {
    id: 'population', label: 'Population', short: 'Population',
    unit: 'people', wb: 'SP.POP.TOTL', year: 2024,
    source: 'World Bank, World Development Indicators',
    about: 'Total population, midyear estimates. Counts all residents regardless of legal status or citizenship.',
    format: 'people',
  },
  {
    id: 'gdp', label: 'GDP', short: 'GDP',
    unit: 'US$', wb: 'NY.GDP.MKTP.CD', year: 2024,
    source: 'World Bank, World Development Indicators',
    about: 'Gross domestic product at purchaser\u2019s prices, in current US dollars: the value of all goods and services produced in the year.',
    format: 'money',
  },
  {
    id: 'gdpPerCapita', label: 'GDP per capita', short: 'GDP / person',
    unit: 'US$ per person', wb: 'NY.GDP.PCAP.CD', year: 2024,
    source: 'World Bank, World Development Indicators',
    about: 'GDP divided by midyear population, in current US dollars. A rough gauge of average output per person, not of income.',
    format: 'money',
  },
  {
    id: 'lifeExpectancy', label: 'Life expectancy', short: 'Life expectancy',
    unit: 'years', wb: 'SP.DYN.LE00.IN', year: 2023,
    source: 'World Bank, World Development Indicators',
    about: 'Life expectancy at birth, in years: how long a newborn would live if mortality patterns stayed as they are. 2023 is the latest year published.',
    format: 'years',
  },
  {
    id: 'area', label: 'Surface area', short: 'Area',
    unit: 'sq km', wb: 'AG.SRF.TOTL.K2', year: 2024,
    source: 'World Bank, World Development Indicators',
    about: 'A country\u2019s total surface area, land plus inland waters, in square kilometres.',
    format: 'area',
  },
  {
    id: 'gdpGrowth', label: 'GDP growth', short: 'GDP growth',
    unit: '% per year', wb: 'NY.GDP.MKTP.KD.ZG', year: 2024,
    source: 'World Bank, World Development Indicators',
    about: 'Annual percentage growth of GDP at market prices, in constant local currency. Negative means the economy shrank.',
    format: 'percent',
  },
  {
    id: 'density', label: 'Population density', short: 'Density',
    unit: 'people / sq km', wb: 'derived', year: 2024,
    source: 'Derived: population \u00f7 surface area, both World Bank 2024',
    about: 'People per square kilometre, computed from the population and surface-area figures above. Not a World Bank series of its own.',
    format: 'density',
  },
];

// World context figures, for the home page. Population: United Nations,
// World Population Prospects 2024 (about 8.2 billion in 2024). World GDP:
// World Bank, 2024 (about $111.3 trillion).
const WORLD = {
  population2024: 8200000000,
  gdp2024: 111300000000000,
  populationLabel: '8.2 billion',
  gdpLabel: '$111.3 tn',
};
