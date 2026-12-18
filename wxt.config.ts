
import { defineConfig } from 'wxt';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Safizade - Personal Workspace',
    description: 'A premium, customizable browser home workspace.',
    permissions: ['storage'],
    host_permissions: [
      'https://www.zoomit.ir/*',
      'https://digiato.com/*',
      'https://www.zoomg.ir/*',
      'https://gamefa.com/*',
      'https://arzhaam.ir/*',
      'https://api.v1.victoryapi.ir/*',
      'https://site.api.espn.com/*',
      'https://www.varzesh3.com/*',
      'https://images.unsplash.com/*',
    ],
    chrome_url_overrides: {
      newtab: 'newtab.html',
    },
  },
});
