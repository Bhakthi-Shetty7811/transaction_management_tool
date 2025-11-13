# Translation Management Tool (TMT)

Translation Management Tool is a simple web application to manage translation keys and auto-generate translations for multiple languages. Built with **Flask**, **MongoDB**, and **Tailwind CSS**.  

## Features
- Add new translation keys with English text.
- Auto-generate translations for existing languages (supports dynamic addition of new languages).
- Save and search translations.
- Lightweight and easy to extend.

## Tech Stack
- **Backend:** Python, Flask
- **Database:** MongoDB
- **Frontend:** HTML, Tailwind CSS

## Setup
1. Clone the repo:
   ```
   git clone https://github.com/Bhakthi-Shetty7811/transaction_management_tool
   cd transaction_management_tool
   ````

2. Create virtual environment and install dependencies:

   ```
   python -m venv venv
   venv\Scripts\activate      # Windows
   pip install -r requirements.txt
   ```
3. Run Flask app:

   ```bash
   python app.py
   ```
4. Open `http://127.0.0.1:5000` in your browser.

## Usage

* Add translation keys and text.
* Translate to available languages.
* Add new languages dynamically.
* Save translations to MongoDB.


