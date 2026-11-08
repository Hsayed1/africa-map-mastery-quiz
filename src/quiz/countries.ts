// The country list, in the fixed order questions are asked. Replace or reorder freely.
export type Country = { code: string; name: string };

export const COUNTRIES: Country[] = [
  { code: "NGA", name: "Nigeria" }, { code: "EGY", name: "Egypt" }, { code: "KEN", name: "Kenya" },
  { code: "GMB", name: "Gambia" }, { code: "ZAF", name: "South Africa" }, { code: "NER", name: "Niger" },
  { code: "MAR", name: "Morocco" }, { code: "LSO", name: "Lesotho" }, { code: "ETH", name: "Ethiopia" },
  { code: "DJI", name: "Djibouti" }, { code: "GHA", name: "Ghana" }, { code: "SWZ", name: "Eswatini" },
  { code: "COD", name: "DR Congo" }, { code: "MDG", name: "Madagascar" }, { code: "DZA", name: "Algeria" },
  { code: "AGO", name: "Angola" }, { code: "BEN", name: "Benin" }, { code: "BWA", name: "Botswana" },
  { code: "BFA", name: "Burkina Faso" }, { code: "BDI", name: "Burundi" }, { code: "CPV", name: "Cabo Verde" },
  { code: "CMR", name: "Cameroon" }, { code: "CAF", name: "Central African Republic" }, { code: "TCD", name: "Chad" },
  { code: "COM", name: "Comoros" }, { code: "COG", name: "Republic of the Congo" }, { code: "CIV", name: "Côte d'Ivoire" },
  { code: "GNQ", name: "Equatorial Guinea" }, { code: "ERI", name: "Eritrea" }, { code: "GAB", name: "Gabon" },
  { code: "GIN", name: "Guinea" }, { code: "GNB", name: "Guinea-Bissau" }, { code: "LBR", name: "Liberia" },
  { code: "LBY", name: "Libya" }, { code: "MWI", name: "Malawi" }, { code: "MLI", name: "Mali" },
  { code: "MRT", name: "Mauritania" }, { code: "MUS", name: "Mauritius" }, { code: "MOZ", name: "Mozambique" },
  { code: "NAM", name: "Namibia" }, { code: "RWA", name: "Rwanda" }, { code: "STP", name: "São Tomé and Príncipe" },
  { code: "SEN", name: "Senegal" }, { code: "SYC", name: "Seychelles" }, { code: "SLE", name: "Sierra Leone" },
  { code: "SOM", name: "Somalia" }, { code: "SSD", name: "South Sudan" }, { code: "SDN", name: "Sudan" },
  { code: "TZA", name: "Tanzania" }, { code: "TGO", name: "Togo" }, { code: "TUN", name: "Tunisia" },
  { code: "UGA", name: "Uganda" }, { code: "ZMB", name: "Zambia" }, { code: "ZWE", name: "Zimbabwe" },
];

export const countryName = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;
