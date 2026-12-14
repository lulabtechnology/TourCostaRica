import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import ts from 'typescript';
import sharp from 'sharp';

const cache = new Map();
function load(file) {
  const target = path.resolve(file);
  if (cache.has(target)) return cache.get(target);
  const exports = {};
  cache.set(target, exports);
  const source = fs.readFileSync(target, 'utf8');
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(js, { exports, URL, require: id => {
    if (!id.startsWith('@/')) throw new Error(`Unexpected runtime dependency: ${id}`);
    return load(`${id.slice(2)}.ts`);
  } }, { filename: target });
  return exports;
}
const content = load('lib/content.ts');
const seo = load('lib/seo.ts');
const brand = load('lib/brand.ts');
const cleanMedia = value => Array.isArray(value) ? value.map(cleanMedia)
  : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).filter(([key]) => key !== 'image').map(([key, child]) => [key, cleanMedia(child)])) : value;

test('both editorial dictionaries match the bilingual revision apart from media and SEO title', () => {
  // 2026-12-14. Preserve the reviewed texts independently of layout and asset changes.
  const snapshots = {
    en: '90142f491283280412f7903f1e37ceb0737b041c965a2094622bcf77e0355b0b',
    es: '164cafa7f4538edb025ba0328072581b5abadd107c57bfec41edcd34452694ae'
  };
  for (const [locale, expected] of Object.entries(snapshots)) {
    const dictionary = cleanMedia(content.getDictionary(locale));
    delete dictionary.seo.title;
    const digest = crypto.createHash('sha256').update(JSON.stringify(dictionary)).digest('hex');
    assert.equal(digest, expected, locale);
  }
});

test('planning headings stay separate from instructions and each question occurs once', () => {
  for (const locale of ['en', 'es']) {
    const dictionary = content.getDictionary(locale);
    for (const blocks of [[dictionary.planner], ...dictionary.destinations.map(d => d.planningBlocks)]) {
      const questions = blocks.flatMap(block => block.questions);
      assert.equal(new Set(questions).size, questions.length);
      assert.equal(questions.length, 3 * blocks.length);
      assert.match(blocks.at(-1).body, /WhatsApp/);
      for (const { title } of blocks) {
        assert.ok(title.length < 60);
        assert.doesNotMatch(title, /\? |[.!] /);
      }
    }
  }
  assert.equal(content.CONTACT_LINK, 'mailto:info@costaricatravelandliving.com');
  for (const phone of content.PHONE_CONTACTS) {
    assert.equal(phone.label.replace(/\D/g, ''), phone.whatsappNumber);
  }
});

test('HTML titles and descriptions identify the individual page even across translations', () => {
  const pages = ['es', 'en'].flatMap(locale => [undefined, ...content.getDictionary(locale).destinations].map(d => seo.pageMetadata(d, locale)));
  assert.equal(new Set(pages.map(p => p.title.absolute)).size, 18);
  assert.equal(new Set(pages.map(p => p.description)).size, 18);
  assert.equal(brand.ASSET_ORIGIN, brand.SITE_URL);
});
test('all pages share the correct brand, canonical domain and existing social image', async () => {
  for (const locale of ['en', 'es']) for (const destination of [undefined, ...content.getDictionary(locale).destinations]) {
    const metadata = seo.pageMetadata(destination, locale);
    assert.ok(metadata.title.absolute.includes(brand.BRAND_NAME));
    assert.ok(!metadata.title.absolute.includes('Adventures'));
    const expected = `${brand.SITE_URL}/${locale}${destination ? `/destinations/${destination.slug}` : ''}`;
    assert.equal(metadata.alternates.canonical, expected);
    assert.equal(metadata.alternates.languages[locale], expected);
    assert.equal(metadata.alternates.languages['x-default'], `${brand.SITE_URL}/en${destination ? `/destinations/${destination.slug}` : ''}`);
    assert.equal(metadata.openGraph.locale, locale === 'es' ? 'es_CR' : 'en_US');
    assert.equal(metadata.openGraph.url, expected);
    assert.equal(metadata.openGraph.siteName, brand.BRAND_NAME);
    assert.equal(metadata.twitter.card, 'summary_large_image');
    for (const image of metadata.openGraph.images) {
      assert.equal(new URL(image.url).origin, brand.ASSET_ORIGIN);
      const file = path.join('public', new URL(image.url).pathname);
      const dimensions = await sharp(file).metadata();
      assert.equal(dimensions.width, 1200);
      assert.equal(dimensions.height, 630);
      assert.equal(dimensions.format, 'jpeg');
      assert.ok(fs.statSync(file).size < 300_000, `social card too large: ${file}`);
    }
  }
});

