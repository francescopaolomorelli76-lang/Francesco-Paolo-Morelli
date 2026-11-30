# Installazione
Web: `python3 leggio/build.py` → `leggio/index.html` (apribile direttamente o servito da qualsiasi server statico).
iOS: `python3 leggio/build.py --ios mozart-ios/Web && cd mozart-ios && xcodegen generate && open Mozart.xcodeproj`, firma con il tuo Apple ID (Sideloadly) o TestFlight (`docs/TESTFLIGHT.md`). Codemagic: workflow `mozart-unsigned` (prova) / `mozart-testflight`.
Stato: la parte web è compilata e provata; **la compilazione iOS non è stata eseguita in questo ambiente**.
