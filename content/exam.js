/* C++ exam practice. Questions are in packs; every answer is checked by tools/check-exam.mjs with this site's runner and with Clang.
   k: out (type what it prints), gap (fill ▢), bug (tap the wrong line), order (put lines in order), pick, duel (is the wolf right?)
   c: lines inside main   t: lines above main   inc: extra headers   in: keyboard input   a: answer   w: [the wolf's wrong answer, what he says]   y: why */
(function () {
'use strict';
const R = String.raw;
const packs = [
{ id: 'letters', name: 'Letters are numbers', topic: 'char, sizeof and the backslash', zh: [['转义字符', 'escape character'], ['字符型', 'the type char'], ['占用空间', 'how many bytes it takes']],
  tips: [R`$cout$ stops at the first $\0$. $sizeof$ counts every byte, and also the hidden $\0$ at the end.`, R`A backslash and up to three digits from 0 to 7 make one character. $\041$ is $!$.`, R`A letter plus a number is an $int$. To see a letter again, write $char(c + 1)$.`, R`A small letter is 32 more than its capital: $'a'$ is 97 and $'A'$ is 65.`],
  see: { c: R`char c = 'd';
cout << c + 1 << endl;
cout << char(c + 1) << endl;
c = c - 32;
cout << c << endl;
cout << sizeof("fox") << endl;`, n: ['A den with one letter. Inside, it is the number 100.', '$c + 1$ is maths, so the answer is an $int$: 101.', 'With $char( )$ around it, the same 101 is shown as a letter.', '32 less is the capital letter.', '$c$ is a $char$, so $cout$ shows a letter.', 'Three letters and the hidden $\\0$. That makes 4.'] },
  q: [
    { k: 'out', c: R`cout << "den\0fox" << endl;`, a: 'den', w: ['denfox', 'I ran right past the stop sign.'], y: R`$\0$ means "the text ends here". $cout$ stops there, even if more letters follow.` },
    { k: 'out', c: R`cout << sizeof("den\0fox") << endl;`, a: '8', w: ['7', 'I counted everything I could see. There\'s one I couldn\'t.'], y: R`d, e, n, $\0$, f, o, x are 7 bytes. C++ adds one hidden $\0$ at the end, so 8.` },
    { k: 'out', c: R`cout << "a\\b" << "\101" << endl;`, a: R`a\bA`, w: [R`a\\b101`, 'I copied it letter by letter. Too honest.'], y: R`$\\$ prints one backslash. $\101$ is one character: 101 in octal is 65, and 65 is A.` },
    { k: 'out', c: R`char c = 'F';
cout << c + 2 << " " << char(c + 2) << endl;`, a: '72 H', w: ['H H', 'I thought a letter stays a letter.'], y: R`F is 70. $c + 2$ is an $int$, so 72 is printed. $char( )$ turns the same number back into H.` },
    { k: 'gap', q: 'Turn a small letter into its capital letter.', c: R`char c;
cin >> c;
cout << ▢ << endl;`, a: 'char(c - 32)', in: ['g', 'z'], w: ['c - 32', 'It printed 71 at me. Very rude.'], y: R`$c - 32$ is the right number, but it is an $int$. $char( )$ makes it a letter.` },
    { k: 'out', c: R`cout << sizeof('a') << sizeof(int) << sizeof(double) << endl;`, a: '148', w: ['448', 'That\'s the answer in C. C++ gives a letter just 1 byte.'], y: R`In C++, $'a'$ is a $char$: 1 byte. $int$ takes 4 and $double$ takes 8.` },
    { k: 'duel', c: R`char d = '7';
int n = d - '0';
cout << n + 1 << endl;`, a: '8', claim: '56', w: 'So 7 isn\'t 7. Sure. Makes sense.', y: R`The character $'7'$ is 55 inside. Taking away $'0'$, which is 48, leaves the real number 7. Then 7 + 1 is 8.` },
    { k: 'bug', q: 'One line won\'t compile. Which one?', c: R`char a = 'x';
char b = "y";
cout << a << b << endl;`, line: 2, y: R`Double quotes make a text of 2 bytes, $y$ and $\0$. One single letter needs single quotes: $'y'$.` }
  ] },
{ id: 'ops', name: 'Sneaky plus signs', topic: '++, %, short circuit and ? :', zh: [['自增和自减', '++ and --'], ['短路', 'short circuit'], ['取余数', 'the remainder, %'], ['条件运算符', '? :'], ['逗号表达式', 'comma expression']],
  tips: [R`$i++$ hands over the old value and then adds 1. $++i$ adds 1 first.`, R`$&&$ stops at the first false. $||$ stops at the first true. What comes after never runs.`, R`$%$ takes its sign from the number on the left: $-7 % 3$ is $-1$.`, R`$=$ is almost the last thing that happens, and a chain of $=$ works from right to left.`, R`$a = (x, y, z)$ does all three and keeps only the last one.`],
  see: { c: R`int i = 3, k;
k = i++ * 2;
cout << k << " " << i << endl;
k = ++i * 2;
cout << k << " " << i << endl;
int a = 0, b = 5;
a && b++;
cout << b << endl;`, n: ['Two dens. $k$ is still empty.', 'The old 3 goes into the sum: 3 * 2. Then $i$ becomes 4.', 'So we see 6 and 4.', 'Now $i$ grows first, to 5. Then 5 * 2.', 'So we see 10 and 5.', '$a$ is 0. In a question, 0 means false.', '$a$ is false, so $&&$ already knows the answer. $b++$ never runs.', '$b$ is still 5.'] },
  q: [
    { k: 'out', c: R`int i = 4;
int k = i++ - 1;
cout << k << " " << i << endl;`, a: '3 5', w: ['4 5', 'I let it grow first. It wasn\'t its turn.'], y: R`$i++$ gives the old 4 to the sum, so $k$ is 3. After that, $i$ becomes 5.` },
    { k: 'out', c: R`int n = 8;
int k = --n * 2;
cout << k << " " << n << endl;`, a: '14 7', w: ['16 7', 'I used the old 8. Old habits.'], y: R`$--n$ goes first: $n$ becomes 7. Then 7 * 2 is 14.` },
    { k: 'out', c: R`int a = 0, b = 3, c = 3;
a && ++b;
a || ++c;
cout << b << " " << c << endl;`, a: '3 4', w: ['4 4', 'I ran both. One of them was closed.'], y: R`$a$ is false. $&&$ stops at once, so $b$ stays 3. $||$ still needs to look at the right side, so $c$ becomes 4.` },
    { k: 'out', c: R`cout << -11 % 4 << " " << 11 % -4 << " " << 11 / 4 << endl;`, a: '-3 3 2', w: ['3 -3 2', 'I took the sign from the wrong side.'], y: R`11 is 2 times 4 and 3 left over. The sign of $%$ comes from the left number. $11 / 4$ throws the rest away.` },
    { k: 'out', c: R`int a = 5, b = 2;
a *= b + 3;
b -= a % 4;
cout << a << " " << b << endl;`, a: '25 1', w: ['13 1', 'I multiplied first and added later.'], y: R`$a *= b + 3$ means $a = a * (b + 3)$, so 5 * 5. Then 25 % 4 is 1, and 2 - 1 is 1.` },
    { k: 'out', c: R`int x = 7;
int r = x > 5 > 3;
cout << r << endl;`, a: '0', w: ['1', '7 is more than 5, and 5 is more than 3. What did I miss?'], y: R`It goes from left to right. $x > 5$ is true, which is 1. Then $1 > 3$ is false, which is 0. (The newest compilers refuse this line. Older ones run it.)` },
    { k: 'gap', q: 'Find the smallest of three numbers.', c: R`int a, b, c;
cin >> a >> b >> c;
int m = a < b ? a : b;
m = ▢;
cout << m << endl;`, a: 'm < c ? m : c', in: ['5 2 9', '4 8 1', '3 3 7'], w: ['m > c ? m : c', 'I found the biggest one. By accident.'], y: R`$m$ already holds the smaller of $a$ and $b$. Keep it if it is smaller than $c$. If not, take $c$.` },
    { k: 'duel', c: R`int a = 2, b = 9;
int s = (a++, b -= a, a + b);
cout << s << endl;`, a: '9', claim: '9', w: 'See? I do read sometimes.', y: R`The commas go left to right: $a$ becomes 3, $b$ becomes 9 - 3 = 6. The last part, 3 + 6, is the answer.` }
  ] },
{ id: 'choices', name: 'Forks in the path', topic: 'if, else and switch', zh: [['分支', 'a fork: if, switch'], ['关系运算符', '< > == !='], ['逻辑运算符', '&& || !'], ['闰年', 'leap year']],
  tips: [R`$switch$ jumps to the matching $case$ and then runs straight on, into the next cases, until a $break$.`, R`$default$ can stand anywhere. It is used only when no $case$ matches.`, R`An $else$ belongs to the nearest $if$ above it. The spaces at the start of a line change nothing.`, R`One $=$ puts a value in. Two, $==$, ask a question.`],
  see: { c: R`int n = 2;
switch (n)
{
    case 1: cout << "A";
    case 2: cout << "B";
    case 3: cout << "C"; break;
    case 4: cout << "D";
}
cout << endl;`, n: ['We will look for $case 2$.', 'It jumps straight to $case 2$. $case 1$ is skipped.', '', '', 'Here it lands. No $break$ here, so it keeps going.', 'It runs this one too, and then $break$ leaves the $switch$.', '', '', 'So we see BC.'] },
  q: [
    { k: 'out', c: R`int n = 1, s = 0;
switch (n)
{
    case 0: s += 1;
    case 1: s += 10;
    case 2: s += 100; break;
    default: s += 1000;
}
cout << s << endl;`, a: '110', w: ['10', 'I stopped at my own case. Nobody told me to keep walking.'], y: R`It lands on $case 1$ and adds 10. There is no $break$, so it falls into $case 2$ and adds 100.` },
    { k: 'out', c: R`int k = 7;
switch (k)
{
    case 1: cout << "x"; break;
    default: cout << "y";
    case 2: cout << "z"; break;
    case 3: cout << "w";
}
cout << endl;`, a: 'yz', w: ['y', 'I thought default is always the end.'], y: R`No case matches 7, so it goes to $default$. No $break$ there, so it falls into $case 2$.` },
    { k: 'out', c: R`int x = 0;
if (x = 5) cout << "yes ";
else cout << "no ";
cout << x << endl;`, a: 'yes 5', w: ['no 0', 'I read = as "is it equal?". It isn\'t asking anything.'], y: R`$x = 5$ puts 5 into $x$. The result is 5, and anything that is not 0 is true.`, warn: 1 },
    { k: 'out', c: R`int a = 1, b = -1;
if (a > 0)
    if (b > 0) cout << "both ";
else cout << "hmm ";
cout << "end" << endl;`, a: 'hmm end', w: ['end', 'I trusted the spaces. They lied.'], y: R`$else$ belongs to the nearest $if$, which is $if (b > 0)$. The way the lines are pushed in means nothing to C++.` },
    { k: 'gap', q: 'Finish the leap year test.', c: R`int y;
cin >> y;
if (y % 4 == 0 && y % 100 != 0 || ▢) cout << "leap" << endl;
else cout << "normal" << endl;`, a: 'y % 400 == 0', in: ['2000', '1900', '2024', '2023'], w: ['y % 400', 'I forgot the == 0, and suddenly 2023 was a leap year.'], y: R`Every 4th year, but not every 100th, except every 400th. 2000 was a leap year and 1900 was not.` },
    { k: 'out', c: R`int score = 85;
switch (score / 10)
{
    case 10:
    case 9: cout << "A"; break;
    case 8: cout << "B";
    case 7: cout << "C"; break;
    default: cout << "D";
}
cout << endl;`, a: 'BC', w: ['B', '85 is a B! Anybody would say B!'], y: R`$85 / 10$ is 8. It prints B, and with no $break$ it also prints C.` },
    { k: 'pick', q: '`x` should be from 1 to 10, and 1 and 10 count too. Which test is right?', o: ['1 <= x <= 10', 'x >= 1 && x <= 10', 'x >= 1 || x <= 10', 'x > 1 && x < 10'], a: 1, w: [0, 'It worked in maths class.'], y: R`C++ reads $1 <= x$ first. That gives 0 or 1, and both are less than 10, so the first test is always true. Ask two questions and join them with $&&$.` },
    { k: 'bug', q: 'It should print big only for numbers over 10. It prints big for 3 too. Which line is wrong?', c: R`int n = 3;
if (n > 10);
    cout << "big" << endl;`, line: 2, y: R`The $;$ ends the $if$ right there, with nothing inside it. The next line always runs.` }
  ] },
{ id: 'loops', name: 'Around and around', topic: 'while, do while, for, break and continue', zh: [['循环', 'a loop'], ['循环的嵌套', 'a loop inside a loop'], ['死循环', 'a loop that never ends']],
  tips: [R`$do$ ... $while$ runs once before it asks. $while$ asks first and may never run.`, R`$break$ leaves only the nearest loop. $continue$ skips the rest of this lap.`, R`After $for (i = 0; i < 5; i++)$, $i$ is 5. The loop stops when the question becomes false.`, R`On paper, make a small table with one column per variable and one row per lap.`],
  see: { c: R`for (int i = 1; i <= 4; i++)
{
    if (i == 3) continue;
    cout << i << " ";
}
int n = 9;
do
{
    cout << n << endl;
    n++;
} while (n < 5);`, n: ['The question comes before every lap. The $i++$ comes after it.', '', 'When $i$ is 3, the rest of this lap is skipped.', 'So 3 is never printed.', '', '9 is already too big for the question below.', '', '', 'But $do$ runs first and asks later, so 9 is printed.', '', '10 is not less than 5. Done after one lap.'] },
  q: [
    { k: 'out', c: R`int i = 1, s = 0;
while (i < 10)
{
    s += i;
    i += 3;
}
cout << s << " " << i << endl;`, a: '12 10', w: ['12 7', 'I forgot the last hop.'], y: R`Laps: 1, 4, 7. The sum is 12. After the last lap $i$ is 10, and only then is the question false.` },
    { k: 'out', c: R`int n = 5;
do
{
    cout << n << " ";
    n -= 2;
} while (n > 5);
cout << n << endl;`, a: '5 3', w: ['5', 'The question was false, so I stayed outside.'], y: R`$do$ always runs once. It prints 5, $n$ becomes 3, and then the question is asked for the first time.` },
    { k: 'out', c: R`for (int i = 1; i <= 3; i++)
    for (int j = 1; j <= 3; j++)
    {
        if (j == 2) break;
        cout << i * j << " ";
    }
cout << endl;`, a: '1 2 3', w: ['1', 'I thought break sends everybody home.'], y: R`$break$ leaves only the inner loop. The outer loop goes on, so each $i$ prints one number.` },
    { k: 'out', c: R`int c = 0;
for (int i = 0; i < 6; i++)
{
    if (i % 2) continue;
    c += i;
}
cout << c << endl;`, a: '6', w: ['9', 'I added up the ones we skipped.'], y: R`$i % 2$ is 1, which is true, for odd numbers. They are skipped. So 0 + 2 + 4.` },
    { k: 'out', c: R`int i;
for (i = 0; i < 5; i++);
    cout << i << " ";
cout << endl;`, a: '5', w: ['0 1 2 3 4', 'I didn\'t see the little ; at the end.'], y: R`The $;$ makes the loop empty. It counts to 5 quietly, and then the $cout$ runs one time.`, warn: 1 },
    { k: 'gap', q: 'Draw a triangle: 1 star, then 2, then 3, then 4.', c: R`for (int i = 1; i <= 4; i++)
{
    for (int j = 1; ▢; j++) cout << "*";
    cout << endl;
}`, a: 'j <= i', w: ['j <= 4', 'I made a square. It\'s a nice square.'], y: R`Row $i$ needs $i$ stars, so the inner loop has to look at $i$.` },
    { k: 'order', q: 'Add up 1 + 2 + ... + n.', lines: ['int n, s = 0;', 'cin >> n;', 'for (int i = 1; i <= n; i++)', '    s += i;', 'cout << s << endl;'], in: ['4', '10'], y: 'Make the dens, read the number, do the laps, and print once, after the loop.' },
    { k: 'duel', c: R`int n = 0;
for (int i = 10; i > 0; i /= 2) n++;
cout << n << endl;`, a: '4', claim: '5', w: 'Ten, five, two and a half... oh. There are no halves.', y: R`$i$ is 10, 5, 2, 1 and then 0. Whole numbers lose their half. That is 4 laps.` }
  ] },
{ id: 'hunts', name: 'Number hunts', topic: 'primes, digits, gcd and Fibonacci', zh: [['素数', 'prime number'], ['最大公约数', 'greatest common divisor'], ['最小公倍数', 'least common multiple'], ['斐波那契数列', 'Fibonacci numbers'], ['因子', 'a number that divides it']],
  tips: [R`$n % 10$ is the last digit. $n / 10$ throws it away. Repeat until 0.`, R`Prime: try 2, 3, 4 and so on while $i * i <= n$. One number that divides it is enough to say no.`, R`Greatest common divisor: $r = a % b; a = b; b = r;$ until $b$ is 0. The answer is in $a$.`, R`Least common multiple: $a * b$ divided by the greatest common divisor.`, R`Fibonacci: keep two numbers, add them, and move one step along.`],
  see: { c: R`int a = 24, b = 18, r;
while (b != 0)
{
    r = a % b;
    a = b;
    b = r;
}
cout << a << endl;`, n: ['What is the biggest number that divides both?', 'We stop when nothing is left over.', '', 'Keep what is left over.', 'The smaller number moves up.', 'And the rest becomes the new small number.', '', '6 divides 24 and 18, and nothing bigger does.'] },
  q: [
    { k: 'out', c: R`int n = 305, s = 0;
while (n > 0)
{
    s += n % 10;
    n /= 10;
}
cout << s << endl;`, a: '8', w: ['503', 'I turned it around. Wrong trick.'], y: R`It adds the digits, starting from the right: 5 + 0 + 3.` },
    { k: 'out', c: R`int n = 42, r = 0;
while (n > 0)
{
    r = r * 10 + n % 10;
    n /= 10;
}
cout << r << endl;`, a: '24', w: ['6', 'I added the digits. That was the last one, wasn\'t it?'], y: R`Each lap moves $r$ one place to the left and puts the next digit behind it. First 2, then 24.` },
    { k: 'gap', q: 'Greatest common divisor. What goes into `r`?', c: R`int a, b;
cin >> a >> b;
while (b != 0)
{
    int r = ▢;
    a = b;
    b = r;
}
cout << a << endl;`, a: 'a % b', in: ['48 36', '7 5', '9 27'], w: ['a / b', 'I needed what\'s left over, not how many times.'], y: R`$r$ is what is left over, so $a % b$. If the first number is the smaller one, the first lap just swaps them.` },
    { k: 'order', q: 'Print 1 if n is prime, and 0 if not. (n is 2 or more.)', lines: ['int n, ok = 1;', 'cin >> n;', 'for (int i = 2; i * i <= n; i++)', '    if (n % i == 0) ok = 0;', 'cout << ok << endl;'], in: ['7', '9', '25', '2'], y: 'Start by believing it is prime. One number that divides it changes your mind. Answer after the loop.' },
    { k: 'out', c: R`int a = 1, b = 1;
for (int i = 3; i <= 7; i++)
{
    int t = a + b;
    a = b;
    b = t;
}
cout << b << endl;`, a: '13', w: ['8', 'One lap short. My legs are tired.'], y: R`1, 1, 2, 3, 5, 8, 13. The loop runs 5 times, and the 7th number is 13.` },
    { k: 'out', c: R`int n = 12, c = 0;
for (int i = 1; i <= n; i++)
    if (n % i == 0) c++;
cout << c << endl;`, a: '6', w: ['4', 'I forgot 1 and 12 themselves.'], y: '1, 2, 3, 4, 6 and 12 all divide 12.' },
    { k: 'bug', q: 'It should print 1 for a prime number, but it prints 0 for every number. Which line is wrong?', c: R`int n = 7, ok = 1;
for (int i = 1; i < n; i++)
    if (n % i == 0) ok = 0;
cout << ok << endl;`, line: 2, y: R`1 divides everything, so the first lap already says "not prime". Start at 2.` },
    { k: 'out', c: R`int n = 153, s = 0, t = n;
while (t > 0)
{
    int d = t % 10;
    s += d * d * d;
    t /= 10;
}
cout << (s == n) << endl;`, a: '1', w: ['153', 'I printed the number. It only asked if they\'re the same.'], y: R`27 + 125 + 1 is 153. $s == n$ is a question, and true is printed as 1.` }
  ] },
{ id: 'functions', name: 'Copies and nicknames', topic: 'functions, & and default values', zh: [['值传递', 'pass by value: a copy'], ['引用传递', 'pass by reference: &'], ['形参', 'the name inside the function'], ['实参', 'the value you send in'], ['函数的重载', 'overloading: one name, several functions'], ['默认值', 'default value']],
  tips: [R`$int a$ gets a copy. The original never changes.`, R`$int &a$ is a second name for the same den. Change it, and the original changes.`, R`Default values are filled in from the right: $int f(int a, int b = 2)$.`, R`Functions may share a name if their parameters are different. A different return type is not enough.`],
  see: { t: R`void add(int a, int &b)
{
    a = a + 10;
    b = b + 10;
}`, c: R`int x = 1, y = 1;
add(x, y);
cout << x << " " << y << endl;`, tn: ['', '', 'Only the copy grows. Look at $x$: nothing happens to it.', '$b$ is a second name for $y$, so $y$ itself changes.', ''], n: ['Two dens, both 1.', '$x$ is copied into $a$. $b$ becomes another name for $y$.', '$x$ is still 1, and $y$ is 11.'] },
  q: [
    { k: 'out', t: R`void change(int a, int b)
{
    int t = a;
    a = b;
    b = t;
}`, c: R`int x = 3, y = 8;
change(x, y);
cout << x << " " << y << endl;`, a: '3 8', w: ['8 3', 'I swapped the copies. Very carefully, too.'], y: R`$a$ and $b$ are copies. They are swapped and then thrown away. $x$ and $y$ never change.` },
    { k: 'out', t: R`void f(int &a, int b)
{
    a += b;
    b += a;
}`, c: R`int x = 2, y = 5;
f(x, y);
f(x, y);
cout << x << " " << y << endl;`, a: '12 5', w: ['12 17', 'I changed y as well. It has no &.'], y: R`$a$ is $x$ itself: 2, then 7, then 12. $b$ is only a copy, so $y$ stays 5.` },
    { k: 'gap', q: 'Make the function really double `x`.', t: R`void twice(▢)
{
    n = n * 2;
}`, c: R`int x = 6;
twice(x);
cout << x << endl;`, a: 'int &n', w: ['int n', 'I doubled a copy and felt good about it.'], y: R`With $&$, $n$ is another name for $x$. Without it, only a copy is doubled.` },
    { k: 'out', t: R`int box(int a, int b = 4, int c = 2)
{
    return a * b + c;
}`, c: R`cout << box(3) << " " << box(3, 1) << endl;`, a: '14 5', w: ['14 13', 'I put the 1 into c. It wanted to be b.'], y: R`$box(3)$ is 3 * 4 + 2. In $box(3, 1)$ the 1 goes to $b$, and only $c$ uses its default: 3 * 1 + 2.` },
    { k: 'out', t: R`int kind(int a) { return 1; }
int kind(double a) { return 2; }
int kind(char a) { return 3; }`, c: R`cout << kind('A') << kind(5) << kind(5.0) << endl;`, a: '312', w: ['112', 'A letter is a number, I said. C++ was more precise.'], y: R`C++ picks the function whose type fits exactly: $'A'$ is a $char$, 5 is an $int$ and 5.0 is a $double$.` },
    { k: 'pick', q: 'Which first line is allowed?', o: ['int f(int a = 1, int b)', 'int f(int a, int b = 1)', 'int f(int a = 1, int b, int c = 2)'], a: 1, w: [0, 'First come, first served. No?'], y: R`Once one parameter has a default, all the ones to its right need one too.` },
    { k: 'bug', q: 'The answer never comes back to main. Which line is wrong?', t: R`int half(int n)
{
    n / 2;
}`, c: R`cout << half(8) << endl;`, line: 3, y: R`It works out 4 and then drops it. It needs $return n / 2;$.` },
    { k: 'duel', t: R`int twice(int n)
{
    n = n * 2;
    return n;
}`, c: R`int a = 5;
twice(a);
cout << a << endl;`, a: '5', claim: '10', w: 'It brought me a 10 and I left it on the doorstep.', y: R`$n$ is a copy, and nobody keeps the answer. It would need $a = twice(a);$.` }
  ] },
{ id: 'inside', name: 'A fox inside a fox', topic: 'recursion, scope, static and #define', zh: [['递归调用', 'recursion: a function calls itself'], ['全局变量', 'global variable'], ['局部变量', 'local variable'], ['静态变量', 'static variable'], ['宏定义', '#define']],
  tips: [R`Every recursion needs a way to stop. On paper, write each call under the last one, then carry the answers back up.`, R`If two variables share a name, the nearest one wins. $::n$ means the global one.`, R`A $static$ variable is made once and keeps its value between calls.`, R`$#define$ only pastes text. It adds no brackets: with $#define T 1+1$, $T*5$ is $1+1*5$.`],
  see: { t: R`int sum(int n)
{
    if (n == 1) return 1;
    return n + sum(n - 1);
}`, c: R`cout << sum(4) << endl;`, tn: ['', '', 'The way out. Without it, it would never stop.', 'It has to wait here for a smaller answer. Watch the tunnels pile up.', ''], n: ['4 + 3 + 2 + 1. Press Step and count the tunnels.'] },
  q: [
    { k: 'out', t: R`int f(int n)
{
    if (n <= 1) return 1;
    return n * f(n - 2);
}`, c: R`cout << f(7) << endl;`, a: '105', w: ['5040', 'I took every number. It hops over some.'], y: R`It goes down in steps of 2: 7 * 5 * 3 * 1.` },
    { k: 'out', t: R`void show(int n)
{
    if (n == 0) return;
    show(n / 2);
    cout << n % 2;
}`, c: R`show(6);
cout << endl;`, a: '110', w: ['011', 'Right numbers, wrong way around.'], y: R`$cout$ comes after the inner call, so the deepest call prints first: 1 % 2, then 3 % 2, then 6 % 2. It is 6 in binary.` },
    { k: 'out', t: R`int hop()
{
    static int n = 2;
    n += 3;
    return n;
}`, c: R`int a = hop();
int b = hop();
cout << a << " " << b << endl;`, a: '5 8', w: ['5 5', 'I started from 2 again. It remembers!'], y: R`$static int n = 2$ happens only once. The second call finds the 5 from last time.` },
    { k: 'out', t: R`int n = 1;
void f() { n++; }`, c: R`int n = 10;
f();
cout << n << " " << ::n << endl;`, a: '10 2', w: ['11 1', 'Two dens, one name. I changed the wrong one.'], y: R`$f$ knows only the global $n$ and makes it 2. In $main$, the local $n$ wins, and $::n$ is the global one.`, solo: 1 },
    { k: 'out', t: R`#define TWO 1+1`, c: R`cout << TWO * 5 << endl;`, a: '6', w: ['10', 'Two times five is ten! In my world.'], y: R`The text is pasted in: $1+1 * 5$. Multiplying goes first, so 1 + 5.` },
    { k: 'out', t: R`#define AREA(a, b) a * b`, c: R`cout << AREA(2 + 1, 4) << endl;`, a: '6', w: ['12', 'I added first. The macro didn\'t.'], y: R`It becomes $2 + 1 * 4$. That is why people write $((a) * (b))$.` },
    { k: 'gap', q: '`power(2, 5)` should be 32. What does it give back at the end?', t: R`int power(int a, int n)
{
    if (n == 0) return ▢;
    return a * power(a, n - 1);
}`, c: R`cout << power(2, 5) << endl;`, a: '1', w: ['0', 'Then everything turned into zero.'], y: R`Anything to the power 0 is 1. With 0, every multiplication on the way back would give 0.` },
    { k: 'bug', q: 'This never stops. Which line is wrong?', t: R`int total(int n)
{
    if (n == 0) total(0);
    return n + total(n - 1);
}`, c: R`cout << total(3) << endl;`, line: 3, y: R`At 0 it calls itself again with 0, forever. The way out has to be $return 0;$.` }
  ] },
{ id: 'rows', name: 'Rows of dens', topic: 'arrays, sorting and searching', zh: [['下标', 'index: the number in [ ]'], ['冒泡排序', 'bubble sort'], ['选择排序', 'selection sort'], ['插入排序', 'insertion sort'], ['顺序查找', 'search one by one'], ['二分法查找', 'binary search']],
  tips: [R`$int a[5]$ has $a[0]$ to $a[4]$. There is no $a[5]$.`, R`If you give some values, the rest become 0.`, R`Bubble sort: compare neighbours and swap them. After each round the biggest one is at the end, so the next round can be one shorter.`, R`Binary search works only in a sorted row. Look in the middle and throw half away.`, R`An array sent to a function is not copied. The function works on the real one.`],
  see: { c: R`int a[4] = {7, 2, 9, 4};
for (int i = 0; i < 3; i++)
    if (a[i] > a[i + 1])
    {
        int t = a[i];
        a[i] = a[i + 1];
        a[i + 1] = t;
    }
for (int i = 0; i < 4; i++) cout << a[i] << " ";
cout << endl;`, n: ['Four dens in a row, numbered from 0.', 'One round of bubble sort. $i$ stops at 2, because we also look at $i + 1$.', 'Is the left neighbour bigger?', '', 'Then hold it for a moment,', 'move the small one to the left,', 'and put the big one on the right.', '', 'After one round, the biggest one is at the end. The others may still be mixed.', ''] },
  q: [
    { k: 'out', c: R`int a[5] = {4, 1};
cout << a[0] + a[1] + a[4] << endl;`, a: '5', w: ['nobody knows', 'I thought the empty ones hold rubbish.'], y: R`Two values are given, so C++ fills the rest with 0. 4 + 1 + 0.` },
    { k: 'out', c: R`int a[5] = {3, 9, 2, 9, 5}, m = 0;
for (int i = 1; i < 5; i++)
    if (a[i] > a[m]) m = i;
cout << m << endl;`, a: '1', w: ['3', 'I liked the second 9 better.'], y: R`$m$ is the place, not the number. The second 9 is not bigger than the first, so $m$ stays 1.` },
    { k: 'out', c: R`int a[4] = {5, 3, 8, 1};
for (int i = 0; i < 3; i++)
    if (a[i] > a[i + 1])
    {
        int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
    }
for (int i = 0; i < 4; i++) cout << a[i] << " ";
cout << endl;`, a: '3 5 1 8', w: ['1 3 5 8', 'I sorted all of it. It was only one round.'], y: R`5 and 3 swap. 5 and 8 stay. 8 and 1 swap. One round only brings the biggest to the end.` },
    { k: 'gap', q: 'Bubble sort, from small to big. How far does the inner loop go?', c: R`int a[5] = {4, 9, 1, 7, 3};
for (int r = 0; r < 4; r++)
    for (int i = 0; ▢; i++)
        if (a[i] > a[i + 1])
        {
            int t = a[i]; a[i] = a[i + 1]; a[i + 1] = t;
        }
for (int i = 0; i < 5; i++) cout << a[i] << " ";
cout << endl;`, a: 'i < 4 - r', w: ['i < 5', 'I walked off the end of the row.'], y: R`We look at $a[i + 1]$, so $i$ must stop before 4. After each round one more is in its place, so $i < 4 - r$ is enough.` },
    { k: 'out', c: R`int a[7] = {2, 5, 8, 11, 14, 17, 20};
int left = 0, right = 6, x = 17, c = 0;
while (left <= right)
{
    int mid = (left + right) / 2;
    c++;
    if (a[mid] == x) break;
    if (a[mid] < x) left = mid + 1;
    else right = mid - 1;
}
cout << c << endl;`, a: '2', w: ['6', 'I knocked on every door from the left.'], y: R`First the middle, $a[3]$ = 11. Too small, so the left half is gone. Next $a[5]$ = 17. Found in 2 looks.` },
    { k: 'order', q: 'Print the biggest number in the row.', lines: ['int a[4] = {6, 2, 9, 4};', 'int m = a[0];', 'for (int i = 1; i < 4; i++)', '    if (a[i] > m) m = a[i];', 'cout << m << endl;'], y: 'Start with the first one, not with 0. Then a row of negative numbers works too.' },
    { k: 'out', t: R`void paint(int a[], int n)
{
    a[0] = 99;
    n = 1;
}`, c: R`int a[2] = {1, 2}, n = 2;
paint(a, n);
cout << a[0] << " " << n << endl;`, a: '99 2', w: ['1 2', 'I thought it got a copy of the whole row.'], y: R`An array is never copied into a function, so $a[0]$ really changes. $n$ is an ordinary $int$: only a copy.` },
    { k: 'bug', q: 'It reads one den too many. Which line is wrong?', c: R`int a[5] = {1, 2, 3, 4, 5}, s = 0;
for (int i = 0; i <= 5; i++)
    s += a[i];
cout << s << endl;`, line: 2, y: R`5 dens are numbered 0 to 4. It has to be $i < 5$.` }
  ] },
{ id: 'words', name: 'Grids and words', topic: '2D arrays, char arrays and their functions', zh: [['二维数组', '2D array'], ['矩阵转置', 'turning a grid on its side'], ['字符数组', 'char array'], ['字符串长度', 'length of a text'], ['数组名', 'the name of an array']],
  tips: [R`$a[i][j]$: first the row, then the column.`, R`$strlen$ counts letters up to the $\0$. $sizeof$ gives the size of the whole array.`, R`You can't write $a = b$ with arrays. Use $strcpy(a, b)$, where the first one is the target.`, R`$strcmp(a, b)$ is 0 when the texts are the same.`, R`$cin >> s$ stops at a space. $cin.getline(s, 20)$ takes the whole line.`],
  see: { inc: ['cstring'], c: R`char a[6] = "fox";
cout << strlen(a) << " " << sizeof(a) << endl;
a[1] = '\0';
cout << a << endl;
strcpy(a, "cub");
strcat(a, "s");
cout << a << endl;`, n: ['Six dens. The letters take 3, and the rest are $\\0$.', '$strlen$ counts 3 letters. $sizeof$ counts all 6 dens.', 'We put a stop sign in the middle.', 'Now $cout$ stops after the f, even though the x is still there.', 'Copies the letters, and the $\\0$ too.', 'Adds to the end, where the $\\0$ was.', 'cubs'] },
  q: [
    { k: 'out', c: R`int a[2][3] = {1, 2, 3, 4};
cout << a[1][0] << " " << a[1][1] + a[0][2] << endl;`, a: '4 3', w: ['4 7', 'I gave the empty den a 4. It didn\'t ask for one.'], y: R`The rows are filled one after the other: 1 2 3, then 4 0 0. So $a[1][1]$ is 0, and 0 + 3 is 3.` },
    { k: 'out', c: R`int a[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 10}}, s = 0;
for (int i = 0; i < 3; i++)
    s += a[i][2 - i];
cout << s << endl;`, a: '15', w: ['16', 'I walked the other diagonal.'], y: R`$a[0][2]$, $a[1][1]$, $a[2][0]$: 3 + 5 + 7.` },
    { k: 'gap', q: 'Turn the grid on its side: rows become columns.', c: R`int a[2][3] = {{1, 2, 3}, {4, 5, 6}}, b[3][2];
for (int i = 0; i < 2; i++)
    for (int j = 0; j < 3; j++)
        ▢ = a[i][j];
for (int i = 0; i < 3; i++)
    cout << b[i][0] << " " << b[i][1] << endl;`, a: 'b[j][i]', w: ['b[i][j]', 'I just copied it, and fell out of the grid.'], y: R`Row and column change places. What was in row $i$, column $j$ goes to row $j$, column $i$.` },
    { k: 'out', inc: ['cstring'], c: R`char s[10] = "cub";
cout << strlen(s) << " " << sizeof(s) << endl;`, a: '3 10', w: ['3 4', 'I measured the word, not the whole den.'], y: R`$strlen$ counts the letters. $sizeof$ is the size of the array, and it has 10 dens.` },
    { k: 'out', inc: ['cstring'], c: R`char s[] = "winter";
s[3] = '\0';
cout << s << " " << strlen(s) << " " << sizeof(s) << endl;`, a: 'win 3 7', w: ['win 3 3', 'I thought the row got shorter.'], y: R`$cout$ and $strlen$ stop at the $\0$. The array itself still has 7 dens: 6 letters and the hidden $\0$.` },
    { k: 'gap', q: 'Count the letters without `strlen`.', c: R`char s[20];
int n = 0;
cin >> s;
while (▢) n++;
cout << n << endl;`, a: R`s[n] != '\0'`, in: ['burrow', 'a'], w: [`s[n] != '0'`, 'The digit 0 isn\'t the end sign. They only look alike.'], y: R`Go on until the end sign $\0$. The character $'0'$ is a digit: 48, not 0.` },
    { k: 'pick', q: '`char a[10], b[10] = "snow";` Which line puts snow into `a`?', o: ['a = b;', 'strcpy(a, b);', 'strcpy(b, a);', 'a == b;'], a: 1, w: [0, 'It works for int. I feel cheated.'], y: R`The name of an array can't stand on the left of $=$. In $strcpy$ the target comes first.` },
    { k: 'out', c: R`char s[] = "banana";
int j = 0;
for (int i = 0; s[i] != '\0'; i++)
    if (s[i] != 'a') s[j++] = s[i];
s[j] = '\0';
cout << s << endl;`, a: 'bnn', w: ['bnnana', 'I forgot to move the end sign.'], y: R`It keeps every letter that is not a, one after the other. The new $\0$ hides what is left at the end.` }
  ] },
{ id: 'boxes', name: 'Boxes and other numbers', topic: 'struct, binary, octal and hex', zh: [['结构体', 'struct'], ['二进制', 'binary, base 2'], ['八进制', 'octal, base 8'], ['十六进制', 'hexadecimal, base 16']],
  tips: [R`A $struct$ is a drawing of a box with named parts. It ends with $};$.`, R`Use a dot to open a part: $s.score$. For a row of boxes: $s[2].score$.`, R`$b = a$ copies the whole box. After that they live apart.`, R`To binary: divide by 2 again and again, note what is left over, and read it from the bottom up.`, R`A number that starts with 0 is octal, and $0x$ means hex. $010$ is 8, and $0x10$ is 16.`],
  see: { inc: ['cstring'], t: R`struct Student
{
    char name[10];
    int score;
};`, c: R`Student a = {"Lin", 91};
Student b = a;
b.score = 75;
strcpy(b.name, "Bao");
cout << a.name << " " << a.score << endl;
cout << b.name << " " << b.score << endl;`, tn: ['', '', '', '', ''], n: ['One box with two parts.', 'A full copy, letters and all.', 'Only the copy changes.', 'A name is an array, so we need $strcpy$.', 'The first box is just as before.', 'And this is the second one.'] },
  q: [
    { k: 'out', t: 'struct P { int x, y; };', c: R`P a = {3, 4}, b = a;
b.x = 9;
cout << a.x + b.x + b.y << endl;`, a: '16', w: ['22', 'I changed both boxes. They\'re not twins.'], y: R`$b$ is a copy. $a.x$ stays 3, $b.x$ is 9 and $b.y$ is 4.` },
    { k: 'pick', q: 'What is 53 in binary?', o: ['110011', '110101', '101101', '1101010'], a: 1, w: [0, 'So close. Two of them swapped seats.'], y: '53 = 32 + 16 + 4 + 1, so 1 1 0 1 0 1.', num: [53, 2] },
    { k: 'out', c: R`cout << 0x1F + 010 << endl;`, a: '39', w: ['41', 'I read 010 as ten. Sneaky little zero.'], y: R`$0x1F$ is 16 + 15 = 31. $010$ is octal, which is 8. $cout$ prints in base 10.` },
    { k: 'out', c: R`int n = 13, b[8], k = 0;
while (n > 0)
{
    b[k++] = n % 2;
    n /= 2;
}
for (int i = k - 1; i >= 0; i--) cout << b[i];
cout << endl;`, a: '1101', w: ['1011', 'I read it from the top. It goes from the bottom up.'], y: '13 leaves 1, 6 leaves 0, 3 leaves 1, 1 leaves 1. The loop prints them backwards: 1101.' },
    { k: 'out', t: R`struct Cub { char name; int age; };`, c: R`Cub c[3] = {{'a', 3}, {'b', 7}, {'c', 5}};
int m = 0;
for (int i = 1; i < 3; i++)
    if (c[i].age > c[m].age) m = i;
cout << c[m].name << endl;`, a: 'b', w: ['7', 'I said how old. They wanted to know who.'], y: R`$m$ is the place of the oldest cub. Then we print the name in that box.` },
    { k: 'gap', q: 'Set the price to 12.5.', t: 'struct Book { int pages; double price; };', c: R`Book b;
▢ = 12.5;
cout << b.price << endl;`, a: 'b.price', w: ['Book.price', 'I asked the drawing, not the book.'], y: R`$Book$ is only the drawing. $b$ is the real box, and the dot opens its part.` },
    { k: 'bug', q: 'It won\'t compile. Which line is wrong?', t: R`struct Den
{
    int size;
}`, c: R`Den d = {4};
cout << d.size << endl;`, line: 4, y: R`After the last $}$ of a $struct$ there must be a $;$.` },
    { k: 'duel', c: R`char s[] = "11010";
int v = 0;
for (int i = 0; s[i] != '\0'; i++) v = v * 2 + (s[i] - '0');
cout << v << endl;`, a: '26', claim: '26', w: 'Finally something I\'m good at.', y: 'It turns binary into an ordinary number: 16 + 8 + 2.' }
  ] }
];

/* Programs to write. in: test inputs. The expected output comes from sol. how: nums (compare numbers), word, text, lines */
const tasks = [
  { id: 'case', pack: 0, name: 'Flip the letter', b: 'Read one letter. If it is small, print it as a capital letter. If it is a capital letter, print it small.', how: 'word', in: ['g', 'Q', 'a', 'Z'], h: ["Small letters are from $'a'$ to $'z'$: $if (c >= 'a' && c <= 'z')$.", 'The distance is 32. Put the result back into $c$, or use $char( )$.'], s: R`char c;
cin >> c;
if (c >= 'a' && c <= 'z') c = c - 32;
else c = c + 32;
cout << c << endl;` },
  { id: 'small3', pack: 1, name: 'Smallest of three', b: 'Read three whole numbers and print the smallest one. Try it with $? :$.', how: 'nums', in: ['5 2 9', '7 8 1', '3 3 4', '-1 0 -6'], h: ['First find the smaller of $a$ and $b$.', 'Then compare that one with $c$.'], s: R`int a, b, c;
cin >> a >> b >> c;
int m = a < b ? a : b;
m = m < c ? m : c;
cout << m << endl;` },
  { id: 'leap', pack: 2, name: 'Leap year', b: 'Read a year. Print $Yes$ if it is a leap year and $No$ if it is not.', how: 'yes', in: ['2024', '1900', '2000', '2023'], h: ['Every 4th year, but not every 100th. Every 400th is one after all.', '$y % 4 == 0 && y % 100 != 0 || y % 400 == 0$'], s: R`int y;
cin >> y;
if (y % 4 == 0 && y % 100 != 0 || y % 400 == 0) cout << "Yes" << endl;
else cout << "No" << endl;` },
  { id: 'grade', pack: 2, name: 'Grades with switch', b: 'Read a score from 0 to 100. Print $A$ for 90 and more, $B$ for 80 and more, $C$ for 70 and more, $D$ for 60 and more, and $E$ for the rest. Use $switch$.', how: 'word', must: ['switch'], in: ['95', '100', '83', '70', '60', '59', '0'], h: ['$score / 10$ turns 83 into 8.', 'Both 10 and 9 are an A. Two $case$ lines can share one answer.', 'Don\'t forget $break$.'], s: R`int score;
cin >> score;
switch (score / 10)
{
    case 10:
    case 9: cout << 'A' << endl; break;
    case 8: cout << 'B' << endl; break;
    case 7: cout << 'C' << endl; break;
    case 6: cout << 'D' << endl; break;
    default: cout << 'E' << endl;
}` },
  { id: 'table', pack: 3, name: 'Times table triangle', b: 'Read $n$. Print $n$ rows. Row $i$ has the numbers $i * 1$, $i * 2$ and so on up to $i * i$, with spaces between them. For 3 it is: 1, then 2 4, then 3 6 9.', how: 'nums', in: ['3', '1', '9'], h: ['The outer loop makes the rows, and the inner loop makes one row.', 'The inner loop stops at $j <= i$. After it, start a new line.'], s: R`int n;
cin >> n;
for (int i = 1; i <= n; i++)
{
    for (int j = 1; j <= i; j++) cout << i * j << " ";
    cout << endl;
}` },
  { id: 'until0', pack: 3, name: 'Add until zero', b: 'Read whole numbers until a 0 comes. Then print their sum.', how: 'nums', in: ['4 6 -3 0', '0', '10 20 30 0'], h: ['Read the first number before the loop, and the next one at the end of every lap.', '$while (x != 0)$'], s: R`int x, sum = 0;
cin >> x;
while (x != 0)
{
    sum += x;
    cin >> x;
}
cout << sum << endl;` },
  { id: 'prime', pack: 4, name: 'Is it prime?', b: 'Read a whole number, 1 or more. Print $Yes$ if it is prime and $No$ if it is not. Remember that 1 is not prime.', how: 'yes', in: ['7', '9', '1', '2', '97', '91'], h: ['Start with $bool ok = n > 1;$.', 'Try 2, 3, 4 and so on. If $n % i == 0$, it is not prime, and you can stop.'], s: R`int n;
cin >> n;
bool ok = n > 1;
for (int i = 2; i * i <= n; i++)
    if (n % i == 0)
    {
        ok = false;
        break;
    }
if (ok) cout << "Yes" << endl;
else cout << "No" << endl;` },
  { id: 'gcd', pack: 4, name: 'Two numbers, two answers', b: 'Read two whole numbers. Print their greatest common divisor, and then their least common multiple. For 12 and 18 that is 6 and 36.', how: 'nums', in: ['12 18', '7 5', '9 27', '100 75'], h: ['Keep $a * b$ in another variable before the loop changes them.', '$r = a % b; a = b; b = r;$ until $b$ is 0.'], s: R`int a, b;
cin >> a >> b;
int all = a * b;
while (b != 0)
{
    int r = a % b;
    a = b;
    b = r;
}
cout << a << " " << all / a << endl;` },
  { id: 'digits', pack: 4, name: 'Count the digits', b: 'Write a function $int digits(int n)$ that counts the digits of $n$. Read a number that is 0 or more, and print how many digits it has. Careful: 0 has one digit.', how: 'nums', must: ['digits('], in: ['472', '0', '5', '100000'], h: ['$n / 10$ throws one digit away. Count how often you can do that.', 'A $do$ ... $while$ loop counts 0 correctly without a special case.'], top: R`int digits(int n)
{
    int count = 0;
    do
    {
        count++;
        n = n / 10;
    } while (n != 0);
    return count;
}`, s: R`int n;
cin >> n;
cout << digits(n) << endl;` },
  { id: 'swap', pack: 5, name: 'A real swap', b: 'Write a function $void change(int &a, int &b)$ that swaps two numbers. Read two numbers, call it, and print them in their new order.', how: 'nums', must: ['change('], in: ['3 8', '-1 0'], h: ['You need a third variable to hold one number for a moment.', 'Without $&$ you would swap copies.'], top: R`void change(int &a, int &b)
{
    int t = a;
    a = b;
    b = t;
}`, s: R`int x, y;
cin >> x >> y;
change(x, y);
cout << x << " " << y << endl;` },
  { id: 'fib', pack: 6, name: 'Fibonacci calls itself', b: 'The numbers go 1, 1, 2, 3, 5, 8 and so on. Write a function $int fib(int n)$ that calls itself. Read $n$ and print number $n$.', how: 'nums', must: ['fib('], in: ['1', '2', '7', '15'], h: ['The first two are both 1. That is the way out.', '$return fib(n - 1) + fib(n - 2);$'], top: R`int fib(int n)
{
    if (n <= 2) return 1;
    return fib(n - 1) + fib(n - 2);
}`, s: R`int n;
cin >> n;
cout << fib(n) << endl;` },
  { id: 'bubble', pack: 7, name: 'Bubble sort', b: 'Read 6 whole numbers and print them from small to big, with spaces between them.', how: 'nums', in: ['5 3 8 1 9 2', '6 5 4 3 2 1', '1 1 2 0 -4 7'], h: ['Read them with one loop, sort them, then print them with another loop.', 'Two loops: rounds outside, neighbours inside. The inner one stops at $i < 5 - r$.', 'Swap with a third variable.'], s: R`int a[6];
for (int i = 0; i < 6; i++) cin >> a[i];
for (int r = 0; r < 5; r++)
    for (int i = 0; i < 5 - r; i++)
        if (a[i] > a[i + 1])
        {
            int t = a[i];
            a[i] = a[i + 1];
            a[i + 1] = t;
        }
for (int i = 0; i < 6; i++) cout << a[i] << " ";
cout << endl;` },
  { id: 'search', pack: 7, name: 'Where is it?', b: 'Read 8 numbers that are already sorted from small to big, and then one more number $x$. Use binary search. Print the index of $x$, counted from 0, or $-1$ if it is not there.', how: 'nums', in: ['1 3 5 7 9 11 13 15 11', '1 3 5 7 9 11 13 15 1', '1 3 5 7 9 11 13 15 15', '1 3 5 7 9 11 13 15 4'], h: ['$left = 0$, $right = 7$. Go on while $left <= right$.', 'If the middle one is too small, $left = mid + 1$. If it is too big, $right = mid - 1$.', 'Start with $int found = -1;$.'], s: R`int a[8], x;
for (int i = 0; i < 8; i++) cin >> a[i];
cin >> x;
int left = 0, right = 7, found = -1;
while (left <= right)
{
    int mid = (left + right) / 2;
    if (a[mid] == x)
    {
        found = mid;
        break;
    }
    if (a[mid] < x) left = mid + 1;
    else right = mid - 1;
}
cout << found << endl;` },
  { id: 'turn', pack: 8, name: 'Turn the grid', b: 'Read a grid with 2 rows and 3 columns. Print it turned on its side, with 3 rows and 2 columns.', how: 'nums', in: ['1 2 3 4 5 6', '7 0 -1 2 2 9'], h: ['Two loops to read it: $cin >> a[i][j];$.', 'To print it, let the column be the outer loop.'], s: R`int a[2][3];
for (int i = 0; i < 2; i++)
    for (int j = 0; j < 3; j++) cin >> a[i][j];
for (int j = 0; j < 3; j++)
{
    for (int i = 0; i < 2; i++) cout << a[i][j] << " ";
    cout << endl;
}` },
  { id: 'delete', pack: 8, name: 'Take out a letter', b: 'Read one line of text, with spaces in it, up to 50 letters long. On the next line, read one letter. Print the text without that letter.', how: 'text', in: ['a red fox ran\na', 'hello there\nl', 'snow\nx'], h: ['$cin.getline(s, 60)$ takes the whole line.', 'Copy the letters you keep to the front: $s[j++] = s[i];$.', 'At the end, $s[j]$ needs the end sign.'], s: R`char s[60], c;
cin.getline(s, 60);
cin >> c;
int j = 0;
for (int i = 0; s[i] != '\0'; i++)
    if (s[i] != c) s[j++] = s[i];
s[j] = '\0';
cout << s << endl;` },
  { id: 'best', pack: 9, name: 'Who did best?', b: 'Make a $struct$ with a name (one word, up to 19 letters) and a score. Read 3 students, each with a name and then a score. Print only the name of the one with the highest score.', how: 'word', must: ['struct'], in: ['Lin 80 Bao 95 Tuya 90', 'Mei 99 Bat 60 Li 70', 'An 1 Bo 2 Cy 3'], h: ['$Student s[3];$ and then $cin >> s[i].name >> s[i].score;$ in a loop.', 'Remember the place of the best one, not the score.'], top: R`struct Student
{
    char name[20];
    int score;
};`, s: R`Student s[3];
for (int i = 0; i < 3; i++) cin >> s[i].name >> s[i].score;
int m = 0;
for (int i = 1; i < 3; i++)
    if (s[i].score > s[m].score) m = i;
cout << s[m].name << endl;` },
  { id: 'binary', pack: 9, name: 'Into binary', b: 'Read a whole number that is 1 or more. Print it in binary. For 13 that is 1101.', how: 'nums', in: ['13', '1', '8', '45'], h: ['Keep every $n % 2$ in an array, and divide $n$ by 2.', 'Print the array from the back.'], s: R`int n, b[32], k = 0;
cin >> n;
while (n > 0)
{
    b[k++] = n % 2;
    n /= 2;
}
for (int i = k - 1; i >= 0; i--) cout << b[i];
cout << endl;` }
];

const heads = q => ['iostream'].concat(q.inc || []).map(h => '#include <' + h + '>\n').join('') + 'using namespace std;\n\n';
/* the whole program around a question, and the line where its own lines start */
const program = (q, fill, all) => { const put = s => (s || '').replace('▢', () => fill === undefined ? q.a : fill), top = put(q.t || q.top), body = put(q.c || q.s || (q.lines || []).join('\n')); return heads(all || q) + (top ? top + '\n\n' : '') + 'int main()\n{\n' + body.split('\n').map(l => l ? '    ' + l : '').join('\n') + '\n    return 0;\n}\n'; };
packs.forEach((p, i) => { p.n = i; p.q.forEach((q, j) => { q.id = p.id + j; q.pack = i; }); });
const start = '#include <iostream>\nusing namespace std;\n\nint main()\n{\n    \n    return 0;\n}\n';
tasks.forEach(t => { t.sol = program(t); });
window.EXAM = { packs, tasks, program, start,
  odd: [
    [R`$j = (++i) + (i++);$`, 'The same variable changes twice in one line. C++ gives no fixed answer for this, so two computers may print two different numbers. If your class has a rule for it, use that rule.'],
    [R`$#include <iostream.h>$ and $void main()$`, R`Older books write it this way. New compilers refuse it. Write $#include <iostream>$, $using namespace std;$ and $int main()$.`],
    [R`$int a[n];$`, R`Some compilers allow a variable as the size. Standard C++ doesn't. Use a fixed number, or $const int n = 5;$.`]
  ] };
/* what the runner says about C++ mistakes */
Object.assign(window.ERRS, {
  old_header: 'Older books write `<{a}>`. New compilers want `<{b}>`, and `using namespace std;` on the next line.',
  no_using: '`{a}` lives in the box called `std`. Add `using namespace std;` under your `#include` lines.',
  fullwidth: '`{a}` is a Chinese character or a wide sign. Outside of quotes, code needs the English keyboard: `;` `( )` `,` `"`.',
  arrows: 'The arrows point the wrong way. It is `cout <<` for printing and `cin >>` for reading.',
  cin_place: '`cin >>` needs a variable to put the value into.',
  cout_paren: 'Put `( )` around this calculation, for example `cout << (a > b);`. If not, `<<` goes first.',
  ref_init: '`{a}` is a reference, a second name. Say at once which variable it belongs to: `int &{a} = x;`.',
  ref_value: 'This function wants a real variable here, because of the `&`. A plain number has no den to change.',
  ambiguous: 'Several functions called `{a}` fit equally well, so C++ can\'t choose.',
  no_match: 'There is no function `{a}` for these types of values.',
  word_too_long: 'The word is longer than the array. Remember that `\\0` needs a den too.'
});
})();
