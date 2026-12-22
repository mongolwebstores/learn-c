/* Rooms 0 to 4. The code is C++, the way a first course writes it.
   tools/check-lessons.mjs and tools/clang-check.mjs run every program here. */
(function () {
'use strict';
const c = String.raw;
const ROOMS = window.ROOMS = [];

/* ---------------------------------------------------------------- 0 */
ROOMS.push({
  id: 0, name: ['The Grass'], topic: ['Your first program'],
  lessons: [{
    id: '0.1', t: ['Say hello'],
    say: ['Every program starts at a door called `main`. Let\'s knock!'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    cout << "Hello, hill!" << endl;
    return 0;
}`,
      notes: {
        1: ['Bring in the tools for printing and reading. The box is called `iostream`.'],
        2: ['This lets us write `cout` for short. Without it, the full name is `std::cout`.'],
        4: ['The front door. The computer always starts here.'],
        6: ['Print the words between the quotes. `<<` sends them to `cout`, the screen. `endl` means "go to a new line".'],
        7: ['Tell the computer that all went well. Zero means "no problems".']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    cout << "fox ";
    cout << "den" << endl;
    return 0;
}`,
      opts: [
        ['fox den', ['Yes! There is no `endl` after "fox ", so both stay on one line.'], 1],
        [['fox, then den on a new line'], ['Two `cout` lines feel like two lines of text. But only `endl` starts a new line.']],
        [['Only den'], ['Both lines run, from top to bottom. Nothing is skipped.']]
      ]
    },
    brk: {
      task: ['Let\'s break it on purpose! Delete the `;` at the end of line 6, then press Run.'],
      edit: ['hill!" << endl;', 'hill!" << endl'], want: 'missing_semi',
      after: ['You just read your first error message. The `;` is the full stop of C++. That skill will help you every single day.']
    },
    fix: {
      task: ['This one won\'t start. Find the small mistake.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    cout << "Good night, moon! << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    cout << "Good night, moon!" << endl;
    return 0;
}`,
      err: 'open_string', out: 'Good night, moon!\n',
      hints: [['Look at line 6. Count the quotes.'], ['Text needs a `"` at the start and at the end.']]
    },
    make: {
      task: ['Print your name on one line and your favourite animal on the next line.'],
      code: c`#include <iostream>
using namespace std;

int main()
{

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    cout << "Nomin" << endl;
    cout << "fox" << endl;
    return 0;
}`,
      lines: 2,
      hints: [['Use `cout` two times.'], ['Each line should end with `<< endl;`.']]
    },
    real: ['The site runs your code step by step so you can watch. On a computer, a **compiler** first turns the whole file into a program, and then you run it.']
  }],
  quiz: [
    { q: ['Where does a C++ program start?'], opts: [['`main`', ['Yes, always at `main`.'], 1], ['`#include`', ['That line brings tools. It doesn\'t start anything.']], [['The first `cout`'], ['It runs only because it is inside `main`.']]] },
    { q: ['What does `endl` do?'], opts: [[['Starts a new line'], ['Right!'], 1], [['Prints the word endl'], ['It has no quotes around it, so it isn\'t text.']], [['Ends the program'], ['That job belongs to `return` in `main`.']]] },
    { q: ['Tap the line with the mistake.'], code: c`#include <iostream>
using namespace std;

int main()
{
    cout << "Hi!" << endl
    return 0;
}`, line: 6, reply: ['Line 6 has no `;` at the end.'] }
  ]
});

/* ---------------------------------------------------------------- 1 */
ROOMS.push({
  id: 1, name: ['Named Dens'], topic: ['Variables and types'],
  lessons: [{
    id: '1.1', t: ['A den with a name'],
    say: ['I keep things in dens. If I write a name on the door, I can find them again!'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int berries = 3;

    cout << "I have " << berries << " berries" << endl;
    berries = berries + 2;
    cout << "Now I have " << berries << endl;
    return 0;
}`,
      notes: {
        6: ['Make a den for a whole number (`int`). Call it `berries`. Put 3 inside.'],
        8: ['`<<` puts things on the screen one after another: the first text, the number in `berries`, then the rest.'],
        9: ['Look inside, add 2, and put the answer back. In C++, `=` means "put into".'],
        10: ['The den holds a new number now. The old one is gone.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int a = 5;
    int b = a;

    a = 9;
    cout << b << endl;
    return 0;
}`,
      opts: [
        ['5', ['Yes! `b` got a copy of the 5. Later changes to `a` don\'t reach it.'], 1],
        ['9', ['It looks like `b` follows `a`. But `=` copies once, at that moment.']],
        ['14', ['Nothing is added here. Each `=` puts one value into one den.']]
      ]
    },
    brk: {
      task: ['On line 8, change the `berries` that has no quotes to `berry`. Then press Run.'],
      edit: ['<< berries << " b', '<< berry << " b'], want: 'undeclared',
      after: ['C++ only knows the exact names you gave. One different letter is a different den.']
    },
    fix: {
      task: ['Amper is 4 years old, but this program refuses to say so.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    age = 4;
    cout << "Amper is " << age << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int age = 4;
    cout << "Amper is " << age << endl;
    return 0;
}`,
      err: 'undeclared', out: 'Amper is 4\n',
      hints: [['Has anyone made a den called `age` yet?'], ['A new den needs its type in front of the name.']]
    },
    make: {
      task: ['Make a den `apples` with 6 and a den `pears` with 4. Print their sum, and nothing else.'],
      code: c`#include <iostream>
using namespace std;

int main()
{

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int apples = 6;
    int pears = 4;

    cout << apples + pears << endl;
    return 0;
}`,
      tests: [{ in: '', out: '10\n' }], must: ['apples', 'pears'],
      hints: [['Start with `int apples = 6;`'], ['You can add right there: `cout << apples + pears << endl;`']]
    },
    real: ['One den is one **byte**. An `int` usually takes four bytes in a row. The numbers on the doors start at 1000 here to keep them short. Real ones are much longer and change every time.']
  }, {
    id: '1.2', t: ['Different things, different dens'],
    say: ['A berry and a blanket don\'t fit in the same box. Numbers and letters need the right den too.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int age = 0;
    double height = 41.5;
    char first = 'A';

    cout << "How old are you? ";
    cin >> age;
    cout << age << " years, " << height << " cm, " << first << endl;
    return 0;
}`,
      notes: {
        6: ['`int` holds whole numbers.'],
        7: ['`double` holds numbers with a decimal point. It is a bigger den: 8 bytes.'],
        8: ['`char` holds one letter, in single quotes. It is the smallest den: 1 byte.'],
        10: ['Ask the question first.'],
        11: ['`cin` waits until you type a number and press Enter. `>>` carries it into the den `age`.'],
        12: ['`cout` sees the type of each den by itself and prints it the right way.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int cookies = 3.9;

    cout << cookies << endl;
    return 0;
}`,
      opts: [
        ['3', ['Yes! An `int` den has no room for the .9, so C++ cuts it off.'], 1],
        ['4', ['Rounding feels natural. But C++ doesn\'t round here, it cuts.']],
        ['3.9', ['The den is an `int`, so the decimal part can\'t get in.']]
      ]
    },
    brk: {
      task: ['On line 11, turn the arrows around: `cin << age;`. Then press Run.'],
      edit: ['cin >> age', 'cin << age'], want: 'arrows',
      after: ['The arrows show the way. `cin >> age` goes from the keyboard into the den. `cout << age` goes from the den to the screen.']
    },
    fix: {
      task: ['This should print `Price: 2.5`, but we get 2. Something about the den is wrong.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int price = 2.5;

    cout << "Price: " << price << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    double price = 2.5;

    cout << "Price: " << price << endl;
    return 0;
}`,
      out: 'Price: 2.5\n',
      hints: [['Can 2.5 fit in an `int` den?'], ['Which type holds a decimal point?']]
    },
    make: {
      task: ['Ask for a number and print the double of it. If someone types 7, print `14`.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    cin >> n;
    cout << n * 2 << endl;
    return 0;
}`,
      tests: [{ in: '7\n', out: '14\n' }, { in: '50\n', out: '100\n' }], must: ['cin'],
      hints: [['Read with `cin >> n;`.'], ['Print `n * 2`. Don\'t print a question, only the answer.']]
    },
    real: ['The sizes are what most computers use today. C++ only promises that a `char` is one byte. You can ask your own computer with `sizeof`.']
  }],
  quiz: [
    { q: ['Which type is best for 36.6?'], opts: [['`double`', ['Yes, it keeps the decimal part.'], 1], ['`int`', ['You would lose the .6.']], ['`char`', ['That one holds a single letter.']]] },
    { q: ['What does `=` mean in C++?'], opts: [[['Put the right side into the left'], ['Exactly.'], 1], [['Both sides are always equal'], ['That is maths. In C++ it is an action that happens once.']], [['Ask if they are equal'], ['That one is `==`, with two signs.']]] },
    { q: ['What does this print?'], code: c`#include <iostream>
using namespace std;

int main()
{
    int x = 4;

    x = x + x;
    x = x - 1;
    cout << x << endl;
    return 0;
}`, opts: [['7', ['Right: 4 becomes 8, then 7.'], 1], ['3', ['You missed the line that doubles it.']], ['8', ['Almost! One more line runs before the print.']]] },
    { q: ['Tap the line with the mistake.'], code: c`#include <iostream>
using namespace std;

int main()
{
    char letter = 'B';
    int count = 0;
    cin << count;
    cout << letter << count << endl;
    return 0;
}`, line: 8, reply: ['The arrows on line 8 point the wrong way. It should be `cin >> count;`.'] }
  ]
});

/* ---------------------------------------------------------------- 2 */
ROOMS.push({
  id: 2, name: ['The Berry Table'], topic: ['Maths in C++'],
  lessons: [{
    id: '2.1', t: ['Sharing berries'],
    say: ['Seven berries, two foxes. How many each? C++ has a funny answer.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int berries = 7;
    int foxes = 2;

    int each = berries / foxes;
    int left = berries % foxes;
    double exact = (double)berries / foxes;

    cout << "each " << each << ", left " << left << endl;
    cout << "exact " << exact << endl;
    return 0;
}`,
      notes: {
        6: ['Seven berries on the table.'],
        7: ['Two hungry foxes.'],
        9: ['Two `int`s give an `int`. 7 / 2 is 3, and the rest is dropped.'],
        10: ['`%` gives what is left over: 1 berry for the bird.'],
        11: ['`(double)` says "treat this as a decimal number first". Now nothing is lost.'],
        13: ['Whole berries.'], 14: ['The exact share.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    double half = 1 / 2;

    cout << half << endl;
    return 0;
}`,
      opts: [
        ['0', ['Yes! 1 / 2 is worked out first, with whole numbers: 0. The `double` arrives too late.'], 1],
        ['0.5', ['That\'s what everyone expects! But both 1 and 2 are whole numbers, so the division is too. Write `1.0 / 2`.']],
        ['1', ['C++ cuts down to 0 here. It doesn\'t round up.']]
      ]
    },
    brk: {
      task: ['On line 7, change 2 to 0. Then press Run. Can you share with nobody?'],
      edit: ['foxes = 2', 'foxes = 0'], want: 'div_zero',
      after: ['Dividing a whole number by zero is never allowed. Good programs check for it first.']
    },
    fix: {
      task: ['The average of 4 and 5 should be `4.5`, but we get 4.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int a = 4;
    int b = 5;
    double average = (a + b) / 2;

    cout << average << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int a = 4;
    int b = 5;
    double average = (a + b) / 2.0;

    cout << average << endl;
    return 0;
}`,
      out: '4.5\n',
      hints: [['Which numbers on line 8 are whole numbers?'], ['Make just one of them a decimal number.']]
    },
    make: {
      task: ['Read a number of minutes and print it as hours and minutes. For 135, print `2 h 15 min`.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int total = 0;

    cin >> total;

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int total = 0;

    cin >> total;
    cout << total / 60 << " h " << total % 60 << " min" << endl;
    return 0;
}`,
      tests: [{ in: '135\n', out: '2 h 15 min\n' }, { in: '59\n', out: '0 h 59 min\n' }],
      hints: [['One hour is 60 minutes. Which sign gives whole hours?'], ['`total / 60` and `total % 60`.']]
    },
    real: ['An `int` can\'t grow forever. On most computers it stops at about 2 billion. Going past that is **undefined behaviour**: C++ makes no promise about what happens.']
  }],
  quiz: [
    { q: ['What is `17 % 5`?'], opts: [['2', ['Yes. 5 fits three times, and 2 are left.'], 1], ['3', ['That is `17 / 5`.']], ['3.4', ['`%` always gives a whole number.']]] },
    { q: ['How can you tell that `n` is even?'], opts: [['`n % 2 == 0`', ['Right! Nothing is left over.'], 1], ['`n / 2 == 0`', ['That is true only for small numbers such as 0 and 1.']], ['`n % 2 == 1`', ['That finds odd numbers bigger than zero.']]] },
    { q: ['Which one gives 2.5?'], opts: [['`5 / 2.0`', ['Yes, one decimal number is enough.'], 1], ['`5 / 2`', ['Two whole numbers give 2.']], ['`5 % 2`', ['That is the remainder: 1.']]] }
  ]
});

/* ---------------------------------------------------------------- 3 */
ROOMS.push({
  id: 3, name: ['The Fork'], topic: ['Making choices'],
  lessons: [{
    id: '3.1', t: ['Which tunnel?'],
    say: ['The tunnel splits here. I ask a yes-or-no question, and then I pick a side.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int cold = -12;

    if (cold < -20) {
        cout << "Stay in the den!" << endl;
    } else if (cold < 0) {
        cout << "Take a scarf." << endl;
    } else {
        cout << "Go and play!" << endl;
    }
    return 0;
}`,
      notes: {
        6: ['It is -12 degrees outside.'],
        8: ['Is -12 smaller than -20? No. So we skip these braces.'],
        9: ['Only for very cold days.'],
        10: ['Is -12 smaller than 0? Yes! We go in here, and the rest is skipped.'],
        11: ['This is the side we picked.'],
        13: ['This runs when every question above said no.']
      }
    },
    guess: {
      q: ['The fox has 3 berries. What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int berries = 3;

    if (berries > 1) {
        cout << "snack ";
    }
    if (berries > 2) {
        cout << "feast ";
    }
    cout << "nap" << endl;
    return 0;
}`,
      opts: [
        ['snack feast nap', ['Yes! These are two separate questions, and both say yes.'], 1],
        ['snack nap', ['That would happen with `else if`. Here each `if` asks on its own.']],
        ['nap', ['3 is bigger than 1 and bigger than 2, so both blocks run.']]
      ]
    },
    brk: {
      task: ['On line 10, change `cold < 0` to `cold = 0`. Press Run and watch what gets printed.'],
      edit: ['cold < 0', 'cold = 0'], want: 'assign_in_cond', wantOut: 'Go and play!\n',
      after: ['No error, but the wrong answer! One `=` puts a value in. Two `==` ask a question. The note on the page is a **warning**. Always read those.']
    },
    fix: {
      task: ['The door opens only for the secret number 7. Right now this program won\'t even start.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int secret = 7;

    if (secret == 7 {
        cout << "Open!" << endl;
    } else {
        cout << "Closed." << endl;
    }
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int secret = 7;

    if (secret == 7) {
        cout << "Open!" << endl;
    } else {
        cout << "Closed." << endl;
    }
    return 0;
}`,
      err: 'missing_paren', out: 'Open!\n',
      hints: [['Look at the round brackets on line 8.'], ['Every `(` needs a friend `)`.']]
    },
    make: {
      task: ['Read a number. Print `even` if it is even and `odd` if it is odd.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    cin >> n;

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    cin >> n;
    if (n % 2 == 0) {
        cout << "even" << endl;
    } else {
        cout << "odd" << endl;
    }
    return 0;
}`,
      tests: [{ in: '8\n', out: 'even\n' }, { in: '13\n', out: 'odd\n' }, { in: '-3\n', out: 'odd\n' }],
      hints: [['Remember `%`? It gives what is left over.'], ['`if (n % 2 == 0)` means "nothing is left over".']]
    },
    real: ['In C++, zero means "no" and every other number means "yes". You can join questions: `&&` is "and", `||` is "or", `!` is "not". For many fixed choices there is also `switch`.']
  }],
  quiz: [
    { q: ['Which one asks "is `a` equal to 5?"'], opts: [['`a == 5`', ['Yes, two signs ask.'], 1], ['`a = 5`', ['That puts 5 into `a`.']], ['`a := 5`', ['Not a C++ sign.']]] },
    { q: ['`age` is 12. Which one is true?'], opts: [['`age > 10 && age < 15`', ['Yes, both parts are true.'], 1], ['`age > 12`', ['12 is not bigger than itself.']], ['`age < 10 || age > 15`', ['Neither part is true.']]] },
    { q: ['What does this print?'], code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 5;

    if (n > 3) {
        cout << "A";
    } else if (n > 1) {
        cout << "B";
    } else {
        cout << "C";
    }
    cout << endl;
    return 0;
}`, opts: [['A', ['Right, the first yes wins.'], 1], ['AB', ['After the first yes, the `else if` is skipped.']], ['B', ['5 is bigger than 3, so we never ask the second question.']]] }
  ]
});

/* ---------------------------------------------------------------- 4 */
ROOMS.push({
  id: 4, name: ['The Round Path'], topic: ['Loops'],
  lessons: [{
    id: '4.1', t: ['Around and around'],
    say: ['I love running in circles! But I need a reason to stop.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int laps = 3;

    while (laps > 0) {
        cout << laps << " to go" << endl;
        laps = laps - 1;
    }
    cout << "Phew!" << endl;
    return 0;
}`,
      notes: {
        6: ['Three laps to run.'],
        8: ['Before every lap we ask: is `laps` still bigger than 0?'],
        9: ['Say how many are left.'],
        10: ['One lap less. This line is what lets the loop end.'],
        12: ['The answer was no, so we walk on.']
      }
    },
    guess: {
      q: ['How many times will it print `hop`?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    while (n < 4) {
        cout << "hop ";
        n = n + 2;
    }
    cout << endl;
    return 0;
}`,
      opts: [
        ['2', ['Yes! `n` goes 0, 2, and stops at 4.'], 1],
        ['4', ['It would be 4 if `n` grew by 1. Here it grows by 2.']],
        ['3', ['When `n` is 4, the question `4 < 4` says no.']]
      ]
    },
    brk: {
      task: ['Delete all of line 10 (`laps = laps - 1;`) and press Run. Don\'t worry, I\'ll stop it for you.'],
      edit: ['        laps = laps - 1;\n', ''], want: 'endless',
      after: ['An endless loop! Every programmer has made one. Ask yourself: what changes on each lap?']
    },
    fix: {
      task: ['It should count `1 2 3`, but nothing is printed at all.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 1;

    while (n > 3) {
        cout << n << " ";
        n = n + 1;
    }
    cout << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int n = 1;

    while (n <= 3) {
        cout << n << " ";
        n = n + 1;
    }
    cout << endl;
    return 0;
}`,
      out: '1 2 3 \n',
      hints: [['Read line 8 aloud with `n` as 1. Is it true?'], ['We want to go on while `n` is 3 or smaller.']]
    },
    make: {
      task: ['Read a number and count down to 1, one number per line. Then print `Go!`'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    cin >> n;

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int n = 0;

    cin >> n;
    while (n > 0) {
        cout << n << endl;
        n = n - 1;
    }
    cout << "Go!" << endl;
    return 0;
}`,
      tests: [{ in: '3\n', out: '3\n2\n1\nGo!\n' }, { in: '1\n', out: '1\nGo!\n' }],
      hints: [['Go on while `n > 0`.'], ['Inside: print `n`, then make it smaller. `Go!` comes after the closing brace.']]
    },
    real: ['On your own computer nobody stops an endless loop for you. Press **Ctrl + C** in the terminal and it ends.']
  }, {
    id: '4.2', t: ['The tidy loop'],
    say: ['`for` packs start, question and step into one neat line. So tidy!'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int total = 0;

    for (int day = 1; day <= 4; day++) {
        total = total + day;
        cout << "day " << day << ": " << total << " berries" << endl;
    }
    return 0;
}`,
      notes: {
        6: ['We start with no berries.'],
        8: ['Three parts: start at 1; go on while `day <= 4`; add one after each lap. `day++` means `day = day + 1`.'],
        9: ['Each day I find as many berries as the day number.'],
        10: ['Print today\'s basket.'],
        12: ['`day` was 5, so we stopped. The den `day` is gone now too.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    for (int i = 0; i < 3; i++) {
        cout << i;
    }
    cout << endl;
    return 0;
}`,
      opts: [
        ['012', ['Yes! Starting at 0 and stopping before 3 gives three laps.'], 1],
        ['123', ['We start at 0, and in C++ we often do.']],
        ['0123', ['`3 < 3` is not true, so 3 never gets printed.']]
      ]
    },
    brk: {
      task: ['On line 8, put a `;` right after the `)` at the end, before `{`. Press Run.'],
      edit: ['day++) {', 'day++); {'], want: 'undeclared',
      after: ['That tiny `;` ended the loop early. The braces came too late, and `day` was already gone.']
    },
    fix: {
      task: ['It should print 5 stars, but we get 6.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    for (int i = 0; i <= 5; i++) {
        cout << "*";
    }
    cout << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    for (int i = 0; i < 5; i++) {
        cout << "*";
    }
    cout << endl;
    return 0;
}`,
      out: '*****\n',
      hints: [['Count the laps on your fingers: 0, 1, 2 ...'], ['`<=` lets one more lap in than `<`.']]
    },
    make: {
      task: ['Read a number and print a fox tail that long, with a `*` at the tip. For 5, print `~~~~~*`.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int length = 0;

    cin >> length;

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int length = 0;

    cin >> length;
    for (int i = 0; i < length; i++) {
        cout << "~";
    }
    cout << "*" << endl;
    return 0;
}`,
      tests: [{ in: '5\n', out: '~~~~~*\n' }, { in: '0\n', out: '*\n' }, { in: '12\n', out: '~~~~~~~~~~~~*\n' }],
      hints: [['The loop prints one `~` each lap.'], ['Print `*` and `endl` once, after the loop.']]
    },
    real: ['`break` leaves a loop at once. `continue` skips to the next lap. A loop can live inside another loop too, which is how you draw rows and columns.']
  }],
  quiz: [
    { q: ['How many laps does `for (int i = 1; i <= 10; i++)` run?'], opts: [['10', ['Yes, from 1 to 10.'], 1], ['9', ['That would be `i < 10`.']], ['11', ['That would be from 0 to 10.']]] },
    { q: ['What makes a loop endless?'], opts: [[['The question never becomes "no"'], ['Exactly.'], 1], [['There are too many laps'], ['Even a million laps come to an end.']], [['`cout` is inside'], ['Printing is fine inside a loop.']]] },
    { q: ['What does this print?'], code: c`#include <iostream>
using namespace std;

int main()
{
    int s = 0;

    for (int i = 1; i <= 3; i++) {
        s = s + i;
    }
    cout << s << endl;
    return 0;
}`, opts: [['6', ['Right: 1 + 2 + 3.'], 1], ['3', ['`s` keeps growing. It doesn\'t just hold the last `i`.']], ['123', ['The numbers are added, not written side by side.']]] },
    { q: ['Tap the line with the mistake. It should print 3, 2, 1.'], code: c`#include <iostream>
using namespace std;

int main()
{
    int n = 3;
    while (n > 0) {
        cout << n << endl;
        n = n + 1;
    }
    return 0;
}`, line: 9, reply: ['`n` grows, so it never reaches 0. Line 9 should be `n - 1`.'] }
  ]
});
})();
