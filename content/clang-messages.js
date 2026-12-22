/* Made by tools/clang-check.mjs. Real messages from Clang. */
window.CLANG_MSG = {
 "missing_semi": "main.c:5:14: error: expected ';' at end of declaration\n    5 |     int a = 1\n      |              ^\n      |              ;\n1 error generated.",
 "undeclared": "main.c:6:20: error: use of undeclared identifier 'cooky'\n    6 |     printf(\"%d\\n\", cooky);\n      |                    ^~~~~\n1 error generated.",
 "open_string": "main.c:5:12: warning: missing terminating '\"' character [-Winvalid-pp-token]\n    5 |     printf(\"hi\\n);\n      |            ^\nmain.c:5:12: error: expected expression\n1 warning and 1 error generated.",
 "missing_paren": "main.c:5:15: error: expected ')'\n    5 |     if (3 > 2 {\n      |               ^\nmain.c:5:8: note: to match this '('\n    5 |     if (3 > 2 {\n      |        ^\n1 error generated.",
 "missing_brace": "main.c:6:14: error: expected '}'\n    6 |     return 0;\n      |              ^\nmain.c:4:1: note: to match this '{'\n    4 | {\n      | ^\n1 error generated.",
 "no_include": "main.c:3:5: error: call to undeclared library function 'printf' with type 'int (const char *, ...)'; ISO C99 and later do not support implicit function declarations [-Wimplicit-function-declaration]\n    3 |     printf(\"hi\\n\");\n      |     ^\nmain.c:3:5: note: include the header <stdio.h> or explicitly provide a declaration for 'printf'\n1 error generated.",
 "format_type": "main.c:5:20: warning: format specifies type 'int' but the argument has type 'double' [-Wformat]\n    5 |     printf(\"%d\\n\", 2.5);\n      |             ~~     ^~~\n      |             %f\n1 warning generated.",
 "scanf_amp": "main.c:6:17: warning: format specifies type 'int *' but the argument has type 'int' [-Wformat]\n    6 |     scanf(\"%d\", n);\n      |            ~~   ^\n1 warning generated.",
 "assign_in_cond": "main.c:6:11: warning: using the result of an assignment as a condition without parentheses [-Wparentheses]\n    6 |     if (a = 5) {\n      |         ~~^~~\nmain.c:6:11: note: place parentheses around the assignment to silence this warning\n    6 |     if (a = 5) {\n      |           ^  \n      |         (    )\nmain.c:6:11: note: use '==' to turn this assignment into an equality comparison\n    6 |     if (a = 5) {\n      |           ^\n      |           ==\n1 warning generated.",
 "semi_after": "main.c:6:15: warning: if statement has empty body [-Wempty-body]\n    6 |     if (a > 5);\n      |               ^\nmain.c:6:15: note: put the semicolon on a separate line to silence this warning\n1 warning generated.",
 "uninit": "main.c:6:20: warning: variable 'n' is uninitialized when used here [-Wuninitialized]\n    6 |     printf(\"%d\\n\", n);\n      |                    ^\nmain.c:5:10: note: initialize the variable 'n' to silence this warning\n    5 |     int n;\n      |          ^\n      |           = 0\n1 warning generated.",
 "index_range": "main.c:6:20: warning: array index 3 is past the end of the array (that has type 'int[3]') [-Warray-bounds]\n    6 |     printf(\"%d\\n\", a[3]);\n      |                    ^ ~\nmain.c:5:5: note: array 'a' declared here\n    5 |     int a[3] = {1, 2, 3};\n      |     ^\n1 warning generated.",
 "type": "main.c:6:10: error: incompatible integer to pointer conversion initializing 'int *' with an expression of type 'int'; take the address with & [-Wint-conversion]\n    6 |     int *p = n;\n      |          ^   ~\n      |              &\n1 error generated.",
 "null_deref": "",
 "div_zero": "",
 "use_after_free": ""
};
