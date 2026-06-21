/**
 * Playwright site test — nesli_site/index.html
 * Tüm bölümler, tema, dil, animasyonlar kontrol edilir.
 * Ekran görüntüleri artifacts klasörüne kaydedilir.
 */

const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const SITE_URL = 'file:///Users/neslihanbulur/Documents/pythons/nesli_site/index.html';
const OUT_DIR = '/Users/neslihanbulur/.gemini/antigravity/brain/31ffee20-b35e-4c61-915f-1da447d562c2/screenshots';

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

const results = [];

async function ss(page, name) {
    const file = path.join(OUT_DIR, `${name}.png`);
    await page.screenshot({ path: file, fullPage: false });
    return file;
}

(async () => {
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();

    // Catch JS errors
    const jsErrors = [];
    page.on('pageerror', err => jsErrors.push(err.message));
    page.on('console', msg => {
        if (msg.type() === 'error') jsErrors.push(msg.text());
    });

    await page.goto(SITE_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);

    // 1) Hero screenshot (light)
    await ss(page, '01_hero_light');
    results.push('✅ Hero (light) ekran görüntüsü alındı');

    // 2) Check nav links visible
    const navLinks = await page.$$eval('.nav-link', els => els.map(e => e.textContent.trim()));
    results.push(`✅ Nav linkleri: ${navLinks.join(', ')}`);

    // 3) Name in hero
    const name = await page.$eval('.name', el => el.textContent.trim());
    results.push(name.includes('Neslihan') ? `✅ İsim doğru: "${name}"` : `❌ İsim hatalı: "${name}"`);

    // 4) Research tags
    const tags = await page.$$eval('.tag', els => els.map(e => e.textContent.trim()));
    results.push(`✅ Araştırma tag'leri (${tags.length}): ${tags.join(' | ')}`);

    // 5) Dark mode toggle
    await page.click('#themeToggle');
    await page.waitForTimeout(400);
    const theme = await page.getAttribute('html', 'data-theme');
    await ss(page, '02_hero_dark');
    results.push(theme === 'dark' ? '✅ Karanlık tema aktif' : `❌ Tema değişmedi: ${theme}`);

    // 6) Switch back to light
    await page.click('#themeToggle');
    await page.waitForTimeout(300);

    // 7) EN language toggle
    await page.click('#langToggle');
    await page.waitForTimeout(400);
    const greetingEN = await page.$eval('.greeting', el => el.textContent.trim());
    results.push(greetingEN.toLowerCase().includes('hello') ? `✅ İngilizce dil: "${greetingEN}"` : `❌ Dil değişmedi: "${greetingEN}"`);

    // 8) Switch back to TR
    await page.click('#langToggle');
    await page.waitForTimeout(300);

    // 9) Scroll to Biyografi
    await page.click('a[href="#about"]');
    await page.waitForTimeout(600);
    await ss(page, '03_about');
    const aboutText = await page.$eval('.about-content p', el => el.textContent.trim());
    results.push(aboutText.length > 50 ? '✅ Biyografi bölümü dolu' : '❌ Biyografi boş');

    // 10) Scroll to CV
    await page.click('a[href="#cv"]');
    await page.waitForTimeout(600);
    await ss(page, '04_cv');
    const cvCards = await page.$$('.cv-card');
    results.push(`✅ CV kartları: ${cvCards.length} adet`);

    // 11) Scroll to Publications
    await page.click('a[href="#publications"]');
    await page.waitForTimeout(700);
    await ss(page, '05_publications');
    const pubCards = await page.$$('.pub-card');
    results.push(`✅ Yayın kartları: ${pubCards.length} adet`);

    // 12) Scroll to Contact
    await page.click('a[href="#contact"]');
    await page.waitForTimeout(600);
    await ss(page, '06_contact');
    const formVisible = await page.$eval('#contactForm', el => el.offsetHeight > 0);
    results.push(formVisible ? '✅ İletişim formu görünür' : '❌ Form görünmüyor');

    // 13) Mobile view
    await ctx.close();
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mobilePage = await mobileCtx.newPage();
    await mobilePage.goto(SITE_URL, { waitUntil: 'networkidle' });
    await mobilePage.waitForTimeout(1200);
    await mobilePage.screenshot({ path: path.join(OUT_DIR, '07_mobile.png'), fullPage: false });
    results.push('✅ Mobil (390px) ekran görüntüsü alındı');
    await mobileCtx.close();

    // 14) Full-page screenshot
    const fullCtx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    const fullPage = await fullCtx.newPage();
    await fullPage.goto(SITE_URL, { waitUntil: 'networkidle' });
    await fullPage.waitForTimeout(1200);
    await fullPage.screenshot({ path: path.join(OUT_DIR, '00_fullpage.png'), fullPage: true });
    results.push('✅ Full-page ekran görüntüsü alındı');
    await fullCtx.close();

    await browser.close();

    // Report
    console.log('\n=== PLAYWRIGHT TEST RAPORU ===\n');
    results.forEach(r => console.log(r));
    if (jsErrors.length) {
        console.log('\n❌ JavaScript Hataları:');
        jsErrors.forEach(e => console.log('  •', e));
    } else {
        console.log('\n✅ JavaScript hatası yok');
    }
    console.log(`\nEkran görüntüleri: ${OUT_DIR}`);
    console.log('==============================\n');
})();
