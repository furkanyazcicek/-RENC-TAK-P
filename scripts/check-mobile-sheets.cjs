// 5175'teki yerel önizlemeyi ve Playwright'ın Chromium tarayıcısını kullanır.
// Playwright dışarıda kuruluysa ilgili node_modules dizini NODE_PATH ile verilebilir.
const assert = require('node:assert/strict')
const { chromium } = require('playwright')

async function check(browser) {
  const url = 'http://127.0.0.1:5175'
  const page = await browser.newPage({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true })
  await page.route('**/*', route => route.request().url().startsWith(url + '/') ? route.continue() : route.abort())
  page.setDefaultTimeout(5000)
  const cdp = await page.context().newCDPSession(page)
  const dialog = page.getByRole('dialog')
  const grip = dialog.locator('[data-sheet-grip]')
  const points = page.locator('.cd-discover-rank-trigger')
  const list = dialog.locator('.cd-points-body')

  async function swipe(target, dx, dy, { cancel = false, movesPanel = true } = {}) {
    await dialog.waitFor()
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
    const top = (await dialog.boundingBox()).y
    const box = await target.boundingBox()
    const x = box.x + box.width / 2
    const y = box.y + box.height / 2
    const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints })
    await send('touchStart', [{ x, y }])
    for (let i = 1; i <= 8; i++) {
      await send('touchMove', [{ x: x + dx * i / 8, y: y + dy * i / 8 }])
    }
    // Tarayıcının son dokunma konumunu ekrana çizmesini bekle.
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    const shift = (await dialog.boundingBox()).y - top
    assert(Math.abs(shift - (movesPanel ? dy : 0)) < 3, 'Panelin konumu hareketle uyumsuz')
    await send(cancel ? 'touchCancel' : 'touchEnd', [])
  }

  async function checkReturned() {
    await dialog.evaluate(el => Promise.all(el.getAnimations().map(animation => animation.finished)))
    assert.equal(await dialog.evaluate(el => getComputedStyle(el).translate), 'none')
  }

  await page.goto(url + '/topluluk-onizleme')
  await points.tap()
  await swipe(grip, 0, 30)
  await checkReturned()
  await swipe(grip, 0, 138, { cancel: true })
  await checkReturned()
  await swipe(grip, 130, 110, { movesPanel: false })
  await checkReturned()

  // İçerik önce kaymalı. Aynı hareketle başa ulaşmak paneli kapatmamalı.
  await swipe(list, 0, -150, { movesPanel: false })
  await page.waitForFunction(() => document.querySelector('.cd-points-body').scrollTop > 5)
  await swipe(list, 0, 210, { movesPanel: false })
  await page.waitForFunction(() => document.querySelector('.cd-points-body').scrollTop < 1)
  await swipe(list, 0, 145)
  await dialog.waitFor({ state: 'hidden' })
  assert.notEqual(await page.evaluate(() => document.body.style.overflow), 'hidden')

  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const trigger of [points, page.locator('.cd-filter-button'), page.locator('.cd-top-buttons [aria-label^="Bildirimler"]')]) {
    await trigger.tap()
    await swipe(grip, 0, 120)
    await dialog.waitFor({ state: 'hidden' })
  }

  await page.setViewportSize({ width: 768, height: 1024 })
  await points.tap()
  await swipe(dialog.locator('h2').first(), 0, 135, { movesPanel: false })
  assert(await dialog.isVisible())
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })

  await page.setViewportSize({ width: 375, height: 667 })
  for (const [path, button] of [['/', 'Soru sor'], ['/defterim-onizleme', 'Klasörleri aç']]) {
    await page.goto(url + path)
    await page.getByRole('button', { name: button, exact: true }).first().tap()
    await swipe(grip, 0, 130)
    await dialog.waitFor({ state: 'hidden' })
  }
  console.log('Alttan açılan pencereler, içerik kaydırma, iptal, azaltılmış hareket ve tablet yerleşimi doğrulandı.')
}

async function run() {
  const browser = await chromium.launch()
  try {
    await check(browser)
  } finally {
    await browser.close()
  }
}
run().catch(error => { console.error(error); process.exitCode = 1 })
