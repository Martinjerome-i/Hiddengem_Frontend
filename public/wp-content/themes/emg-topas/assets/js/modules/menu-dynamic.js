/**
 * Dynamic menu hydration connecting .s-names to GET /api/v1/menu.
 * Preserves the approved 3-column broadsheet layout, sidebar, and animations.
 */

import { fetchMenu } from 'emg-topas/api';
import { cart } from 'emg-topas/cart';

// Preserves the approved 3-column visual layout and artwork metadata per category slug
const PANEL_LAYOUT = {
	snacks: { col: 'left', theme: 'light', layout: 'split', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-snacks.png', alt: 'Golden crispy French fries and nuggets served in a kraft cup', w: 320, h: 520 },
	pasta: { col: 'left', theme: 'dark', layout: 'plain' },
	buns: { col: 'left', theme: 'light', layout: 'split', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-buns.png', alt: 'Soft golden toasted butter buns and jam-filled bakery buns', w: 520, h: 430 },
	sandwich: { col: 'left', theme: 'dark', layout: 'hero', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-sandwich.png', alt: 'Golden grilled club and cheese sandwiches cut into halves', w: 520, h: 389 },
	milkshakes: { col: 'centre', theme: 'dark', layout: 'feature', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-milkshake.png', alt: 'Thick chocolate and strawberry layered milkshake in a cafe glass', w: 194, h: 520 },
	momos: { col: 'centre', theme: 'light', layout: 'split', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-momos.png', alt: 'Steaming bamboo basket of momos with red chili dip', w: 520, h: 518 },
	soda: { col: 'centre', theme: 'dark', layout: 'split', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-soda.png', alt: 'Chilled mint mojito and spiced masala soda glasses with lime', w: 520, h: 494 },
	'loaded-fries': { col: 'right', theme: 'light', layout: 'hero', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-loaded-fries.png', alt: 'Crispy golden loaded fries topped with melted cheese and jalapenos', w: 520, h: 339 },
	brownie: { col: 'right', theme: 'dark', layout: 'split', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-brownie.png', alt: 'Warm chocolate brownie topped with vanilla ice cream and chocolate drizzle', w: 520, h: 365 },
	'hot-beverages': { col: 'right', theme: 'light', layout: 'hero', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-hot-beverages.png', alt: 'Steaming ceramic mug of hot chocolate and warm golden badam milk', w: 520, h: 262 },
	'bun-pizza': { col: 'right', theme: 'dark', layout: 'split', img: '/wp-content/themes/emg-topas/assets/img/menu/menu-bun-pizza.png', alt: 'Freshly baked cheesy bun pizza topped with corn and bell peppers', w: 520, h: 432 },
};

function formatInr(priceStr) {
	const num = Number(priceStr);
	if (Number.isNaN(num)) return `₹${priceStr}`;
	return Number.isInteger(num) ? `₹${num}` : `₹${num.toFixed(2)}`;
}

function createEl(tag, className, text) {
	const el = document.createElement(tag);
	if (className) el.className = className;
	if (text !== undefined) el.textContent = text;
	return el;
}

function buildProductRow(product, categoryImg) {
	const li = createEl('li', `menu-item${product.is_available ? '' : ' is-unavailable'}`);
	li.dataset.productId = String(product.id);

	const nameSpan = createEl('span', 'menu-item__name', product.name);
	const dotsSpan = createEl('span', 'menu-item__dots');
	const priceSpan = createEl('span', 'menu-item__price', formatInr(product.price));

	const actionWrap = createEl('span', 'menu-item__action');
	if (!product.is_available) {
		const badge = createEl('span', 'hgc-unavail-badge', 'Unavailable');
		actionWrap.appendChild(badge);
	} else {
		const qty = cart.getQuantity(product.id);
		if (qty > 0) {
			actionWrap.appendChild(buildStepper(product));
		} else {
			const addBtn = createEl('button', 'hgc-add-btn', '+ Add');
			addBtn.type = 'button';
			addBtn.setAttribute('aria-label', `Add ${product.name} to cart`);
			addBtn.addEventListener('click', () => {
				cart.addItem({ ...product, categoryImageUrl: categoryImg || '' });
			});
			actionWrap.appendChild(addBtn);
		}
	}

	li.append(nameSpan, dotsSpan, priceSpan, actionWrap);
	return li;
}

function buildStepper(product) {
	const wrap = createEl('span', 'hgc-stepper');
	const decBtn = createEl('button', 'hgc-stepper__btn', '−');
	decBtn.type = 'button';
	decBtn.setAttribute('aria-label', `Decrease ${product.name} quantity`);
	decBtn.addEventListener('click', () => cart.updateQuantity(product.id, -1));

	const qtyEl = createEl('span', 'hgc-stepper__qty', String(cart.getQuantity(product.id)));
	qtyEl.setAttribute('aria-live', 'polite');

	const incBtn = createEl('button', 'hgc-stepper__btn', '+');
	incBtn.type = 'button';
	incBtn.setAttribute('aria-label', `Increase ${product.name} quantity`);
	incBtn.addEventListener('click', () => cart.updateQuantity(product.id, 1));

	wrap.append(decBtn, qtyEl, incBtn);
	return wrap;
}

function buildCategoryPanel(cat, index) {
	const num = String(index + 1).padStart(2, '0');
	const id = `cat-${num}`;
	const meta = PANEL_LAYOUT[cat.slug] || {
		col: ['left', 'centre', 'right'][index % 3],
		theme: index % 2 === 0 ? 'light' : 'dark',
		layout: cat.image_url ? 'split' : 'plain',
		img: cat.image_url,
		alt: cat.name,
	};

	const article = createEl('article', `menu-panel menu-panel--${meta.theme}`);
	article.id = id;
	if (meta.layout === 'split') article.classList.add('menu-panel--split');
	if (meta.layout === 'feature') article.classList.add('menu-panel--feature');

	const head = createEl('header', 'cat-head');
	head.append(createEl('span', 'cat-num', num), createEl('h3', 'cat-title', cat.name));

	const ul = createEl('ul', 'menu-list');
	const catImg = meta.img || cat.image_url || '';
	if (!cat.products || cat.products.length === 0) {
		const emptyLi = createEl('li', 'menu-item hgc-empty-cat', 'No items currently listed.');
		ul.appendChild(emptyLi);
	} else {
		cat.products.forEach((prod) => ul.appendChild(buildProductRow(prod, catImg)));
	}

	const imgSrc = meta.img || cat.image_url;
	const makeFigure = (cls) => {
		const fig = createEl('figure', cls);
		const img = document.createElement('img');
		img.src = imgSrc;
		img.alt = meta.alt || cat.name;
		img.loading = 'lazy';
		img.decoding = 'async';
		if (meta.w) img.width = meta.w;
		if (meta.h) img.height = meta.h;
		fig.appendChild(img);
		return fig;
	};

	if (meta.layout === 'feature' && imgSrc) {
		const top = createEl('div', 'menu-panel__top');
		const content = createEl('div', 'menu-panel__content');
		content.append(head, ul);
		top.append(content, makeFigure('menu-panel__art menu-panel__art--tall'));
		article.appendChild(top);
	} else if (meta.layout === 'split' && imgSrc) {
		const content = createEl('div', 'menu-panel__content');
		content.append(head, ul);
		article.append(content, makeFigure('menu-panel__art'));
	} else if (meta.layout === 'hero' && imgSrc) {
		article.append(makeFigure('menu-panel__hero'), head, ul);
	} else {
		article.append(head, ul);
	}

	return { id, num, col: meta.col, article };
}

export async function initDynamicMenu() {
	const menuSection = document.querySelector('.s-names');
	if (!menuSection) return;

	const nav = menuSection.querySelector('[data-menu-nav]');
	const menuShell = menuSection.querySelector('.menu-shell');
	const broadsheet = menuSection.querySelector('.menu-broadsheet');
	if (!nav || !broadsheet) return;

	let statusBanner = menuSection.querySelector('.hgc-menu-status');
	if (!statusBanner) {
		statusBanner = createEl('div', 'hgc-menu-status');
		statusBanner.setAttribute('aria-live', 'polite');
		const insertTarget = menuShell || broadsheet;
		insertTarget.parentElement.insertBefore(statusBanner, insertTarget);
	}

	statusBanner.textContent = 'Syncing live menu…';
	statusBanner.dataset.state = 'loading';

	let menuData;
	try {
		menuData = await fetchMenu();
	} catch (err) {
		statusBanner.textContent =
			'Live ordering is temporarily unavailable. Showing standard menu.';
		statusBanner.dataset.state = 'offline';
		return;
	}

	const categories = menuData?.categories || [];
	if (categories.length === 0) {
		statusBanner.textContent = 'Menu items are currently being updated.';
		statusBanner.dataset.state = 'empty';
		return;
	}

	statusBanner.textContent = '';
	statusBanner.dataset.state = 'ready';

	const colLeft = broadsheet.querySelector('.menu-col--left') || createEl('div', 'menu-col menu-col--left');
	const colCentre = broadsheet.querySelector('.menu-col--centre') || createEl('div', 'menu-col menu-col--centre');
	const colRight = broadsheet.querySelector('.menu-col--right') || createEl('div', 'menu-col menu-col--right');

	const renderAll = () => {
		nav.innerHTML = '';
		colLeft.innerHTML = '';
		colCentre.innerHTML = '';
		colRight.innerHTML = '';

		const panels = [];
		categories.forEach((cat, idx) => {
			const built = buildCategoryPanel(cat, idx);
			const link = createEl('a');
			link.href = `#${built.id}`;
			link.dataset.menuLink = built.id;
			if (idx === 0) {
				link.classList.add('is-active');
				link.setAttribute('aria-current', 'true');
			}
			link.append(createEl('span', '', built.num), document.createTextNode(` ${cat.name}`));
			nav.appendChild(link);

			if (built.col === 'left') colLeft.appendChild(built.article);
			else if (built.col === 'centre') colCentre.appendChild(built.article);
			else colRight.appendChild(built.article);

			panels.push(built.article);
		});

		const navLinks = [...nav.querySelectorAll('[data-menu-link]')];
		if (panels.length && 'IntersectionObserver' in window) {
			const io = new IntersectionObserver(
				(entries) => {
					const visible = entries
						.filter((e) => e.isIntersecting)
						.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
					if (!visible.length) return;
					const activeId = visible[0].target.id;
					navLinks.forEach((a) => {
						const on = a.dataset.menuLink === activeId;
						a.classList.toggle('is-active', on);
						if (on) a.setAttribute('aria-current', 'true');
						else a.removeAttribute('aria-current');
					});
				},
				{ rootMargin: '-22% 0px -62% 0px', threshold: 0 },
			);
			panels.forEach((p) => io.observe(p));
		}
	};

	renderAll();
	// Re-sync item steppers whenever cart updates
	cart.subscribe(() => {
		const productMap = new Map();
		categories.forEach((c) => {
			const img = PANEL_LAYOUT[c.slug]?.img || c.image_url || '';
			(c.products || []).forEach((p) => productMap.set(p.id, { ...p, categoryImageUrl: img }));
		});
		broadsheet.querySelectorAll('.menu-item[data-product-id]').forEach((li) => {
			const pid = Number(li.dataset.productId);
			const prod = productMap.get(pid);
			if (!prod || !prod.is_available) return;
			const actionWrap = li.querySelector('.menu-item__action');
			if (!actionWrap) return;
			actionWrap.innerHTML = '';
			const qty = cart.getQuantity(pid);
			if (qty > 0) {
				actionWrap.appendChild(buildStepper(prod));
			} else {
				const addBtn = createEl('button', 'hgc-add-btn', '+ Add');
				addBtn.type = 'button';
				addBtn.setAttribute('aria-label', `Add ${prod.name} to cart`);
				addBtn.addEventListener('click', () => cart.addItem(prod));
				actionWrap.appendChild(addBtn);
			}
		});
	});
}
