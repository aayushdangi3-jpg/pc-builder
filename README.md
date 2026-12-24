# 3D PC builder

Pick PC parts, see the build in 3D, and check that everything fits. Static site, drawn in code with three.js.

## Data credits

- Part data (`js/parts.js`): adapted from [BuildCores OpenDB](https://github.com/buildcores/buildcores-open-db), shortened and filtered. Licensed [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), so this data is for non-commercial use only.
- Store prices (`js/pricelist.js`): from [Pricify](https://github.com/pricify-ai/pc-hardware-prices), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), shortened, plus the shops named beside each part.
- Used prices: typical sale prices from [GPU Sold](https://gpusold.com/prices) and [GetPCParts](https://www.getpcparts.com/market-prices).

Prices are a dated snapshot, not live quotes.

## Budget finder

The start screen asks a few questions and then searches the price list for the cheapest set of parts that fits together and reaches the target (`js/budget.js`). The speed scores behind it are rough, hand-set ratings, not benchmarks.
