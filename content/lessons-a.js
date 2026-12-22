/* Rooms 0 to 4. Every text is [English, Mongolian]. Code is the same in both languages.
   tools/test.mjs runs every program here with the site's own runner and with Clang. */
(function () {
'use strict';
const c = String.raw;
const ROOMS = window.ROOMS = [];

/* ---------------------------------------------------------------- 0 */
ROOMS.push({
  id: 0, name: ['The Grass', ''], topic: ['Your first program', ''],
  lessons: [{
    id: '0.1', t: ['Say hello', ''],
    say: ['Every program starts at a door called `main`. Let\'s knock!', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    printf("Hello from the hill!\n");
    return 0;
}`,
      notes: {
        1: ['Bring in the tools for printing and reading. The box is called `stdio.h`.', ''],
        3: ['The front door. The computer always starts here.', ''],
        5: ['Print the words between the quotes. `\\n` means "go to a new line".', ''],
        6: ['Tell the computer that all went well. Zero means "no problems".', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    printf("fox ");
    printf("den\n");
    return 0;
}`,
      opts: [
        ['fox den', ['Yes! There is no `\\n` after "fox ", so both stay on one line.', ''], 1],
        [['fox, then den on a new line', ''], ['Two `printf` lines feel like two lines of text. But only `\\n` starts a new line.', '']],
        [['Only den', ''], ['Both lines run, from top to bottom. Nothing is skipped.', '']]
      ]
    },
    brk: {
      task: ['Let\'s break it on purpose! Delete the `;` at the end of line 5, then press Run.', ''],
      edit: ['hill!\\n");', 'hill!\\n")'], want: 'missing_semi',
      after: ['You just read your first error message. The `;` is the full stop of C. That skill will help you every single day.', '']
    },
    fix: {
      task: ['This one won\'t start. Find the small mistake.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    printf("Good night, moon!\n);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    printf("Good night, moon!\n");
    return 0;
}`,
      err: 'open_string', out: 'Good night, moon!\n',
      hints: [['Look at line 5. Count the quotes.', ''], ['Text needs a `"` at the start and at the end.', '']]
    },
    make: {
      task: ['Print your name on one line and your favourite animal on the next line.', ''],
      code: c`#include <stdio.h>

int main(void)
{

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    printf("Nomin\n");
    printf("fox\n");
    return 0;
}`,
      lines: 2,
      hints: [['Use `printf` two times.', ''], ['Each text should end with `\\n`.', '']]
    },
    real: ['The site runs your code step by step so you can watch. On a computer, a **compiler** first turns the whole file into a program, and then you run it.', '']
  }],
  quiz: [
    { q: ['Where does a C program start?', ''], opts: [['`main`', ['Yes, always at `main`.', ''], 1], ['`#include`', ['That line brings tools. It doesn\'t start anything.', '']], [['The first `printf`', ''], ['It runs only because it is inside `main`.', '']]] },
    { q: ['What does `\\n` do?', ''], opts: [[['Starts a new line', ''], ['Right!', ''], 1], [['Prints the letter n', ''], ['The `\\` in front changes the meaning.', '']], [['Ends the program', ''], ['That job belongs to `return` in `main`.', '']]] },
    { q: ['Tap the line with the mistake.', ''], code: c`#include <stdio.h>

int main(void)
{
    printf("Hi!\n")
    return 0;
}`, line: 5, reply: ['Line 5 has no `;` at the end.', ''] }
  ]
});

/* ---------------------------------------------------------------- 1 */
ROOMS.push({
  id: 1, name: ['Named Dens', ''], topic: ['Variables and types', ''],
  lessons: [{
    id: '1.1', t: ['A den with a name', ''],
    say: ['I keep things in dens. If I write a name on the door, I can find them again!', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int berries = 3;

    printf("I have %d berries\n", berries);
    berries = berries + 2;
    printf("Now I have %d\n", berries);
    return 0;
}`,
      notes: {
        5: ['Make a den for a whole number (`int`). Call it `berries`. Put 3 inside.', ''],
        7: ['`%d` is an empty spot. The number from `berries` goes there.', ''],
        8: ['Look inside, add 2, and put the answer back. In C, `=` means "put into".', ''],
        9: ['The den holds a new number now. The old one is gone.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int a = 5;
    int b = a;

    a = 9;
    printf("%d\n", b);
    return 0;
}`,
      opts: [
        ['5', ['Yes! `b` got a copy of the 5. Later changes to `a` don\'t reach it.', ''], 1],
        ['9', ['It looks like `b` follows `a`. But `=` copies once, at that moment.', '']],
        ['14', ['Nothing is added here. Each `=` puts one value into one den.', '']]
      ]
    },
    brk: {
      task: ['On line 7, change the last `berries` to `berry`. Then press Run.', ''],
      edit: ['berries\\n", berries', 'berries\\n", berry'], want: 'undeclared',
      after: ['C only knows the exact names you gave. One different letter is a different den.', '']
    },
    fix: {
      task: ['Amper is 4 years old, but this program refuses to say so.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    age = 4;
    printf("Amper is %d\n", age);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int age = 4;
    printf("Amper is %d\n", age);
    return 0;
}`,
      err: 'undeclared', out: 'Amper is 4\n',
      hints: [['Has anyone made a den called `age` yet?', ''], ['A new den needs its type in front of the name.', '']]
    },
    make: {
      task: ['Make a den `apples` with 6 and a den `pears` with 4. Print their sum, and nothing else.', ''],
      code: c`#include <stdio.h>

int main(void)
{

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int apples = 6;
    int pears = 4;

    printf("%d\n", apples + pears);
    return 0;
}`,
      tests: [{ in: '', out: '10\n' }], must: ['apples', 'pears'],
      hints: [['Start with `int apples = 6;`', ''], ['You can add inside `printf`: `apples + pears`.', '']]
    },
    real: ['One den is one **byte**. An `int` usually takes four bytes in a row. The numbers on the doors start at 1000 here to keep them short. Real ones are much longer and change every time.', '']
  }, {
    id: '1.2', t: ['Different things, different dens', ''],
    say: ['A berry and a blanket don\'t fit in the same box. Numbers and letters need the right den too.', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int age = 0;
    double height = 41.5;
    char first = 'A';

    printf("How old are you? ");
    if (scanf("%d", &age) != 1) {
        printf("Please type a number.\n");
        return 0;
    }
    printf("%d years, %.1f cm, %c\n", age, height, first);
    return 0;
}`,
      notes: {
        5: ['`int` holds whole numbers.', ''],
        6: ['`double` holds numbers with a decimal point. It is a bigger den: 8 bytes.', ''],
        7: ['`char` holds one letter, in single quotes. It is the smallest den: 1 byte.', ''],
        9: ['Ask the question first.', ''],
        10: ['`scanf` waits for you to type. `&age` tells it which den to fill. It answers with how many things it understood.', ''],
        11: ['This runs only if the answer wasn\'t a number.', ''],
        14: ['Each type has its own spot: `%d` for `int`, `%.1f` for `double`, `%c` for `char`.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int cookies = 3.9;

    printf("%d\n", cookies);
    return 0;
}`,
      opts: [
        ['3', ['Yes! An `int` den has no room for the .9, so C cuts it off.', ''], 1],
        ['4', ['Rounding feels natural. But C doesn\'t round here, it cuts.', '']],
        ['3.9', ['The den is an `int`, so the decimal part can\'t get in.', '']]
      ]
    },
    brk: {
      task: ['On line 10, delete the `&` before `age`. Then press Run.', ''],
      edit: ['&age', 'age'], want: 'scanf_amp',
      after: ['Without `&`, `scanf` gets the number inside the den, not the way to the door. Remember this little sign. It\'s my favourite!', '']
    },
    fix: {
      task: ['This should print `Price: 2.50`. Something about the den is wrong.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int price = 2.5;

    printf("Price: %.2f\n", price);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    double price = 2.5;

    printf("Price: %.2f\n", price);
    return 0;
}`,
      err: 'format_type', out: 'Price: 2.50\n',
      hints: [['Can 2.5 fit in an `int` den?', ''], ['Which type holds a decimal point?', '']]
    },
    make: {
      task: ['Ask for a number and print the double of it. If someone types 7, print `14`.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) == 1) {
        printf("%d\n", n * 2);
    }
    return 0;
}`,
      tests: [{ in: '7\n', out: '14\n' }, { in: '50\n', out: '100\n' }], must: ['scanf'],
      hints: [['Read with `scanf("%d", &n)`.', ''], ['Print `n * 2`. Don\'t print a question, only the answer.', '']]
    },
    real: ['The sizes are what most computers use today. C only promises that a `char` is one byte. You can ask your own computer with `sizeof`.', '']
  }],
  quiz: [
    { q: ['Which type is best for 36.6?', ''], opts: [['`double`', ['Yes, it keeps the decimal part.', ''], 1], ['`int`', ['You would lose the .6.', '']], ['`char`', ['That one holds a single letter.', '']]] },
    { q: ['What does `=` mean in C?', ''], opts: [[['Put the right side into the left', ''], ['Exactly.', ''], 1], [['Both sides are always equal', ''], ['That is maths. In C it is an action that happens once.', '']], [['Ask if they are equal', ''], ['That one is `==`, with two signs.', '']]] },
    { q: ['What does this print?', ''], code: c`#include <stdio.h>

int main(void)
{
    int x = 4;

    x = x + x;
    x = x - 1;
    printf("%d\n", x);
    return 0;
}`, opts: [['7', ['Right: 4 becomes 8, then 7.', ''], 1], ['3', ['You missed the line that doubles it.', '']], ['8', ['Almost! One more line runs before the print.', '']]] },
    { q: ['Tap the line with the mistake.', ''], code: c`#include <stdio.h>

int main(void)
{
    char letter = 'B';
    int count = 2;
    printf("%c %d\n", count, "B");
    return 0;
}`, line: 7, reply: ['The values on line 7 don\'t match `%c` and `%d`. It should be `letter, count`.', ''] }
  ]
});

/* ---------------------------------------------------------------- 2 */
ROOMS.push({
  id: 2, name: ['The Berry Table', ''], topic: ['Maths in C', ''],
  lessons: [{
    id: '2.1', t: ['Sharing berries', ''],
    say: ['Seven berries, two foxes. How many each? C has a funny answer.', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int berries = 7;
    int foxes = 2;

    int each = berries / foxes;
    int left = berries % foxes;
    double exact = (double)berries / foxes;

    printf("each %d, left %d\n", each, left);
    printf("exact %.1f\n", exact);
    return 0;
}`,
      notes: {
        5: ['Seven berries on the table.', ''],
        6: ['Two hungry foxes.', ''],
        8: ['Two `int`s give an `int`. 7 / 2 is 3, and the rest is dropped.', ''],
        9: ['`%` gives what is left over: 1 berry for the bird.', ''],
        10: ['`(double)` says "treat this as a decimal number first". Now nothing is lost.', ''],
        12: ['Whole berries.', ''], 13: ['The exact share.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    double half = 1 / 2;

    printf("%.1f\n", half);
    return 0;
}`,
      opts: [
        ['0.0', ['Yes! 1 / 2 is worked out first, with whole numbers: 0. The `double` arrives too late.', ''], 1],
        ['0.5', ['That\'s what everyone expects! But both 1 and 2 are whole numbers, so the division is too. Write `1.0 / 2`.', '']],
        ['1.0', ['C cuts down to 0 here. It doesn\'t round up.', '']]
      ]
    },
    brk: {
      task: ['On line 6, change 2 to 0. Then press Run. Can you share with nobody?', ''],
      edit: ['foxes = 2', 'foxes = 0'], want: 'div_zero',
      after: ['Dividing a whole number by zero is never allowed. Good programs check for it first.', '']
    },
    fix: {
      task: ['The average of 4 and 5 should be `4.5`, but we get 4.0.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int a = 4;
    int b = 5;
    double average = (a + b) / 2;

    printf("%.1f\n", average);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int a = 4;
    int b = 5;
    double average = (a + b) / 2.0;

    printf("%.1f\n", average);
    return 0;
}`,
      out: '4.5\n',
      hints: [['Which numbers on line 7 are whole numbers?', ''], ['Make just one of them a decimal number.', '']]
    },
    make: {
      task: ['Read a number of minutes and print it as hours and minutes. For 135, print `2 h 15 min`.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int total = 0;

    if (scanf("%d", &total) == 1) {

    }
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int total = 0;

    if (scanf("%d", &total) == 1) {
        printf("%d h %d min\n", total / 60, total % 60);
    }
    return 0;
}`,
      tests: [{ in: '135\n', out: '2 h 15 min\n' }, { in: '59\n', out: '0 h 59 min\n' }],
      hints: [['One hour is 60 minutes. Which sign gives whole hours?', ''], ['`total / 60` and `total % 60`.', '']]
    },
    real: ['An `int` can\'t grow forever. On most computers it stops at about 2 billion. Going past that is **undefined behaviour**: C makes no promise about what happens.', '']
  }],
  quiz: [
    { q: ['What is `17 % 5`?', ''], opts: [['2', ['Yes. 5 fits three times, and 2 are left.', ''], 1], ['3', ['That is `17 / 5`.', '']], ['3.4', ['`%` always gives a whole number.', '']]] },
    { q: ['How can you tell that `n` is even?', ''], opts: [['`n % 2 == 0`', ['Right! Nothing is left over.', ''], 1], ['`n / 2 == 0`', ['That is true only for small numbers such as 0 and 1.', '']], ['`n % 2 == 1`', ['That finds odd numbers bigger than zero.', '']]] },
    { q: ['Which one gives 2.5?', ''], opts: [['`5 / 2.0`', ['Yes, one decimal number is enough.', ''], 1], ['`5 / 2`', ['Two whole numbers give 2.', '']], ['`5 % 2`', ['That is the remainder: 1.', '']]] }
  ]
});

/* ---------------------------------------------------------------- 3 */
ROOMS.push({
  id: 3, name: ['The Fork', ''], topic: ['Making choices', ''],
  lessons: [{
    id: '3.1', t: ['Which tunnel?', ''],
    say: ['The tunnel splits here. I ask a yes-or-no question, and then I pick a side.', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int cold = -12;

    if (cold < -20) {
        printf("Stay in the den!\n");
    } else if (cold < 0) {
        printf("Take a scarf.\n");
    } else {
        printf("Go and play!\n");
    }
    return 0;
}`,
      notes: {
        5: ['It is -12 degrees outside.', ''],
        7: ['Is -12 smaller than -20? No. So we skip these braces.', ''],
        8: ['Only for very cold days.', ''],
        9: ['Is -12 smaller than 0? Yes! We go in here, and the rest is skipped.', ''],
        10: ['This is the side we picked.', ''],
        12: ['This runs when every question above said no.', '']
      }
    },
    guess: {
      q: ['The fox has 3 berries. What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int berries = 3;

    if (berries > 1) {
        printf("snack ");
    }
    if (berries > 2) {
        printf("feast ");
    }
    printf("nap\n");
    return 0;
}`,
      opts: [
        ['snack feast nap', ['Yes! These are two separate questions, and both say yes.', ''], 1],
        ['snack nap', ['That would happen with `else if`. Here each `if` asks on its own.', '']],
        ['nap', ['3 is bigger than 1 and bigger than 2, so both blocks run.', '']]
      ]
    },
    brk: {
      task: ['On line 9, change `cold < 0` to `cold = 0`. Press Run and watch what gets printed.', ''],
      edit: ['cold < 0', 'cold = 0'], want: 'assign_in_cond', wantOut: 'Go and play!\n',
      after: ['No error, but the wrong answer! One `=` puts a value in. Two `==` ask a question. The note on the page is a **warning**. Always read those.', '']
    },
    fix: {
      task: ['The door opens only for the secret number 7. Right now this program won\'t even start.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int secret = 7;

    if (secret == 7 {
        printf("Open!\n");
    } else {
        printf("Closed.\n");
    }
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int secret = 7;

    if (secret == 7) {
        printf("Open!\n");
    } else {
        printf("Closed.\n");
    }
    return 0;
}`,
      err: 'missing_paren', out: 'Open!\n',
      hints: [['Look at the round brackets on line 7.', ''], ['Every `(` needs a friend `)`.', '']]
    },
    make: {
      task: ['Read a number. Print `even` if it is even and `odd` if it is odd.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) != 1) {
        return 0;
    }

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) != 1) {
        return 0;
    }
    if (n % 2 == 0) {
        printf("even\n");
    } else {
        printf("odd\n");
    }
    return 0;
}`,
      tests: [{ in: '8\n', out: 'even\n' }, { in: '13\n', out: 'odd\n' }, { in: '-3\n', out: 'odd\n' }],
      hints: [['Remember `%`? It gives what is left over.', ''], ['`if (n % 2 == 0)` means "nothing is left over".', '']]
    },
    real: ['In C, zero means "no" and every other number means "yes". You can join questions: `&&` is "and", `||` is "or", `!` is "not". For many fixed choices there is also `switch`.', '']
  }],
  quiz: [
    { q: ['Which one asks "is `a` equal to 5?"', ''], opts: [['`a == 5`', ['Yes, two signs ask.', ''], 1], ['`a = 5`', ['That puts 5 into `a`.', '']], ['`a := 5`', ['Not a C sign.', '']]] },
    { q: ['`age` is 12. Which one is true?', ''], opts: [['`age > 10 && age < 15`', ['Yes, both parts are true.', ''], 1], ['`age > 12`', ['12 is not bigger than itself.', '']], ['`age < 10 || age > 15`', ['Neither part is true.', '']]] },
    { q: ['What does this print?', ''], code: c`#include <stdio.h>

int main(void)
{
    int n = 5;

    if (n > 3) {
        printf("A");
    } else if (n > 1) {
        printf("B");
    } else {
        printf("C");
    }
    printf("\n");
    return 0;
}`, opts: [['A', ['Right, the first yes wins.', ''], 1], ['AB', ['After the first yes, the `else if` is skipped.', '']], ['B', ['5 is bigger than 3, so we never ask the second question.', '']]] }
  ]
});

/* ---------------------------------------------------------------- 4 */
ROOMS.push({
  id: 4, name: ['The Round Path', ''], topic: ['Loops', ''],
  lessons: [{
    id: '4.1', t: ['Around and around', ''],
    say: ['I love running in circles! But I need a reason to stop.', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int laps = 3;

    while (laps > 0) {
        printf("%d to go\n", laps);
        laps = laps - 1;
    }
    printf("Phew!\n");
    return 0;
}`,
      notes: {
        5: ['Three laps to run.', ''],
        7: ['Before every lap we ask: is `laps` still bigger than 0?', ''],
        8: ['Say how many are left.', ''],
        9: ['One lap less. This line is what lets the loop end.', ''],
        11: ['The answer was no, so we walk on.', '']
      }
    },
    guess: {
      q: ['How many times will it print `hop`?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    while (n < 4) {
        printf("hop ");
        n = n + 2;
    }
    printf("\n");
    return 0;
}`,
      opts: [
        ['2', ['Yes! `n` goes 0, 2, and stops at 4.', ''], 1],
        ['4', ['It would be 4 if `n` grew by 1. Here it grows by 2.', '']],
        ['3', ['When `n` is 4, the question `4 < 4` says no.', '']]
      ]
    },
    brk: {
      task: ['Delete all of line 9 (`laps = laps - 1;`) and press Run. Don\'t worry, I\'ll stop it for you.', ''],
      edit: ['        laps = laps - 1;\n', ''], want: 'endless',
      after: ['An endless loop! Every programmer has made one. Ask yourself: what changes on each lap?', '']
    },
    fix: {
      task: ['It should count `1 2 3`, but nothing is printed at all.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int n = 1;

    while (n > 3) {
        printf("%d ", n);
        n = n + 1;
    }
    printf("\n");
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int n = 1;

    while (n <= 3) {
        printf("%d ", n);
        n = n + 1;
    }
    printf("\n");
    return 0;
}`,
      out: '1 2 3 \n',
      hints: [['Read line 7 aloud with `n` as 1. Is it true?', ''], ['We want to go on while `n` is 3 or smaller.', '']]
    },
    make: {
      task: ['Read a number and count down to 1, one number per line. Then print `Go!`', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) != 1) {
        return 0;
    }

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) != 1) {
        return 0;
    }
    while (n > 0) {
        printf("%d\n", n);
        n = n - 1;
    }
    printf("Go!\n");
    return 0;
}`,
      tests: [{ in: '3\n', out: '3\n2\n1\nGo!\n' }, { in: '1\n', out: '1\nGo!\n' }],
      hints: [['Go on while `n > 0`.', ''], ['Inside: print `n`, then make it smaller. `Go!` comes after the closing brace.', '']]
    },
    real: ['On your own computer nobody stops an endless loop for you. Press **Ctrl + C** in the terminal and it ends.', '']
  }, {
    id: '4.2', t: ['The tidy loop', ''],
    say: ['`for` packs start, question and step into one neat line. So tidy!', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int total = 0;

    for (int day = 1; day <= 4; day++) {
        total = total + day;
        printf("day %d: %d berries\n", day, total);
    }
    return 0;
}`,
      notes: {
        5: ['We start with no berries.', ''],
        7: ['Three parts: start at 1; go on while `day <= 4`; add one after each lap. `day++` means `day = day + 1`.', ''],
        8: ['Each day I find as many berries as the day number.', ''],
        9: ['Print today\'s basket.', ''],
        11: ['`day` was 5, so we stopped. The den `day` is gone now too.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    for (int i = 0; i < 3; i++) {
        printf("%d", i);
    }
    printf("\n");
    return 0;
}`,
      opts: [
        ['012', ['Yes! Starting at 0 and stopping before 3 gives three laps.', ''], 1],
        ['123', ['We start at 0, and in C we often do.', '']],
        ['0123', ['`3 < 3` is not true, so 3 never gets printed.', '']]
      ]
    },
    brk: {
      task: ['On line 7, put a `;` right after the `)` at the end, before `{`. Press Run.', ''],
      edit: ['day++) {', 'day++); {'], want: 'undeclared',
      after: ['That tiny `;` ended the loop early. The braces came too late, and `day` was already gone.', '']
    },
    fix: {
      task: ['It should print 5 stars, but we get 6.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    for (int i = 0; i <= 5; i++) {
        printf("*");
    }
    printf("\n");
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    for (int i = 0; i < 5; i++) {
        printf("*");
    }
    printf("\n");
    return 0;
}`,
      out: '*****\n',
      hints: [['Count the laps on your fingers: 0, 1, 2 ...', ''], ['`<=` lets one more lap in than `<`.', '']]
    },
    make: {
      task: ['Read a number and print a fox tail that long, with a `*` at the tip. For 5, print `~~~~~*`.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int length = 0;

    if (scanf("%d", &length) != 1) {
        return 0;
    }

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int length = 0;

    if (scanf("%d", &length) != 1) {
        return 0;
    }
    for (int i = 0; i < length; i++) {
        printf("~");
    }
    printf("*\n");
    return 0;
}`,
      tests: [{ in: '5\n', out: '~~~~~*\n' }, { in: '0\n', out: '*\n' }, { in: '12\n', out: '~~~~~~~~~~~~*\n' }],
      hints: [['The loop prints one `~` each lap.', ''], ['Print `*\\n` once, after the loop.', '']]
    },
    real: ['`break` leaves a loop at once. `continue` skips to the next lap. A loop can live inside another loop too, which is how you draw rows and columns.', '']
  }],
  quiz: [
    { q: ['How many laps does `for (int i = 1; i <= 10; i++)` run?', ''], opts: [['10', ['Yes, from 1 to 10.', ''], 1], ['9', ['That would be `i < 10`.', '']], ['11', ['That would be from 0 to 10.', '']]] },
    { q: ['What makes a loop endless?', ''], opts: [[['The question never becomes "no"', ''], ['Exactly.', ''], 1], [['There are too many laps', ''], ['Even a million laps come to an end.', '']], [['`printf` is inside', ''], ['Printing is fine inside a loop.', '']]] },
    { q: ['What does this print?', ''], code: c`#include <stdio.h>

int main(void)
{
    int s = 0;

    for (int i = 1; i <= 3; i++) {
        s = s + i;
    }
    printf("%d\n", s);
    return 0;
}`, opts: [['6', ['Right: 1 + 2 + 3.', ''], 1], ['3', ['`s` keeps growing. It doesn\'t just hold the last `i`.', '']], ['123', ['The numbers are added, not written side by side.', '']]] },
    { q: ['Tap the line with the mistake. It should print 3, 2, 1.', ''], code: c`#include <stdio.h>

int main(void)
{
    int n = 3;
    while (n > 0) {
        printf("%d\n", n);
        n = n + 1;
    }
    return 0;
}`, line: 8, reply: ['`n` grows, so it never reaches 0. Line 8 should be `n - 1`.', ''] }
  ]
});
})();
