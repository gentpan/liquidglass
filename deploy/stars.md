# GitHub stars

The header shows a single daily count across every homepage and manual. Pages
do not contact GitHub. The browser displays the full value below 1,000 and a
compact value above that threshold. The accessible label always gives the
full count in the page's language.

## Local builds

`npm run build` and `npm run check:build` use the committed
`scripts/stars.json` snapshot offline. To refresh the snapshot and all
generated pages explicitly, run `node scripts/stars.mjs` at the repository
root. This also works when the repository loses stars.

## Production

The timer checks GitHub at 00:10 in Asia/Shanghai. A missed run catches up
on boot. Failed attempts preserve the existing count and retry after ten
minutes, up to three starts in an hour. An unchanged count leaves the HTML
timestamps alone. The job keeps its own snapshot under
`/var/lib/liquidglass-stars` and never makes Git commits.

On a systemd host with Node 20+ at `/usr/local/bin/node` and the static site
already installed, run these commands from a checkout as the site owner
(root on this host). Keep the two scripts in sync when adding languages.

```sh
install -d -m 0755 /opt/liquidglass-stars
install -m 0644 scripts/stars.mjs scripts/languages.mjs /opt/liquidglass-stars/
install -m 0644 deploy/liquidglass-stars.service deploy/liquidglass-stars.timer /etc/systemd/system/
systemctl daemon-reload
systemctl start liquidglass-stars.service
systemctl enable --now liquidglass-stars.timer
systemctl list-timers liquidglass-stars.timer
journalctl -u liquidglass-stars.service -n 5
```

For manual static releases, apply the production snapshot to a complete
staged copy before comparing or publishing the HTML. This keeps fresh star
counts when the build snapshot is older. Run from the staged site root.

```sh
STATE_DIRECTORY=/var/lib/liquidglass-stars /usr/local/bin/node /opt/liquidglass-stars/stars.mjs --cached
```
