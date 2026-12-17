// @ts-check
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
    await page.goto('/');
});

test('carrega sem erros de JavaScript e com SEO básico', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.reload();
    await expect(page).toHaveTitle(/Devora/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.+/);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(errors).toEqual([]);
});

test('não tem rolagem horizontal', async ({ page }) => {
    await page.evaluate(() => window.scrollTo(100, 0));
    expect(await page.evaluate(() => window.scrollX)).toBe(0);
});

test('mostra se o restaurante está aberto e destaca o dia de hoje', async ({ page }) => {
    await expect(page.locator('#open_status')).toHaveText(/Aberto agora|Fechado/);
    await expect(page.locator('#hours tr.today')).toHaveCount(1);
});

test('alterna e lembra o tema escuro', async ({ page }) => {
    const html = page.locator('html');
    const start = await html.getAttribute('data-theme');
    await page.locator('#theme_toggle').click();
    const next = start === 'dark' ? 'light' : 'dark';
    await expect(html).toHaveAttribute('data-theme', next);
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', next);
});

test('filtra o cardápio por categoria e por busca', async ({ page }) => {
    const visible = page.locator('.dish:visible');
    await page.locator('[data-filter="pratos"]').click();
    await expect(visible).toHaveCount(2);
    await page.locator('[data-filter="todos"]').click();
    await page.locator('#menu_search').fill('camarao');
    await expect(visible).toHaveCount(1);
    await page.locator('#menu_search').fill('pizza');
    await expect(page.locator('#menu_empty')).toBeVisible();
});

test('favoritos aparecem no filtro e persistem', async ({ page }) => {
    await page.locator('.dish[data-id="sanduiche"] .dish-heart').click();
    await expect(page.locator('.dish[data-id="sanduiche"] .dish-heart')).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await page.locator('[data-filter="favoritos"]').click();
    await expect(page.locator('.dish:visible')).toHaveCount(1);
});

test('carrinho soma itens, calcula entrega e gera link do WhatsApp', async ({ page }) => {
    await page.locator('.dish[data-id="bowl-verde"] .add-to-cart').click();
    await page.locator('.dish[data-id="bowl-verde"] .add-to-cart').click();
    await expect(page.locator('#cart_count')).toHaveText('2');

    await page.locator('#cart_button').click();
    await expect(page.locator('#cart')).toBeVisible();
    await expect(page.locator('#cart_subtotal')).toHaveText(/45,80/);
    await expect(page.locator('#cart_delivery')).toHaveText(/7,90/);
    await expect(page.locator('#cart_total')).toHaveText(/53,70/);

    const href = await page.locator('#cart_checkout').getAttribute('href');
    expect(decodeURIComponent(href || '')).toContain('2x Bowl Verde de Frutas');

    await page.locator('.cart-item [data-action="inc"]').click();
    await page.locator('.cart-item [data-action="inc"]').click();
    await expect(page.locator('#cart_delivery')).toHaveText('Grátis');

    await page.keyboard.press('Escape');
    await page.reload();
    await expect(page.locator('#cart_count')).toHaveText('4');
});

test('reserva valida campos e monta a confirmação', async ({ page }) => {
    const form = page.locator('#reservation_form');
    await form.locator('button[type="submit"]').click();
    await expect(page.locator('#res_name_error')).toHaveText('Informe seu nome.');
    await expect(page.locator('#res_name')).toBeFocused();

    await page.locator('#res_name').fill('Maria Silva');
    await page.locator('#res_phone').pressSequentially('21987654321');
    await expect(page.locator('#res_phone')).toHaveValue('(21) 98765-4321');

    // Próxima segunda-feira: restaurante fechado
    const monday = await page.evaluate(() => {
        const d = new Date(document.querySelector('#res_date').min + 'T12:00:00Z');
        do { d.setUTCDate(d.getUTCDate() + 1); } while (d.getUTCDay() !== 1);
        return d.toISOString().slice(0, 10);
    });
    await page.locator('#res_date').fill(monday);
    await expect(page.locator('#res_date_error')).toContainText('segundas');

    const friday = await page.evaluate((m) => {
        const d = new Date(m + 'T12:00:00Z');
        d.setUTCDate(d.getUTCDate() + 4);
        return d.toISOString().slice(0, 10);
    }, monday);
    await page.locator('#res_date').fill(friday);
    await page.locator('#res_time').selectOption('20:00');
    await form.locator('button[type="submit"]').click();

    const result = page.locator('#reservation_result');
    await expect(result).toBeVisible();
    await expect(result).toContainText('20:00');
    await expect(result.locator('a')).toHaveAttribute('href', /wa\.me\/5521958434785/);
});

test('menu mobile abre e fecha', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'só no celular');
    const button = page.locator('#mobile_btn');
    await button.click();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    await page.locator('#nav_list a[href="#menu"]').click();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
});
