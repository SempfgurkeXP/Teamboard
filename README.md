# Teamboard
[Run live demo](https://sempfgurkexp.github.io/Teamboard/)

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
- Neue Task erstellen
- Existierende Task verschieben, umbenennen, löschen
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
	- "fill": Erstellt neue Tasks, sodass insgesamt so viele exisiteren, wie in "Person"angegeben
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
- Im Backend werden Daten Validated, bevor sie auf den Server geschrieben werden. Input sanitization ist nicht implementiert. Wenn eine Anfrage vom Server noch nicht beantwortet wurde, und er eine identische erhält, wird die erste ignoriert (abortController)
- Die Vitests testen ein paar grundlegende Funktionen der helper
- Die Konsole loggt so ziemlich jede Aktion
- Commands sind nur zum testen vorgesehen, und wären im public Build nicht existent, daher kein serverseitiges Errorhandling / Validierung
- Design (bzw. css) wurde bis aufs wichtigste vernachlässigt.

### Known Issues
- Eine Task dessen edit failed, ist nach dem local rollback an einer anderen Position (unten)
	- Noch nicht fixed weil potentiell größerer Umbau erforderlich
	- Generell Position der Tasks ginge intuitiver als strikte Sortierung nach modifiedAt
- Assignee-Suche ist nicht Case Sensitive
	- Noch nicht fixed weil potentiell sort() Umbau erforderlich; Assignees dann intern komplett lower case speichern?

<img width="577" height="748" alt="Teamboard" src="https://github.com/user-attachments/assets/d75a5592-e8c5-4cbb-8b77-cb39a6ad0ee0" />
