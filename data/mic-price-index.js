// Latest published CPI-U all-items index for the U.S. city average.
// Historical entries store that year's annual-average CPI-U index in originalPrice.cpiIndex.
// Update this value and asOf when a newer BLS monthly index is available.
const MIC_PRICE_INDEX = Object.freeze({
  name: "CPI-U, U.S. city average, all items",
  current: 337.511,
  asOf: "2026-10",
  source: "https://www.bls.gov/data/inflation_calculator.htm",
  dataSource: "https://www.bls.gov/regions/mid-atlantic/data/consumerpriceindexhistorical_us_table.htm",
});
