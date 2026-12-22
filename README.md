# Python Web Scraper (recovered)

The five original source files were recovered from saved text. Run locally on your Mac:

```bash
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 main.py
```
Open http://localhost:5050 in your browser. Use only websites you are permitted to scrape.

`dashboard_demo.html` is a separate recovered chart and project-report mockup. Its missing closing script was reconstructed; its records, historical test claims and metrics are illustrative/unverified, not connected to the Flask scraper. The chart library requires Internet access.

**Local development only:** TLS verification is enabled and the server binds to localhost. Rendering escapes extracted text. Arbitrary URL fetching still requires SSRF protections before public deployment. Do not expose this app to the public Internet.
