// 5175'teki yerel önizleme ve Playwright Chromium ile çalışır.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function check(browser) {
  const url = 'http://127.0.0.1:5175/topluluk-onizleme'
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  await page.route('**/*', route => route.request().url().startsWith(new URL(url).origin + '/') ? route.continue() : route.abort())
  page.setDefaultTimeout(5000)
  const session = await page.context().newCDPSession(page)
  const send = (type, touchPoints) => session.send('Input.dispatchTouchEvent', { type, touchPoints })
  const ready = page.locator('.swipe-back-indicator[data-active][data-ready]')
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))

  async function swipe({ x = 35, y = 365, dx = 165, dy = 6, cancel = false, reverse = false, back = false } = {}) {
    await settle()
    const from = page.url()
    await send('touchStart', [{ x, y }])
    for (let i = 1; i <= 8; i++) {
      await send('touchMove', [{ x: x + dx * i / 8, y: y + dy * i / 8 }])
    }
    await settle()
    assert.equal(await ready.count(), back || cancel || reverse ? 1 : 0, 'Geri dönüş eşiği')
    if (reverse) await send('touchMove', [{ x: x + 20, y }])
    await send(cancel ? 'touchCancel' : 'touchEnd', [])
    await settle()
    assert.equal(await ready.count(), 0)
    if (!back) assert.equal(page.url(), from)
  }

  await page.goto(url)
  const nav = page.locator('.cd-mobile-nav')
  const points = page.locator('.cd-discover-rank-trigger')
  await points.waitFor()
  await swipe() // Uygulamaya ilk giriş
  await nav.getByLabel('Profil', { exact: true }).tap()
  await page.waitForURL(url + '?ekran=profil')
  const profile = page.url()
  await nav.getByLabel('Ana Sayfa', { exact: true }).tap()
  await page.waitForURL(url)
  await points.waitFor()
  await swipe({ dx: 40 })
  await swipe({ x: 230, dx: -160 })
  await swipe({ dx: 130, dy: 160 })
  await swipe({ cancel: true })
  await swipe({ reverse: true })
  for (const target of [page.locator('.cd-subject-rail'), page.locator('.cd-discover-search input')]) {
    const box = await target.boundingBox()
    await swipe({ x: box.x + 35, y: box.y + box.height / 2 })
  }
  await points.tap()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  await dialog.evaluate(el => Promise.all(el.getAnimations().map(a => a.finished)))
  await swipe({ y: 550 })
  assert(await dialog.isVisible())
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })

  const question = page.locator('button.cd-hybrid-question').first()
  await question.tap()
  await page.waitForURL(location => location.searchParams.get('ekran') === 'cozumler')
  await page.locator('.cd-detail-summary').waitFor()
  await swipe({ back: true })
  await page.waitForURL(url)
  await points.waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await swipe({ back: true })
  await page.waitForURL(profile)
  await swipe({ back: true })
  await page.waitForURL(url)
  await points.waitFor()
  await swipe()
  await page.goto('http://127.0.0.1:5175/defterim-onizleme')
  await page.locator('.defter-new').tap()
  await page.locator('.defter-paper').first().waitFor()
  await page.getByRole('button', { name: 'Kalem', exact: true }).tap()
  const finger = page.locator('.defter-finger')
  if (await finger.getAttribute('aria-pressed') !== 'true') await finger.tap()
  await swipe({ x: 70, y: 355 })
  await page.locator('button[aria-label="Geri al"]:enabled').waitFor({ state: 'attached' })
  assert(await page.locator('.defter-flow').isVisible())
  console.log('Defterde sağa doğru çizim, sayfa geçmişi, hareket yönü, iptal, yatay alanlar, açık panel ve azaltılmış hareket doğrulandı.')
}

;(async () => {
  const browser = await chromium.launch()
  try { await check(browser) } finally { await browser.close() }
})().catch(error => { console.error(error); process.exitCode = 1 })
