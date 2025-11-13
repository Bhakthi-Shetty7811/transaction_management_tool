from flask import Flask, render_template, request, jsonify
from config import get_db
from datetime import datetime 
from googletrans import Translator
translator = Translator()

app = Flask(__name__)
db = get_db()
collection = db["translations"]
lang_collection = db["languages"]

# Default mock translations
MOCK_TRANSLATIONS = {
    "es": "Traducción automática: '{}'",
    "fr": "Traduction automatique: '{}'",
    "de": "Automatische Übersetzung: '{}'"
}

@app.route('/')
def home():
    # Get all available languages from DB or defaults
    langs = [l["code"] for l in lang_collection.find({}, {"_id": 0})] or ["en", "es", "fr", "de"]
    return render_template('index.html', langs=langs)


@app.route('/translate', methods=['POST'])
def translate():
    data = request.json
    print("⚡ Translate endpoint hit with:", data)
    key = data["key"]
    english = data["english"]

    langs = [l["code"] for l in lang_collection.find({}, {"_id": 0})]
    if "en" not in langs:
        langs.insert(0, "en")

    translations = {"en": english}
    for lang in langs:
        if lang == "en":
            continue
        try:
            result = translator.translate(english, dest=lang)
            translations[lang] = result.text
        except Exception as e:
            print(f"⚠️ Failed to translate for {lang}: {e}")
            translations[lang] = f"Auto translation ({lang}): '{english}'"

    print("✅ Generated translations:", translations)
    return jsonify({"key": key, "translations": translations})


@app.route('/save', methods=['POST'])
def save():
    data = request.json
    key = data["key"]
    translations = data["translations"]

    collection.update_one(
        {"key": key},
        {"$set": {"translations": translations, "updated_at": datetime.utcnow()}},
        upsert=True
    )

    return jsonify({"status": "success"})


@app.route('/search/<key>')
def search(key):
    result = collection.find_one({"key": key}, {"_id": 0})
    if result:
        return jsonify(result)
    return jsonify({"error": "Key not found"}), 404

@app.route('/add_language', methods=['POST'])
def add_language():
    data = request.json
    code = data["code"].lower()

    if lang_collection.find_one({"code": code}):
        return jsonify({"error": "Language already exists"}), 400

    lang_collection.insert_one({"code": code})
    # Add placeholder to all existing keys
    collection.update_many({}, {"$set": {f"translations.{code}": "__pending__"}})

    return jsonify({"message": f"Language '{code}' added!"})

@app.route('/keys')
def get_all_keys():
    keys = list(collection.find({}, {"_id": 0, "key": 1}))
    return jsonify(keys)


if __name__ == '__main__':
    app.run(debug=True)

