from flask import Flask, request, jsonify, send_from_directory
import requests
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlsplit

app = Flask(__name__, static_folder='.', static_url_path='')

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/ping')
def ping():
    return "pong"

@app.route('/scrape', methods=['POST'])
def scrape():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"success": False, "error": "No JSON data received"}), 400
    url = data.get('url')
    url = url.strip() if isinstance(url, str) else ''
    if not url.startswith(('https://', 'http://')):
        return jsonify({"success": False, "error": "Valid HTTP(S) URL required"}), 400
    try:
        response = requests.get(url, headers={'User-Agent': 'Mozilla/5.0'}, timeout=20)
        response.raise_for_status()
        soup = BeautifulSoup(response.text, 'html.parser')
        page_title = soup.title.get_text(strip=True) if soup.title else "No Title Found"
        paragraphs = [p.get_text(strip=True) for p in soup.find_all('p') if p.get_text(strip=True)][:5]
        links = []
        for anchor in soup.find_all('a', href=True):
            href = anchor['href'].strip()
            if not href or href.startswith('#'):
                continue
            try:
                absolute = urljoin(response.url, href)
                parsed = urlsplit(absolute)
            except ValueError:
                continue
            if parsed.scheme in ('http', 'https') and parsed.netloc and absolute not in links:
                links.append(absolute)
            if len(links) == 5:
                break
        return jsonify({"success": True, "title": page_title, "status_code": response.status_code, "sample_content": paragraphs, "top_links": links})
    except requests.exceptions.RequestException:
        return jsonify({"success": False, "error": "Failed to fetch site"}), 502

if __name__ == '__main__':
    # Local development only; arbitrary URL fetching is not safe for public deployment.
    app.run(host='127.0.0.1', port=5050, debug=False)
