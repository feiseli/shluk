const test = require('node:test')
const assert = require('node:assert/strict')
const { normalize, rank } = require('./compare')
const rows = require('./sample')
const top = (entries = rows) => rank(entries, 'coast-8', 700)

test('Hebrew and English labels share a product and volume', () => {
  for (const row of rows.slice(3, 7)) {
    assert.equal(normalize(row).ml, 700)
    assert.equal(normalize(row).product, 'coast-8')
  }
})
test('fractional shekels are exact', () => {
  assert.equal(normalize({ ...rows[0], price: '₪ 119.9' }).agorot, 11990)
})
test('invalid values and unknown editions stay out', () => {
  for (const change of [{price:'0'}, {price:'12.005'}, {size:'0.5 ml'}, {size:'2 x 700 ml'}, rows[7]]) {
    assert.equal(normalize({ ...rows[0], ...change }), null)
  }
})
test('only three shops for the exact size, cheapest first', () => {
  assert.deepEqual(top().map(o => o.agorot), [11990, 12500, 13900])
  assert.equal(rank(rows, 'coast-8', 500)[0].shop, 'Pier')
  assert.deepEqual(rank(rows, 'coast-8', 750), [])
})
test('ties and duplicate shops give stable results across input orders', () => {
  const entries = [...rows, { ...rows[3], price: '119.90' }]
  assert.deepEqual(top(entries).map(o => o.shop), ['Cove', 'Pier', 'Reef'])
  assert.deepEqual(top(entries), top(entries.reverse()))
})
