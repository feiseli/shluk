// Self-contained example shared by the offline page and the Node tests.
const comparison = (() => {
  const aliases = new Map([
    ['coast no. 8', 'coast-8'],
    ['חוף 8', 'coast-8']
  ])

  function normalize({ title, size, price, shop }) {
    const product = aliases.get(title.trim().toLowerCase())
    const volume = /^(\d+(?:\.\d{1,3})?)\s*(ml|cl|l|מ״ל)$/iu.exec(size.trim())
    const amount = /^₪?\s*(\d+)(?:\.(\d{1,2}))?$/.exec(price.trim())
    if (!product || !volume || !amount || !shop.trim()) return null

    const factor = { ml: 1, cl: 10, l: 1000, 'מ״ל': 1 }[volume[2].toLowerCase()]
    const [whole, fraction = ''] = volume[1].split('.')
    const ml = (Number(whole) * 1000 + Number(fraction.padEnd(3, '0'))) * factor / 1000
    const agorot = Number(amount[1]) * 100 + Number((amount[2] || '').padEnd(2, '0'))
    if (![ml, agorot].every(n => Number.isSafeInteger(n) && n > 0)) return null
    return { product, ml, agorot, shop: shop.trim() }
  }

  function rank(rows, product, ml) {
    const offers = new Map()
    for (const row of rows) {
      const offer = normalize(row)
      if (!offer || offer.product !== product || offer.ml !== ml) continue
      const current = offers.get(offer.shop)
      if (!current || offer.agorot < current.agorot) offers.set(offer.shop, offer)
    }
    return [...offers.values()]
      .sort((a, b) => a.agorot - b.agorot || a.shop.localeCompare(b.shop, 'en'))
      .slice(0, 3)
  }

  return { normalize, rank }
})()

if (typeof module !== 'undefined') module.exports = comparison
