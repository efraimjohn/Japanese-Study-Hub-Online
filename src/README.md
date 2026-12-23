# src/

| File | What it does |
|---|---|
| `setup.sql` | Creates the progress table, the private storage bucket and the security rules. Paste it into Supabase → SQL Editor and run it once; running it again is safe |
| `make_hub.py` | Makes `kanji-hub-online.html` (the hub page with only the online decks) from the offline kanji hub. The result is private: keep it outside this repo |
