# src/

| File | What it does |
|---|---|
| `setup.sql` | Creates the progress table, the private storage bucket and the security rules. Paste it into Supabase → SQL Editor and run it once; running it again is safe |
| `make_hub.py` | Makes `kanji-hub-online.html` or `vocab-hub-online.html` (ready for the site) from the offline hub. The result is private: keep it outside this repo |
