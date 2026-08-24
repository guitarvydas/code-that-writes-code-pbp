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
