// parse.js
const esprima = require('esprima');
const fs = require('fs');

// You can read JS code from a file or define it directly
const code = `
function greet(user) {
    if (user) {
        alert('Hello ' + user);
    } else {
        alert('Hello World');
    }
}
`;

const ast = esprima.parseScript(code, { loc: true }); // loc gives line numbers too

// Print or return AST
console.log(JSON.stringify(ast, null, 2));
