# Steps for recreating this directory:
## 1
```
git clone https://github.com/guitarvydas/pbp
./pbp/@setup-tools.sh
```

## 2
edit `@defc`, change
```
export TRANSMOGRIFIER="<customize this>"
export TARGET="<customize this>"
export SRC="<customize this>"
export DEST="<customize this>"
```
to
```
export TRANSMOGRIFIER="trmog"
export TARGET="ex"
export SRC_EXTENSION="ex"
export DEST_EXTENSION="js"
```

## 3
create empty `support.mjs`
`echo >support.mjs`

## 4
create and edit `trmog.drawio`, `main.py`, `ex.ex`, `test.ohm`, `testjs.rwr`, `testpy.rwr`, `@testc` (see these files in this directory)

## 5
run
`./@make`

---

building this simple example with PBP is over-kill, but, shows how to build PBP projects from scratch

---

to see the source code, see `trmog.drawio` (use drawio from `drawio.org`) and `main.py`
