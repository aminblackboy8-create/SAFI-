
const ARZHAAM_API_KEY = 'PASTE_NEW_ARZHAAM_KEY_HERE';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener(async (message: any) => {
    if (message?.type !== 'SAFIZADE_FETCH_ARZHAAM_RATES') {
      return;
    }

    if (
      !ARZHAAM_API_KEY ||
      ARZHAAM_API_KEY === 'PASTE_NEW_ARZHAAM_KEY_HERE'
    ) {
      return { ok: false, error: 'کلید جدید Arzhaam تنظیم نشده است.' };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(
        'https://arzhaam.ir/api/rates/latest?assets=usd,eur,aed,try,gold_18,coin_emami',
        {
          method: 'GET',
          cache: 'no-store',
          credentials: 'omit',
          signal: controller.signal,
          headers: {
            Accept: 'application/json',
            'X-App-Key': ARZHAAM_API_KEY,
          },
        }
      );

      const body = await response.text();

      let data: any;
      try {
        data = JSON.parse(body);
      } catch {
        throw new Error(`پاسخ نامعتبر از Arzhaam؛ HTTP ${response.status}`);
      }

      if (!response.ok) {
        throw new Error(`Arzhaam HTTP ${response.status}`);
      }

      return { ok: true, data };
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      };
    } finally {
      clearTimeout(timeout);
    }
  });
});
