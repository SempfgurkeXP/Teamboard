# Teamboard
[Live demo](https://sempfgurkexp.github.io/Teamboard/)

[Latest release](https://github.com/SempfgurkeXP/Teamboard/releases/latest)

### Setup:
- Installiere VSC and Node.js, dann Teamboard-Setup:
  1. Zip runterladen und entpacken (nicht auf Netzlaufwerke)
  2. Root Ordner (wo auch die README liegt) in VSC öffnen
  3. npm install (installiert die benötigten node_modules)
- Start (5173): npm run dev
- Tests starten: npx vitest run
- Tests starten (watcher): npm run test
- Builden: npx vite build
- Build starten (4173): npm run preview

### Features
- Neue Tasks erstellen
- Existierende Tasks verschieben, umbenennen, löschen
- Suche nach Titel und zugewiesener Person
- Rechtsklick auf eine Task öffnet ein Detailfenster mit allen Informationen. In Diesem kann man auch die Beschreibung und die Assignees editieren
- Anzahl der Tasks im Browsertitel und unter den jeweiligen Kategorien
- ESC cleart die Suche
	- Wenn ein titleEdit aktiv ist, cleart ESC stattdessen Diesen
- N fokussiert das Titelfeld aus "Create new Task"
- **Commands:** Müssen in das "Create Task"-Titelfeld eingegeben werden:
	- "log": Loggt, was bei "Person" eingegeben wurde (z.B. Variablen)
	- "reload": Lädt Taskboard erneut vom Server
	- "reset": Resettet das Board auf die 8 default Tasks
	- "spam": Erstellt 500 neue Tasks
	- "fill": Erstellt neue Tasks, sodass insgesamt so viele exisiteren wie in "Person"angegeben
	- "clear": Löscht alle spam- und fill-Tasks, die nicht verändert wurden

### Struktur
- Components:
	- CreateTask
	- Search
		- SearchAssignee
	- Sync
	- Board
		- Column
			- TaskCard
- Die Tasks werden als JSON array auf dem Client im RAM gespeichert. Beim ersten Laden zieht sich der Client Daten vom Fake-Server, welcher eine DB im Localstorage simuliert (inkludiert "task_" und "newID")
- Bei einer Änderung wartet der Client, bis die Änderung vom Server bestätigt wurde, bevor er sie lokal umsetzt. Bei editTask wird lokal ein optimistisches Update ausgeführt, welches bei negativer Serverantwort zurückgesetzt wird
- Alle Änderungen werden per useTaskQuery verarbeitet, welches die lokalen Änderungen per dispatch auslöst, und die DB-Änderungen über die Mock-API 
- Im Backend werden Daten Validiert, bevor sie auf den Server geschrieben werden. Input sanitization ist nicht implementiert
	- Wenn eine Anfrage vom Server noch nicht beantwortet wurde, und er eine identische erhält, wird die erste ignoriert (abortController)
	- Im Schnitt schlägt jede fünfte Anfrage an den Server fehl (scheduled API error)
- Die Vitests testen ein paar grundlegende Funktionen der helper
- Die Konsole loggt so ziemlich jede Aktion
- Commands sind nur zum testen vorgesehen, und wären im public Build nicht existent, daher kein serverseitiges Errorhandling / Validierung
- Design (bzw. css) wurde bis aufs wichtigste vernachlässigt

### Known Issues
- Eine Task dessen edit failed, ist nach dem local rollback an einer anderen Position (unten)
	- Noch nicht fixed weil potentiell größerer Umbau erforderlich
	- Generell Position der Tasks ginge intuitiver als strikte Sortierung nach modifiedAt
- Assignee-Suche ist nicht Case Sensitive
	- Noch nicht fixed weil potentiell sort() Umbau erforderlich; Assignees dann intern komplett lower case speichern?
- Manchmal werden Aktionen über "Create Task" zwei Mal ausgeführt, wenn man Enter drückt statt den Button zu klicken
	- Genaue ursache aktuell unbekannt, hängt wahrscheinlich mit dem submit() zusammen

### Todo
- Fix: ESC resettet Search Title nicht
	- Maybe direkt ganze KeyInput überarbeiten
- Benchmarken, Renderzeiten verbessern
	- Task verschieben sollte von 4 auf 2 Render zu reduzieren sein
		- 2 der Render werden nämlich durch reducer (hook 6) Änderung in App verursacht
		- AKTUELL - Siehe Claude
	- Bei Columns die tasks.map cachen? Soll nicht so lange brauchen wenn sich ShowDetails ändert
- Known Issues fixen

### Sonstiges
- Die Sprache ist im gesamten Projekt ein wilder Mix aus Deutsch und Englisch. Solange ich mich noch nicht mit localisation auseinandergesetzt habe, bleibt das auch erstmal so
- Aktuelle Renderzeiten (React Profiler, Gesamtzeit mit 1000 Tasks):
	-	Erster Render: 700-750ms
	-	Nach Suche wieder alles rendern: 580-615ms
	-	Jedes keyDownEvent: 5-7ms, vereinzelt ~14ms
	- Task verschieben: 145-170ms
	-	Task umbenennen: 190-220ms
	- Task löschen: 100-130ms
	-	Detailfenster öffnen: 95-145ms

<img width="577" height="748" alt="Teamboard" src="https://github.com/user-attachments/assets/d75a5592-e8c5-4cbb-8b77-cb39a6ad0ee0" />
