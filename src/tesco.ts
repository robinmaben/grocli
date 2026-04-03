import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

type BrowserResult = { output: string; error?: string };

async function runAgent(args: string[], timeoutMs = 30000): Promise<BrowserResult> {
  try {
    const { stdout, stderr } = await execFileAsync('agent-browser', args, {
      encoding: 'utf-8',
      timeout: timeoutMs,
      windowsHide: true,
    });
    return { output: stdout.trim(), error: stderr?.trim() || undefined };
  } catch (err: any) {
    return { output: err.stdout?.trim() ?? '', error: err.stderr?.trim() ?? err.message };
  }
}

export type Product = {
  name: string;
  price: string;
  ref?: string;
};

export type BasketItem = {
  name: string;
  price: string;
  qty: number;
};

export type DeliveryType = 'whoosh' | 'home-delivery' | 'click-collect';

const CHROME_FLAGS = '--disable-blink-features=AutomationControlled';
const BASE_URL = 'https://www.tesco.ie';
const GROCERIES_URL = `${BASE_URL}/groceries/en-IE`;

export class TescoService {
  private sessionActive = false;

  /** Launch browser and navigate to Tesco.ie */
  async open(): Promise<string> {
    const r = await runAgent(['open', BASE_URL, '--headed', '--args', CHROME_FLAGS], 20000);
    if (r.error && !r.output) throw new Error(`Failed to open browser: ${r.error}`);
    this.sessionActive = true;
    return r.output;
  }

  /** Accept cookies banner */
  async acceptCookies(): Promise<string> {
    await delay(2000);
    // Use eval to click the accept button via DOM — the text selector doesn't work
    const jsCode = `
      var btn = document.querySelector('#onetrust-accept-btn-handler');
      if (!btn) {
        var all = document.querySelectorAll('button');
        for (var i = 0; i < all.length; i++) {
          if (all[i].textContent.includes('Accept all')) { btn = all[i]; break; }
        }
      }
      if (btn) { btn.click(); 'accepted'; } else { 'no cookie banner'; }
    `.replace(/\n\s*/g, ' ').trim();
    const r = await runAgent(['eval', jsCode], 10000);
    return r.output;
  }

  /** Login with credentials */
  async login(email: string, password: string): Promise<string> {
    // Navigate to sign in
    await runAgent(['navigate', `${BASE_URL}/account/en-IE/sign-in`], 15000);

    // Fill email
    await runAgent(['fill', '#email', email], 10000);

    // Fill password
    await runAgent(['fill', '#password', password], 10000);

    // Click sign in button
    const r = await runAgent(['click', 'Sign in'], 15000);
    return r.output;
  }

  /** Search for products */
  async search(query: string): Promise<Product[]> {
    // Navigate to search URL
    const searchUrl = `${GROCERIES_URL}/search?query=${encodeURIComponent(query)}`;
    await runAgent(['navigate', searchUrl], 15000);

    // Wait for results to load
    await delay(3000);

    // Extract products using the add-button as anchor, walk up to card, get text
    const jsCode = `
      var btns = document.querySelectorAll('[data-auto="ddsweb-quantity-controls-add-button"]');
      var results = [];
      for (var i = 0; i < Math.min(btns.length, 10); i++) {
        var card = btns[i];
        for (var j = 0; j < 15; j++) {
          card = card.parentElement;
          if (card.querySelector('a[href*="products"]')) break;
        }
        var text = card.innerText;
        var link = card.querySelector('a[href*="products"]');
        var title = link ? link.textContent.trim() : '';
        var priceMatch = text.match(/\\u20ac[\\d.]+/);
        var price = priceMatch ? priceMatch[0] : '';
        if (title && price) results.push(title + '|||' + price);
      }
      results.join('\\n');
    `.replace(/\n\s*/g, ' ').trim();

    const domText = await runAgent(['eval', jsCode], 10000);

    const products: Product[] = [];
    if (domText.output) {
      const lines = domText.output.split('\n').filter(Boolean);
      for (const line of lines) {
        const [name, price] = line.split('|||');
        if (name?.trim() && price?.trim()) {
          products.push({ name: name.trim(), price: price.trim() });
        }
      }
    }

    return products;
  }

  /** Add a product to basket by clicking its Add button (by index in current results) */
  async addToBasket(product: Product, index: number = 0): Promise<string> {
    // Click the nth add button on the page (matching product index)
    const jsCode = `
      var btns = document.querySelectorAll('[data-auto="ddsweb-quantity-controls-add-button"]');
      if (btns[${index}]) { btns[${index}].click(); 'added'; } else { 'not found'; }
    `.replace(/\n\s*/g, ' ').trim();
    const r = await runAgent(['eval', jsCode], 10000);
    return r.output;
  }

  /** Click a specific annotated element reference */
  async clickRef(ref: string): Promise<string> {
    const r = await runAgent(['click', ref], 10000);
    return r.output;
  }

  /** Navigate to delivery slots page */
  async goToSlots(): Promise<string> {
    const r = await runAgent(['navigate', `${GROCERIES_URL}/slots`], 15000);
    return r.output;
  }

  /** Select Whoosh delivery */
  async selectWhoosh(): Promise<string> {
    const r = await runAgent(['click', 'Whoosh'], 10000);
    return r.output;
  }

  /** Select Home Delivery */
  async selectHomeDelivery(): Promise<string> {
    const r = await runAgent(['click', 'Home Delivery'], 10000);
    return r.output;
  }

  /** Select Click & Collect */
  async selectClickCollect(): Promise<string> {
    const r = await runAgent(['click', 'Click+Collect'], 10000);
    return r.output;
  }

  /** Navigate to basket/trolley */
  async goToBasket(): Promise<string> {
    const r = await runAgent(['navigate', `${GROCERIES_URL}/trolley`], 15000);
    return r.output;
  }

  /** Get basket info from the page */
  async getBasketInfo(): Promise<{ items: BasketItem[]; total: string }> {
    const r = await runAgent([
      'eval',
      "document.querySelector('[data-auto=price-summary-total]')?.textContent || 'unknown'",
    ], 10000);

    return {
      items: [],
      total: r.output || 'unknown',
    };
  }

  /** Proceed to checkout */
  async checkout(): Promise<string> {
    const r = await runAgent(['click', 'Check out groceries'], 15000);
    return r.output;
  }

  /** Get an annotated screenshot of current page */
  async screenshot(): Promise<string> {
    const r = await runAgent(['screenshot', '--annotate'], 10000);
    return r.output;
  }

  /** Get the accessibility snapshot */
  async snapshot(): Promise<string> {
    const r = await runAgent(['snapshot'], 10000);
    return r.output;
  }

  /** Close browser */
  async close(): Promise<void> {
    await runAgent(['close'], 5000);
    this.sessionActive = false;
  }

  get isActive() {
    return this.sessionActive;
  }
}

function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Singleton
export const tesco = new TescoService();
