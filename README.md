# webLightbox

[Open webLightbox](https://peterkuo.github.io/webLightbox/) · [Portable HTML](https://peterkuo.github.io/webLightbox/offline.html) · [Browse all apps](https://peterkuo.github.io/webApps/)

Browser tabs check for a newer release each time you open or reload the page. Installed apps keep a separate cached version. Use **? → Check for updates and install** inside the installed app to upgrade it. The new version takes effect on the next launch. Clearing site data removes the installed copy. Save the offline HTML first to keep this version. Saved files never update themselves.

Use an iPhone, iPad, Android phone, Android tablet or desktop screen as a tracing lightbox. Open the page to start with a white surface. No account or setup is required.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/webLightbox/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Tracing

1. Lay the original on the screen, then place tracing paper on top. For a digital original, tap **Image** and pick a local photo instead. Drag to move, pinch or use the wheel to zoom. The image tools let you zoom, rotate, fit and clear. With the image focused, arrow keys nudge it and Shift moves it in larger steps.
2. Adjust the light with the slider. It dims the page from white down to 10%. For more light, raise the device brightness. Set orientation and full screen, where supported, before aligning the paper.
3. Tap **Lock** to hide the controls and ignore touches on the tracing surface. Hold the small padlock at the top right for one second to unlock, or press Escape. System gestures still work. Keep the page visible. The app requests a screen wake lock where available, but the device may still sleep. Resizing or rotating the display can change the alignment.

## Offline and privacy

With the page focused, press Ctrl+S or ⌘S, or open **? → Download offline HTML**. Open the downloaded file in a browser that runs JavaScript in local HTML. Download again for updates. The file contains the app and license, with no selected image or preferences.

- On iPhone and iPad, use Safari’s Share menu and choose Add to Home Screen.
- On Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen.

To use the installed app offline, load it online first and let the browser cache its files. Clearing site data may remove the cache.

Images are decoded locally. Choose a browser-supported raster image such as JPG or PNG. A single frame is kept in memory at up to 4096 pixels on the longest side. Reloading clears it. The app saves only your manual language preference, offers 18 languages and uses English for unsupported primary languages. A URL such as `?lang=zh-TW` overrides the preference for that visit.  [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) logs visitor IP addresses for security.

## Development

The suggested Home Screen name follows the current interface language. Run `node tools/offline.mjs` after editing `tools/directory-names.json` or the base manifest. Keep `home-names.js`, all 18 manifests and the offline HTML together.

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/offline.mjs
node --test tools/verify.mjs
node tools/preview.mjs 43782
```

Run `node tools/icons.mjs` to regenerate the PNG icons after changing their design. Commit the generated files and `offline.html` with the source. Use a fresh port or browser profile to avoid stale development caches.

For the optional browser tests, keep the preview running. Use an environment with Playwright and Chromium, or set `CHROME_PATH` to an installed Chrome executable. For a fresh local setup in another terminal, run the following commands.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tools/browser.cjs http://127.0.0.1:43782/
```

After publication is authorized and the GitHub destination is confirmed, run `node tools/publish.mjs` on a clean main branch. Verify the Pages deployment separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HISTORY.md).
