// INTENTIONALLY VULNERABLE LAB CODE: static analysis test only.
// This assignment demonstrates an unsafe HTML parsing sink.
// It uses a fixed local string and does not read or transmit user data.
document.getElementById("external-output").innerHTML = "<strong>Local lab content</strong>";
