'use strict'

import * as ohm from 'ohm-js';
import * as process from 'process';

const verbose = !!process.env.T2TVERBOSE;

function top (stack) { let v = stack.pop (); stack.push (v); return v; }

function set_top (stack, v) { stack.pop (); stack.push (v); return v; }

let return_value_stack = [];
let rule_name_stack = [];
let depth_prefix = ' ';

function enter_rule (name) {
    if (verbose) {
	pbplog (`${depth_prefix}enter ${name}`);
	depth_prefix += ' ';
    }
    return_value_stack.push ("");
    rule_name_stack.push (name);
}

function set_return (v) {
    set_top (return_value_stack, v);
}

function exit_rule (name) {
    if (verbose) {
	depth_prefix = depth_prefix.substr (1);
	pbplog (`${depth_prefix}exit ${name}`);
    }
    rule_name_stack.pop ();
    return return_value_stack.pop ()
}

const grammar = String.raw`
test {
  Main = Statement+
  Statement =
    | "val" id "=" int -- value
    | "print" Expr -- print
  Expr = 
    | "sum" "(" id "," id ")" -- sum
  id = letter idtail*
  idtail = alnum
  int = digit+
}`;

let args = {};
function resetArgs () {
    args = {};
}
function memoArg (name, accessorString) {
    args [name] = accessorString;
};
function fetchArg (name) {
    return args [name];
}


let parameters = {};
function pushParameter (name, v) {
    if (!parameters [name]) {
        parameters [name] = [];
    }
    parameters [name].push (v);
}
function popParameter (name) {
    parameters [name].pop ();
}
function getParameter (name) {
    let top = parameters [name].pop ();
    parameters [name].push (top);
    return top;
}


let _rewrite = {

Main : function (Statement,) {
enter_rule ("Main");
    set_return (`${Statement.rwr ().join ('')}`);
return exit_rule ("Main");
},
Statement_value : function (_val,id,_eq,i,) {
enter_rule ("Statement_value");
    set_return (`\nlet ${id.rwr ()} = ${i.rwr ()};`);
return exit_rule ("Statement_value");
},
Statement_print : function (_print,e,) {
enter_rule ("Statement_print");
    set_return (`\nconsole.log (${e.rwr ()});`);
return exit_rule ("Statement_print");
},
Expr_sum : function (_sum,lp,id1,_comma,id2,rp,) {
enter_rule ("Expr_sum");
    set_return (`(${id1.rwr ()} + ${id2.rwr ()})`);
return exit_rule ("Expr_sum");
},
id : function (head,tail,) {
enter_rule ("id");
    set_return (`${head.rwr ()}${tail.rwr ().join ('')}`);
return exit_rule ("id");
},
idtail : function (alnum,) {
enter_rule ("idtail");
    set_return (`${alnum.rwr ()}`);
return exit_rule ("idtail");
},
int : function (d,) {
enter_rule ("int");
    set_return (`${d.rwr ().join ('')}`);
return exit_rule ("int");
},
_terminal: function () { return this.sourceString; },
_iter: function (...children) { return children.map(c => c.rwr ()); }
}
import * as fs from 'fs';

let terminated = false;

function xbreak () {
    terminated = true;
    return '';
}

function xcontinue () {
    terminated = false;
    return '';
}
    
function is_terminated () {
    return terminated;
}
function expand (src, parser) {
    let cst = parser.match (src);
    if (cst.failed ()) {
	//th  row Error (`${cst.message}\ngrammar=${grammarname (grammar)}\nsrc=\n${src}`);
	throw Error (cst.message);
    }
    let sem = parser.createSemantics ();
    sem.addOperation ('rwr', _rewrite);
    return sem (cst).rwr ();
}

function grammarname (s) {
    let n = s.search (/{/);
    return s.substr (0, n).replaceAll (/\n/g,'').trim ();
}

try {
    const argv = process.argv.slice(2);
    let srcFilename = argv[0];
    if ('-' == srcFilename) { srcFilename = 0 }
    let src = fs.readFileSync(srcFilename, 'utf-8');
    try {
	let parser = ohm.grammar (grammar);
	let s = src;
	xcontinue ();
	while (! is_terminated ()) {
	    xbreak ();
	    s = expand (s, parser);
	}
	console.log (s);
	process.exit (0);
    } catch (e) {
	//console.error (`${e}\nargv=${argv}\ngrammar=${grammarname (grammar)}\src=\n${src}`);
	console.error (`${e}\n\ngrammar = "${grammarname (grammar)}\n"`);
	process.exit (1);
    }
} catch (e) {
    console.error (`${e}\n\ngrammar = "${grammarname (grammar)}"\n`);
    process.exit (1);
}