test('structured data uses existing contact details, services and destination facts', () => {
  for (const locale of ['en', 'es']) for (const destination of [undefined, ...content.getDictionary(locale).destinations]) {
    const data = seo.pageStructuredData(destination, locale);
    assert.equal(data['@context'], 'https://schema.org');
    const organization = data['@graph'].find(item => item['@type'] === 'Organization');
    assert.equal(organization.name, brand.BRAND_NAME);
    assert.equal(organization.email, content.CONTACT_EMAIL);
    assert.equal(organization.contactPoint.length, content.PHONE_CONTACTS.length);
    assert.equal(organization.address, undefined);
    assert.equal(organization.aggregateRating, undefined);
    assert.equal(data['@graph'].find(item => ['WebPage', 'CollectionPage'].includes(item['@type'])).inLanguage, locale);
    if (destination) {
      const entity = data['@graph'].find(item => item['@type'] === 'TouristDestination');
      assert.equal(entity.description, destination.summary);
      assert.equal(entity.name, destination.title);
      assert.equal(data['@graph'].find(item => item['@type'] === 'BreadcrumbList').itemListElement.length, 2);
    } else {
      assert.equal(data['@graph'].find(item => item['@type'] === 'ItemList').itemListElement.length, 8);
      assert.equal(data['@graph'].filter(item => item['@type'] === 'Service').length, 3);
    }
  }
});

test('Spanish translates every content field and retains all destination sections and questions', () => {
  const english = content.getDictionary('en');
  const spanish = content.getDictionary('es');
  const properNames = new Set(['WhatsApp', 'Costa Rica', 'Arenal', 'Guanacaste', 'Manuel Antonio', 'Uvita', 'Puerto Jiménez', 'Tortuguero', 'Nosara', 'Las Catalinas', 'Playa Flamingo', 'Playa Conchal', 'Tamarindo', 'Santa Teresa', 'Punta Catedral', 'Playa Hermosa', 'Playa San Josecito', 'Puerto Viejo de Talamanca', 'Playa Cocles', 'Playa Punta Uva', 'Playa Chiquita', 'Playa Negra']);
  function compare(en, es, location = 'dictionary') {
    if (Array.isArray(en)) {
      assert.equal(es.length, en.length, `${location}: missing translated items`);
      en.forEach((item, index) => compare(item, es[index], `${location}.${index}`));
    } else if (en && typeof en === 'object') {
      assert.equal(Object.keys(es).length, Object.keys(en).length, `${location}: mismatched fields`);
      for (const key of Object.keys(en)) {
        assert.ok(Object.hasOwn(es, key), `${location}.${key}: missing field`);
        if (!['locale', 'slug', 'image', 'kind'].includes(key)) compare(en[key], es[key], `${location}.${key}`);
        else if (key !== 'locale') assert.equal(es[key], en[key], `${location}.${key}: changed media or routing`);
      }
    } else if (typeof en === 'string') {
      assert.ok(typeof es === 'string' && es.trim().length, `${location}: empty translation`);
      if (!properNames.has(en)) assert.notEqual(es, en, `${location}: untranslated English text`);
    }
  }
  compare(english, spanish);
  assert.equal(spanish.destinations.length, 8);
});

