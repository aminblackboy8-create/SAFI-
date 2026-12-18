SAFIZADE - UPDATE NOTES

Changes in this update
----------------------
1. Currency and gold source:
   - Replaced NerkhAra with Arzhaam: https://arzhaam.ir
   - Requests USD, EUR, AED, TRY, 18-karat gold and Emami coin from one JSON endpoint.
   - Uses the documented X-App-Key header and Arzhaam's asset IDs.
   - Arzhaam returns domestic prices in toman; the extension does not divide or multiply them.
   - Stores the last valid response and shows it if the API is temporarily unavailable.
   - Refreshes every two minutes, matching the provider's documented cache interval.

2. API settings:
   - Removed the API-key input from the Settings menu.
   - API keys are configured as constants near the top of entrypoints/newtab/main.tsx.

3. Football:
   - Existing football sources and league mapping are retained.
   - Optional VictoryAPI key can also be placed in the code constant instead of the Settings menu.
   - Without a VictoryAPI key, ESPN remains the fallback for international leagues.
   - Iranian league fixtures require a VictoryAPI plan/key with Iran coverage.

4. Clock:
   - The clock-size slider continues to control the displayed clock size.

Add your API key
----------------
Open: entrypoints/newtab/main.tsx
Find near the top:

const ARZHAAM_API_KEY = 'PASTE_ARZHAAM_API_KEY_HERE';

Replace the text inside the quotes with your Arzhaam API key. Do not remove the quotes.

Optional Iranian football key:
const VICTORY_API_KEY = 'PASTE_VICTORY_API_KEY_HERE';

Replace the text inside the quotes only if you have a VictoryAPI plan that includes the
Persian Gulf Pro League.

Security note
-------------
Any API key placed inside a browser extension source/build can be extracted by someone who
has access to the extension. Do not publish or share a ZIP containing your private key.

Build
-----
1. Extract the ZIP.
2. Open PowerShell in the project folder.
3. Run: npm.cmd install
4. Run: npm.cmd run build
5. Load the generated .output/chrome-mv3 folder from edge://extensions or chrome://extensions.

Sources
-------
Arzhaam API documentation: https://arzhaam.ir/docs
VictoryAPI: https://victoryapi.ir/
