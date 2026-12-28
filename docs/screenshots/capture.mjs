// LJVIS2 kasutusjuhendi ekraanipiltide genereerimine.
//
// Eeldab, et kohalik stack käib (docker compose up -d) ja frontend dev-server
// on aadressil http://localhost:3001 (vt docs/screenshots/README.md).
//
// Kasutus:
//   cd docs/screenshots
//   npm install
//   npx playwright install chromium
//   node capture.mjs                # kõik pildid
//   node capture.mjs sisselogimine  # ainult failinime mustriga sobivad
//
// Pildid kirjutatakse:
//   docs/user-guide/images/<jaotis>/...
//   docs/admin-guide/images/<jaotis>/...

import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DOCS = resolve(__dirname, '..');
const BASE = process.env.LJVIS_BASE ?? 'http://localhost:3001';
const PERSONAL_CODE = process.env.LJVIS_PERSONAL_CODE ?? '60001019906'; // Super Admin
const filter = process.argv[2] ?? '';

const VIEWPORT = { width: 1440, height: 900 };

/** @typedef {{ name: string, run: (page: import('playwright').Page) => Promise<void> }} Shot */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function settle(page, ms = 700) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await sleep(ms);
}

async function shoot(page, relPath) {
  const abs = resolve(DOCS, relPath);
  await mkdir(dirname(abs), { recursive: true });
  await settle(page);
  await page.getByText(/^Loading\.\.\.$/).waitFor({ state: 'hidden', timeout: 30000 });
  await page.screenshot({ path: abs, fullPage: false });
  console.log('  ✓', relPath);
}

async function gotoShot(page, route, relPath) {
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded' });
  await shoot(page, relPath);
}

async function login(context) {
  const page = await context.newPage();
  await page.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
  await settle(page);
  // "Ametnikule" veerg on teine nupp — tekst on locale-sõltuvus, kasuta fallback.
  const loginBtn = page.getByRole('button', { name: /Sisene süsteemi|Enter the system/i });
  await loginBtn.nth(Math.min(1, (await loginBtn.count()) - 1)).click();
  await page.waitForLoadState('domcontentloaded');
  await settle(page, 1000);
  // tara-mock: vali õige isikukood ja kinnita.
  const radio = page.locator(`input[type=radio]`, { hasText: '' }).first();
  // radio labelid on kujul "60001019906 Admin Super"
  const target = page.locator('label, body').getByText(PERSONAL_CODE, { exact: false }).first();
  await target.click().catch(async () => {
    await page.locator('input[type=radio]').first().check();
  });
  await page.getByRole('button', { name: /kinnita|confirm/i }).first().click();
  await page.waitForURL((u) => !u.pathname.startsWith('/auth/callback'), { timeout: 30000 }).catch(() => {});
  await page.waitForFunction(() => document.body.innerText.includes('Töölaud') || document.body.innerText.includes('Desktop'), null, { timeout: 30000 });
  await settle(page, 800);
  return page;
}

async function openRoleMenu(page) {
  await page.getByRole('button', { name: /^Vaade/ }).click().catch(() => {});
  await sleep(500);
}

async function switchRole(page, label) {
  await openRoleMenu(page);
  await page.locator('.header-role-menu').getByRole('button', { name: label, exact: true }).click();
  await settle(page, 1500);
}

async function firstRowHref(page, linkPattern) {
  const link = page.locator(`a[href*="${linkPattern}"]`).first();
  await link.waitFor({ timeout: 5000 }).catch(() => {});
  return (await link.getAttribute('href').catch(() => null)) ?? null;
}

async function openCompoundTab(page, key, tabName, relPath) {
  await page.goto(`${BASE}/control-forms/compound/${key}`, { waitUntil: 'domcontentloaded' });
  await settle(page, 1200);
  if (tabName) {
    await page.getByRole('tab', { name: tabName }).click({ timeout: 8000 }).catch(() => {});
    await sleep(900);
  }
  await shoot(page, relPath);
}

