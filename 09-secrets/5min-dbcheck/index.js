var mysql = require('mysql2');
var fs = require('fs');

// Read password from mounted Secret volume
const MYSQLPWD = fs.readFileSync("secrets/password", 'utf8');

var con = mysql.createConnection({
    host: "todo-mysql",
    user: "root",
    password: `${MYSQLPWD}`
});

// Check connection every 5 minutes
var minutes = 5;
var interval = minutes * 60 * 1000;

setInterval(function () {
    console.log("Performing 5 minute check...");
    con.connect(function (err) {
        if (err) throw err;
        console.log("Connected!");
    });
}, interval);