test('WhatsApp messages match the chosen language and keep the original English wording', () => {
  const message = (locale, subject) => new URL(content.whatsappLink(locale, subject)).searchParams.get('text');
  assert.equal(message('en'), 'Hello! I need help planning my Costa Rica experience.');
  assert.equal(message('en', 'Arenal'), 'Hello! I want more information about Arenal.');
  assert.equal(message('es'), '¡Hola! Necesito ayuda para planificar mi viaje a Costa Rica.');
  assert.equal(message('es', 'Bahía Drake'), '¡Hola! Quisiera más información sobre Bahía Drake.');
});

test('sitemap includes all 18 existing pages and both blog indexes with reciprocal alternatives', () => {
  const entries = load('lib/site-map.ts').sitemapEntries([]);
  assert.equal(entries.length, 20);
  assert.equal(new Set(entries.map(entry => entry.url)).size, 20);
  assert.equal(entries.filter(e => !e.url.endsWith('/blog')).length, 18);
  for (const entry of entries) {
    assert.ok(entry.alternates.languages.en.includes('/en'));
    assert.ok(entry.alternates.languages.es.includes('/es'));
  }
});

test('blog indexes, related stories, metadata and sitemap keep the selected language', () => {
  const { storiesIn, translations, articlePath } = load('lib/blog.ts');
  const { blogMetadata, blogGraph } = load('lib/blog-seo.ts');
  const { sitemapEntries } = load('lib/site-map.ts');
  const es = { locale:'es', slug:'dos-costas', title:'Dos costas', excerpt:'Explora', images:[], published:'2026-01-01' };
  const en = { ...es, locale:'en', slug:'two-coasts', title:'Two coasts', excerpt:'Explore', translationOf:es.slug };
  const solo = { ...es, slug:'sin-pareja' };
  const posts = [es, en, solo];
  const pairs = translations(posts);
  assert.equal(pairs.get(articlePath(es)),en);
  assert.equal(pairs.get(articlePath(en)),es);
  assert.equal(translations([en]).size,0);
  assert.equal(translations([solo,{ ...en, slug:solo.slug, translationOf:undefined }]).size,0);
  assert.equal(storiesIn([es, solo], 'en').length,0);
  const entries = sitemapEntries(posts);
  for (const p of [es,en]) {
    const expected = storiesIn(posts, p.locale);
    const list = blogGraph(p.locale,posts)['@graph'].find(t=>t['@type']==='Blog').blogPost;
    assert.equal(expected.length, p===en ? 1 : 2);
    assert.equal(list.length,expected.length);
    assert.ok(list.every(item=>item.url.includes('/'+p.locale+'/blog/')));
    const meta = blogMetadata(p.locale,p,pairs.get(articlePath(p)));
    assert.equal(meta.alternates.canonical, brand.SITE_URL+articlePath(p));
    const sitemap = entries.find(row=>row.url===meta.alternates.canonical);
    for (const [lang,target] of [['en',en],['es',es],['x-default',en]]) {
      assert.equal(meta.alternates.languages[lang],brand.SITE_URL+articlePath(target));
      assert.equal(sitemap.alternates.languages[lang],meta.alternates.languages[lang]);
    }
  }
  assert.equal(entries.find(row=>row.url.endsWith(articlePath(solo))).alternates,undefined);
  assert.equal(blogMetadata('es',solo).alternates.languages,undefined);
});

test('all destination and responsive hero assets exist and the brand emblem has transparency', async () => {
  for (const destination of content.getDictionary('en').destinations) {
    assert.ok(fs.existsSync(path.join('public', destination.image)));
    assert.ok(fs.existsSync(path.join('public', destination.image.replace(/\.webp$/, '-wide.webp'))));
  }
  for (const format of ['desktop', 'mobile']) assert.ok(fs.existsSync(`public/images/hero-video-poster-${format}.webp`));
  const emblem = await sharp(path.join('public', brand.BRAND_MARK)).metadata();
  assert.equal(emblem.hasAlpha, true);
  assert.equal(emblem.width, 512);
});