// ---------------------------------------------------------------------------
// Pildikomplekt
// ---------------------------------------------------------------------------
/** @type {Shot[]} */
const shots = [
  {
    name: 'user-guide/sisselogimine',
    run: async (page) => {
      // Väljalogitud sisselogimisleht — eraldi kontekst ilma küpsiseta.
      const ctx = await page.context().browser().newContext({ viewport: VIEWPORT, locale: 'et-EE', deviceScaleFactor: 2 });
      await ctx.addInitScript(() => localStorage.setItem('i18nextLng', 'et'));
      const p = await ctx.newPage();
      await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
      await settle(p);
      await shoot(p, 'user-guide/images/02-sisselogimine/01-sisselogimisleht.png');
      await p.getByRole('link', { name: /Kuva rohkem/i }).click().catch(() => {});
      await sleep(300);
      await shoot(p, 'user-guide/images/02-sisselogimine/02-sisselogimisleht-kirjeldus.png');
      await ctx.close();
    },
  },
  {
    name: 'user-guide/toolaud',
    run: async (page) => {
      // Töölaua ülaosa — "Koondvorm" + "Vormid" plokid (LJVIS2-37).
      await gotoShot(page, '/', 'user-guide/images/04-toolaud/01-toolaud.png');
      const scrollToHeading = async (re) => {
        await page.evaluate((src) => {
          const rx = new RegExp(src, 'i');
          const h = [...document.querySelectorAll('h1,h2,h3')].find((e) =>
            rx.test(e.textContent || ''));
          (h ?? document.body).scrollIntoView({ block: 'start' });
        }, re);
        await sleep(700);
      };
      // "Töös olevad koondvormid" tabel (grupeeritud koondvormi kaupa).
      await scrollToHeading('Töös olevad koondvormid');
      await page.screenshot({
        path: resolve(DOCS, 'user-guide/images/04-toolaud/02-toolaud-tabel.png'),
      });
      console.log('  ✓', 'user-guide/images/04-toolaud/02-toolaud-tabel.png');
      // Tähelepanu vajab plokk (tähtajad, kinnitamata jne) — kui eksisteerib
      await scrollToHeading('Tähelepanu vajab');
      await page.screenshot({
        path: resolve(DOCS, 'user-guide/images/04-toolaud/03-tahelepanu.png'),
      }).catch(() => {});
      console.log('  ✓', 'user-guide/images/04-toolaud/03-tahelepanu.png');
      // "Töös olevad vormid" tabel (iseseisvad vormid).
      await scrollToHeading('Töös olevad vormid');
      await page.screenshot({
        path: resolve(
          DOCS,
          'user-guide/images/04-toolaud/04-toolaud-vormid-tabel.png',
        ),
      });
      console.log(
        '  ✓',
        'user-guide/images/04-toolaud/04-toolaud-vormid-tabel.png',
      );
    },
  },
  {
    name: 'user-guide/teavitused',
    run: async (page) => {
      await gotoShot(page, '/notifications', 'user-guide/images/20-teavitused/01-teavitused.png');
      // Kelluke (teavituste arv) — näita badge'i
      const bell = page.locator('button[aria-label*="Teavitused"]').first();
      if (await bell.count() > 0) {
        await bell.scrollIntoViewIfNeeded().catch(() => {});
        await sleep(300);
      }
      // Saadetud kirjad vahekaart
      await page.getByRole('tab', { name: /Saadetud kirjad/i }).click({ timeout: 5000 }).catch(() => {});
      await sleep(1200);
      await shoot(page, 'user-guide/images/20-teavitused/02-saadetud-kirjad.png');
      // Klõpsa esimesele "Ebaõnnestunud" kirjele (error-staatusega) et näha raport-nupp
      const errorRow = page.locator('tr, [class*="row"]').filter({ hasText: /Viga|error/i }).first();
      if (await errorRow.count() > 0) {
        await errorRow.scrollIntoViewIfNeeded().catch(() => {});
        await sleep(400);
        await shoot(page, 'user-guide/images/20-teavitused/03-veaga-kiri.png');
      }
    },
  },
  {
    name: 'user-guide/menyy',
    run: async (page) => {
      await gotoShot(page, '/', 'user-guide/images/03-menyy/01-vasakmenyy.png');
      await page.getByRole('button', { name: 'Haldus' }).click().catch(() => {});
      await sleep(400);
      await shoot(page, 'user-guide/images/03-menyy/02-haldus-alammenyy.png');
      await openRoleMenu(page);
      await shoot(page, 'user-guide/images/03-menyy/03-vaade-rollivahetus.png');
      await page.keyboard.press('Escape').catch(() => {});
    },
  },
  {
    name: 'user-guide/kodaniku-toolaud',
    run: async (page) => {
      await switchRole(page, 'Kodanik');
      await shoot(page, 'user-guide/images/01-sissejuhatus/01-kodaniku-toolaud.png');
      await shoot(page, 'user-guide/images/04-toolaud/03-kodaniku-toolaud.png');
      await switchRole(page, 'Ametnik');
    },
  },

  // --- Vormide loomisvaated (tühjad) ---
  { name: 'user-guide/vorm-valisrikkumine', run: (p) => gotoShot(p, '/control-forms/foreign-violation/new', 'user-guide/images/06-vorm-valisrikkumine/01-loomisvaade.png') },
  {
    name: 'user-guide/vorm-liitvorm',
    run: async (page) => {
      await gotoShot(page, '/control-forms/compound/new?types=transport-interruption', 'user-guide/images/07-vorm-liitvorm/01-loomisvaade.png');
      await page.getByRole('button', { name: 'Lisa haagis' }).click();
      await page.locator('#trailerRegNr_0').fill('123ABC');
      await page.getByRole('button', { name: /Lisa haagise tehno kontrollvorm/i }).click();
      const trailerHeading = page.getByRole('heading', { name: 'Haagis 1' });
      await trailerHeading.scrollIntoViewIfNeeded();
      await sleep(500);
      await shoot(page, 'user-guide/images/07-vorm-liitvorm/03-haagis-ja-tehnovormi-vahekaart.png');
      const formNavigation = page.getByRole('navigation', { name: 'Valitud kontrollvormid' });
      await formNavigation.scrollIntoViewIfNeeded();
      await sleep(500);
      await shoot(page, 'user-guide/images/07-vorm-liitvorm/04-alumine-vorminavigatsioon.png');
    },
  },
  { name: 'user-guide/vorm-tooinspektsioon', run: (p) => gotoShot(p, '/control-forms/labour-inspection/new', 'user-guide/images/08-vorm-tooinspektsioon/01-loomisvaade.png') },
  { name: 'user-guide/vorm-hea-maine', run: (p) => gotoShot(p, '/control-forms/good-repute/new', 'user-guide/images/12-vorm-hea-maine/01-loomisvaade.png') },

  // --- NU sobimatusteated: hea maine vormi "Loo ERRU sobimatusteade" nupp ---
  // Eeldab avaldatud + sobimatuks tunnistatud hea maine deklaratsiooni (good_repute_form_key=1).
  {
    name: 'user-guide/erru-nu-hea-maine-nupp',
    run: async (page) => {
      await page.goto(`${BASE}/control-forms/good-repute/1`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      const btn = page.getByRole('button', { name: /Loo ERRU sobimatusteade/i }).first();
      await btn.scrollIntoViewIfNeeded().catch(() => {});
      await sleep(400);
      await shoot(page, 'user-guide/images/23-erru-nu/01-hea-maine-nupp.png');
    },
  },

  { name: 'user-guide/erru-nu-loend', run: (p) => gotoShot(p, '/erru/nu', 'user-guide/images/23-erru-nu/02-loend.png') },
  { name: 'user-guide/erru-nu-otsing', run: (p) => gotoShot(p, '/erru/nu/new', 'user-guide/images/23-erru-nu/03-allika-otsing.png') },
  // Otse hea maine deklaratsioonist eeltäidetud vorm (sourceKey = good_repute_form_key).
  { name: 'user-guide/erru-nu-vorm', run: (p) => gotoShot(p, '/erru/nu/new?sourceKey=1', 'user-guide/images/23-erru-nu/04-vorm.png') },
  // --- RSI tehnokontrolli teade: kontrollpunktid ja mitteläbimise põhjused (RSI_FAILED_REASON) ---
  { name: 'user-guide/erru-rsi-loend', run: (p) => gotoShot(p, '/erru/rsi', 'user-guide/images/21-erru-rsi/01-loend.png') },
  {
    name: 'user-guide/erru-rsi-kontrollitud-punkt',
    run: async (page) => {
      await page.goto(BASE + '/erru/rsi/new', { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      const heading = page.getByRole('heading', { name: 'Kontrollitud punkt' });
      await heading.scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -80));
      await shoot(page, 'user-guide/images/21-erru-rsi/02-kontrollitud-punkt.png');
      // "Ei vasta nõuetele" avab punkti põhjuste tabeli; vali kaks näidispõhjust.
      await page.locator('label[for="rsi-item-1-non-compliant"]').click();
      await sleep(400);
      await page.locator('label[for="rsi-reason-1.1.3.a-OV"]').click();
      await page.locator('label[for="rsi-reason-1.1.4-VO"]').click();
      await sleep(300);
      await page.locator('#rsi-item-1-non-compliant').scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -60));
      await shoot(page, 'user-guide/images/21-erru-rsi/03-pohjuste-tabel.png');
    },
  },
  {
    name: 'user-guide/vorm-tram-kontrollkaart',
    run: async (page) => {
      // ADR-002: üks vorm, marsruut /control-forms/tram-control-card/*, ilma vahekaartideta.
      // 01 — loomisvaade (tühi üldosa + sõidukijuhi sektsioon, enne salvestamist)
      await gotoShot(page, '/control-forms/tram-control-card/new', 'user-guide/images/18-vorm-tram-kontrollkaart/01-loomisvaade.png');

      // 02 — üldosa detail: sõiduki kategooria + vedaja plokk (fixture 95006001)
      await page.goto(`${BASE}/control-forms/tram-control-card/95006001`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      await shoot(page, 'user-guide/images/18-vorm-tram-kontrollkaart/02-uldosa.png');

      // 03 — sõidukijuhi sektsioon (sama vorm, scroll juhi andmete pealkirjani)
      const driverHeading = page.getByRole('heading', { name: 'Sõidukijuhi andmed' }).first();
      await driverHeading.scrollIntoViewIfNeeded().catch(() => {});
      await sleep(600);
      await shoot(page, 'user-guide/images/18-vorm-tram-kontrollkaart/03-autojuhi-sektsioon.png');

      // 04 — „Ei ole asjakohane" märkeruut
      await page.goto(`${BASE}/control-forms/tram-control-card/95006001`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      const notApplicable = page.locator('label').filter({ hasText: /Ei ole asjakohane/i }).first();
      await notApplicable.scrollIntoViewIfNeeded().catch(() => {});
      await sleep(400);
      await shoot(page, 'user-guide/images/18-vorm-tram-kontrollkaart/04-ei-ole-asjakohane.png');

      // 05 — e-toimiku päring (nähtav kui menetluse viitenumber + juht täidetud)
      await page.goto(`${BASE}/control-forms/tram-control-card/95006001`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      await shoot(page, 'user-guide/images/18-vorm-tram-kontrollkaart/05-etoimik.png');
    },
  },

  // --- Liitvorm ja alamvormid (näidisvormid 95002001..95002005, vt
  //     DSL/Liquibase/test/20260903100000-user-guide-fixture-forms.sql) ---
  { name: 'user-guide/vorm-liitvorm-detail', run: (p) => openCompoundTab(p, 95002001, null, 'user-guide/images/07-vorm-liitvorm/02-detailvaade.png') },
  { name: 'user-guide/vorm-soidu-puhkeaeg', run: (p) => openCompoundTab(p, 95002001, /Autojuhi sõidu- ja puhkeaja/, 'user-guide/images/13-vorm-soidu-puhkeaeg/01-alamvorm.png') },
  {
    name: 'user-guide/vorm-soidu-puhkeaeg-uus',
    run: async (page) => {
      await page.goto(`${BASE}/control-forms/compound/new?types=driver`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      await page.getByRole('tab', { name: /Autojuhi sõidu- ja puhkeaja/i }).click();
      const saveFirst = page.getByText(/Salvest(a|age) vorm enne failide lisamist/i).first();
      await saveFirst.scrollIntoViewIfNeeded();
      await sleep(500);
      await shoot(page, 'user-guide/images/13-vorm-soidu-puhkeaeg/06-failid-enne-salvestamist.png');
    },
  },
  { name: 'user-guide/vorm-tehniline-kontroll', run: (p) => openCompoundTab(p, 95002001, /tehnonõuetele vastavuse/, 'user-guide/images/09-vorm-tehniline-kontroll/01-alamvorm.png') },
  { name: 'user-guide/vorm-adr', run: (p) => openCompoundTab(p, 95002001, /ADR kontrollvorm/, 'user-guide/images/11-vorm-adr/01-alamvorm.png') },
  { name: 'user-guide/vorm-vedude-katkestamine', run: (p) => openCompoundTab(p, 95002002, /katkestamine/, 'user-guide/images/10-vorm-vedude-katkestamine/01-alamvorm.png') },
  { name: 'user-guide/vorm-trailer-tehniline', run: (p) => openCompoundTab(p, 95002002, /[Hh]aagise tehno/, 'user-guide/images/09-vorm-tehniline-kontroll/02-haagis.png') },

  // --- Print-nupp: avaldatud koondvorm 95002001 → SP autojuht alamvorm ---
  {
    name: 'user-guide/print-nupp',
    run: async (page) => {
      await page.goto(`${BASE}/control-forms/compound/95002001`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      // Klõpsa SP autojuht vahekaardile
      await page.getByRole('tab', { name: /Autojuhi sõidu- ja puhkeaja/i }).click({ timeout: 8000 }).catch(() => {});
      await sleep(900);
      // Scroll printimise nupu juurde
      const printBtn = page.getByRole('button', { name: /Prindi|Print/i }).first();
      await printBtn.scrollIntoViewIfNeeded().catch(() => {});
      await sleep(400);
      await shoot(page, 'user-guide/images/13-vorm-soidu-puhkeaeg/02-print-nupp.png');
      // Ava print-dropdown
      await printBtn.click().catch(() => {});
      await sleep(600);
      await shoot(page, 'user-guide/images/13-vorm-soidu-puhkeaeg/03-print-dropdown.png');
      await page.keyboard.press('Escape').catch(() => {});
    },
  },

  // --- NCR teade: avaldatud koondvorm 95002001 → SP autojuht → "Loo NCR teade" nupp + modal ---
  {
    name: 'user-guide/ncr-modal',
    run: async (page) => {
      await page.goto(`${BASE}/control-forms/compound/95002001`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      // Klõpsa SP autojuht vahekaardile (kus on NCR nupp)
      await page.getByRole('tab', { name: /Autojuhi sõidu- ja puhkeaja/i }).click({ timeout: 8000 }).catch(() => {});
      await sleep(900);
      // Pilt enne modali (nupp nähtav)
      const ncrBtn = page.getByRole('button', { name: /Loo NCR teade/i }).first();
      await ncrBtn.scrollIntoViewIfNeeded().catch(() => {});
      await sleep(400);
      await shoot(page, 'user-guide/images/13-vorm-soidu-puhkeaeg/04-ncr-nupp.png');
      // Ava NCR modal
      await ncrBtn.click().catch(() => {});
      await sleep(1200);
      await shoot(page, 'user-guide/images/13-vorm-soidu-puhkeaeg/05-ncr-modal.png');
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(400);
    },
  },

  // --- NCR-teade → välisriigi rikkumise kontrollkaart: teate andmed kaardil ---
  // Näidisteade: DSL/Liquibase/test/20261228110000-user-guide-ncr-vr-fixture.sql. Võte loob
  // teatest kaardi, seega laadi enne iga käivitust uus näidisteade (sama fail uuesti).
  {
    name: 'user-guide/ncr-vr-kaart',
    run: async (page) => {
      const dir = 'user-guide/images/06-vorm-valisrikkumine';
      // Kerib elemendi akna ülaserva lähedale.
      const scrollTo = async (locator, offset = 40) => {
        await locator.evaluate((el, y) => {
          const top = el.getBoundingClientRect().top + window.scrollY - y;
          window.scrollTo({ top, behavior: 'instant' });
        }, offset);
        await sleep(500);
      };

      const list = page.waitForResponse((r) => /erru\/ncr\/list/.test(r.url()) && r.ok());
      await page.goto(`${BASE}/erru/ncr`, { waitUntil: 'domcontentloaded' });
      await list;
      await settle(page);
      await page.getByRole('row').filter({ hasText: 'Näidis Veod OÜ' }).filter({ hasText: 'Saabunud' }).first()
        .getByRole('link').first().click();
      // Vastamisõigusega kasutajale ilmub nupp alles pärast vastuse mustandi salvestamist.
      await page.getByRole('button', { name: 'Salvesta', exact: true }).click();
      const create = page.getByRole('button', { name: /^Loo välisriigis teostatud/ });
      await create.waitFor({ timeout: 15000 });
      await settle(page);
      await create.evaluate((el) => el.scrollIntoView({ block: 'center' }));
      await shoot(page, `${dir}/02-ncr-loo-kontrollkaart.png`);

      await create.click();
      await page.waitForURL(/\/control-forms\/foreign-violation\/\d+/, { timeout: 30000 });
      await page.getByText(/^NCR: /).first().waitFor({ timeout: 15000 });
      await settle(page);
      await scrollTo(page.getByRole('heading', { name: 'Teate saatnud riik ja asutus' }));
      await shoot(page, `${dir}/03-ncr-andmed-kaardil.png`);

      await scrollTo(page.getByRole('heading', { name: 'Sõiduki andmed' }));
      await shoot(page, `${dir}/04-ncr-soiduk-ja-luba.png`);

      await scrollTo(page.getByText(/^NCR: Rikkumise kuupäev/).first(), 90);
      await shoot(page, `${dir}/05-ncr-rikkumine-ja-karistused.png`);

      // Muudetud väli: algne väärtus jääb välja alla alles (muudatust ei salvestata).
      await page.getByLabel('Ettevõtte nimi').first().fill('Näidis Veod Grupp OÜ');
      await page.keyboard.press('Tab');
      await scrollTo(page.getByRole('heading', { name: 'Ettevõtte/vedaja andmed' }));
      await shoot(page, `${dir}/06-ncr-muudetud-vali.png`);
    },
  },

  // --- Failide lisamine: välisriigi rikkumise vorm 95003001 (salvestatud, manustega) ---
  {
    name: 'user-guide/failide-lisamine',
    run: async (page) => {
      await page.goto(`${BASE}/control-forms/foreign-violation/95003001`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      await page.getByText('Failid', { exact: true }).first().scrollIntoViewIfNeeded().catch(() => {});
      await sleep(600);
      await shoot(page, 'user-guide/images/14-failide-lisamine/01-failide-plokk.png');
    },
  },

  // --- Versioonid / ajalugu: liitvorm 95002004 (3 versiooni) ---
  {
    name: 'user-guide/vormide-ajalugu',
    run: async (page) => {
      await page.goto(`${BASE}/control-forms/compound/95002004`, { waitUntil: 'domcontentloaded' });
      await settle(page, 1200);
      await page.getByText(/Versioonid|Vormi versioonid|Muudatuste ajalugu/).first().scrollIntoViewIfNeeded().catch(() => {});
      await sleep(600);
      await shoot(page, 'user-guide/images/15-vormide-vaatamine-ajalugu/01-versioonid.png');
      const href = await page.locator('a[href*="/control-forms/compound/95002004/"]').first().getAttribute('href').catch(() => null);
      if (href) {
        await page.goto(BASE + href.replace(BASE, ''), { waitUntil: 'domcontentloaded' });
        await settle(page, 1000);
        await shoot(page, 'user-guide/images/15-vormide-vaatamine-ajalugu/02-varasem-versioon.png');
      }
    },
  },

  // --- Riskihindamine / auditilogi (testandmed olemas) ---
  { name: 'user-guide/riskihindamine', run: (p) => gotoShot(p, '/admin/risk-scores', 'user-guide/images/16-riskihindamine/01-riskitasemed.png') },
  {
    name: 'user-guide/auditilogi',
    run: async (page) => {
      await gotoShot(page, '/logs', 'user-guide/images/17-auditilogi/01-auditilogi-loend.png');
      const href = await firstRowHref(page, '/logs/');
      if (href) await gotoShot(page, href.replace(BASE, ''), 'user-guide/images/17-auditilogi/02-auditilogi-detail.png');
    },
  },

  // --- Administraatori juhend ---
  {
    name: 'admin-guide/kasutajad',
    run: async (page) => {
      await gotoShot(page, '/users', 'admin-guide/images/02-kasutajad/01-kasutajate-loend.png');
      await gotoShot(page, '/users/new', 'admin-guide/images/02-kasutajad/02-kasutaja-loomine.png');
      await page.goto(BASE + '/users', { waitUntil: 'domcontentloaded' });
      await settle(page);
      const href = await firstRowHref(page, '/users/');
      if (href && !href.endsWith('/new')) await gotoShot(page, href.replace(BASE, ''), 'admin-guide/images/02-kasutajad/03-kasutaja-detail.png');
    },
  },
  {
    name: 'admin-guide/kasutajagrupid',
    run: async (page) => {
      await gotoShot(page, '/user-groups', 'admin-guide/images/03-kasutajagrupid/01-gruppide-loend.png');
      const href = await firstRowHref(page, '/user-groups/');
      if (href && !href.endsWith('/new')) await gotoShot(page, href.replace(BASE, ''), 'admin-guide/images/03-kasutajagrupid/02-grupi-detail.png');
    },
  },
  {
    name: 'admin-guide/klassifikaatorid',
    run: async (page) => {
      await gotoShot(page, '/classifiers', 'admin-guide/images/04-klassifikaatorid/01-klassifikaatorite-loend.png');
      const href = await firstRowHref(page, '/classifiers/');
      if (href) {
        await gotoShot(page, href.replace(BASE, ''), 'admin-guide/images/04-klassifikaatorid/02-klassifikaatori-detail.png');
        await gotoShot(page, href.replace(BASE, '') + '/add-value', 'admin-guide/images/04-klassifikaatorid/03-vaartuse-lisamine.png');
      }
      // ADR-011: „Piira vormidele" — PPA ja TRAM-i jagatud klassifikaatori väärtuse
      // muutmisvaade, valikumenüü avatud (SP rühm nähtav). Midagi ei salvestata.
      await page.goto(BASE + '/classifiers', { waitUntil: 'domcontentloaded' });
      await settle(page);
      await page.locator('#classifier-search').fill('TACHOGRAPH_TYPES');
      await page.locator('#classifier-search').press('Enter');
      await settle(page);
      const tachoHref = await page.locator('tr', { hasText: 'TACHOGRAPH_TYPES' })
        .locator('a[href*="/classifiers/"]').first().getAttribute('href').catch(() => null);
      if (tachoHref) {
        await page.goto(BASE + tachoHref.replace(BASE, ''), { waitUntil: 'domcontentloaded' });
        await settle(page);
        await page.locator('a.table-link').first().click();
        await settle(page);
        await page.locator('#formTypes').click();
        await sleep(500);
        await shoot(page, 'admin-guide/images/04-klassifikaatorid/04-vaartuse-vormipiirang.png');
      }
    },
  },
  { name: 'admin-guide/auditilogi', run: (p) => gotoShot(p, '/logs', 'admin-guide/images/05-auditilogi/01-auditilogi.png') },
  { name: 'admin-guide/riskihindamine', run: (p) => gotoShot(p, '/admin/risk-scores', 'admin-guide/images/06-riskihindamine-admin/01-riskitasemed.png') },
  {
    name: 'admin-guide/etoimiku-xtee-logid',
    run: async (page) => {
      await gotoShot(page, '/admin/xroad-logs', 'admin-guide/images/10-etoimiku-xtee-logid/01-loend.png');
      await page.getByRole('button', { name: 'Vaata päringut' }).first().click().catch(() => {});
      await sleep(300);
      await shoot(page, 'admin-guide/images/10-etoimiku-xtee-logid/02-sisu.png');
      await page.getByRole('button', { name: 'Sulge' }).click().catch(() => {});
      // Manuaalne käivitamine: kaart logitabeli all; teine pilt tehakse pärast
      // riskiskooride ümberarvutuse käivitamist (tulemuse teade nähtav).
      await page.goto(BASE + '/admin/xroad-logs', { waitUntil: 'domcontentloaded' });
      await settle(page);
      const manualCard = page.getByRole('heading', { name: 'Manuaalne käivitamine' });
      await manualCard.scrollIntoViewIfNeeded();
      await sleep(300);
      await shoot(page, 'admin-guide/images/10-etoimiku-xtee-logid/03-manuaalne-kaivitamine.png');
      await page
        .getByTestId('manual-job-risk-score-recalc-sync')
        .getByRole('button', { name: 'Käivita' })
        .click();
      await page.getByText(/Töö „Riskiskooride ümberarvutus” lõpetatud/).waitFor({ timeout: 120000 });
      await shoot(page, 'admin-guide/images/10-etoimiku-xtee-logid/04-manuaalne-kaivitamine-tulemus.png');
    },
  },
  {
    // ncr_violation on desktop-kanaliga (algandmetest, ilma saajateta) — vt
    // DSL/Liquibase/changelog/20261022100000-postkast2-xtee-alignment.sql.
    // Kasutaja Mari Tamm (60002020202) tuleb olla otsitav — vt
    // tests/bootstrap/seed_test_data.sql ("ametnik" testkasutaja).
    name: 'admin-guide/notification-template-mapping',
    run: async (page) => {
      await gotoShot(
        page,
        '/notification-template-mapping/ncr_violation',
        'admin-guide/images/09-teavitused/02-desktop-kanali-vaade.png',
      );
      await page.getByRole('button', { name: 'Muuda' }).click().catch(() => {});
      await page.getByPlaceholder('Otsi kasutajat nime järgi').fill('Mari').catch(() => {});
      await page.getByPlaceholder('Otsi kasutajat nime järgi').press('Enter').catch(() => {});
      await page.getByText('Mari Tamm (60002020202)').waitFor({ timeout: 15000 }).catch(() => {});
      await shoot(page, 'admin-guide/images/09-teavitused/03-desktop-saaja-otsing.png');
      await page.getByRole('button', { name: 'Lisa' }).click().catch(() => {});
      await sleep(300);
      await shoot(page, 'admin-guide/images/09-teavitused/04-desktop-saaja-lisatud.png');
      // Puhastus, et algandmestik jääks muutumatuks järgmise käivituse jaoks.
      await page.getByRole('button', { name: 'Tühista' }).click().catch(() => {});
    },
  },
];

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: VIEWPORT,
    locale: 'et-EE',
    deviceScaleFactor: 2,
    storageState: process.env.LJVIS_STORAGE_STATE || undefined,
  });
  await context.addInitScript(() => localStorage.setItem('i18nextLng', 'et'));

  console.log('Sisselogimine…');
  const page = process.env.LJVIS_STORAGE_STATE
    ? await context.newPage()
    : await login(context);
  console.log('Sisse logitud.\n');

  let failures = 0;
  for (const s of shots) {
    if (filter && !s.name.includes(filter)) continue;
    console.log('▶', s.name);
    try {
      await s.run(page);
    } catch (err) {
      failures += 1;
      console.error('  ✗', s.name, '-', err.message);
      if (process.env.LJVIS_DEBUG_DIR) {
        await page.screenshot({ path: resolve(process.env.LJVIS_DEBUG_DIR, `${s.name.replace(/\//g, '_')}.png`) }).catch(() => {});
      }
    }
  }

  await browser.close();
  if (failures) process.exitCode = 1;
  console.log('\nValmis.');
})();
