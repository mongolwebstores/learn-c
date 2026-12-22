/* Rooms 5 to 10. */
(function () {
'use strict';
const c = String.raw, ROOMS = window.ROOMS;

/* ---------------------------------------------------------------- 5 */
ROOMS.push({
  id: 5, name: ['Side Tunnels'], topic: ['Functions'],
  lessons: [{
    id: '5.1', t: ['Down and back again'],
    say: ['A function is a side tunnel. I go in with copies, do one job, and come back with an answer.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int add(int a, int b)
{
    int sum = a + b;
    return sum;
}

int main()
{
    int red = 4;
    int blue = 5;

    int all = add(red, blue);
    cout << all << " berries" << endl;
    return 0;
}`,
      notes: {
        4: ['A tunnel called `add`. It needs two whole numbers and brings one back.'],
        6: ['We are inside `add` now. `a` and `b` are new dens with copies in them.'],
        7: ['Carry the answer back up. The dens of `add` disappear.'],
        12: ['`main` still comes first, even if it is written lower down.'],
        13: ['Two dens in `main`, ready to go.'],
        15: ['Go into the tunnel with copies of 4 and 5. Watch a new room open.'],
        16: ['The answer is in `all`.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

void grow(int size)
{
    size = size + 10;
}

int main()
{
    int fox = 5;

    grow(fox);
    cout << fox << endl;
    return 0;
}`,
      opts: [
        ['5', ['Yes! `grow` changed its own copy. The den in `main` never felt it.'], 1],
        ['15', ['Almost everyone picks this. But the tunnel only gets a copy. In room 7 I\'ll show you how to change the real one!']],
        ['10', ['Nothing here is ever exactly 10 on its own.']]
      ]
    },
    brk: {
      task: ['On line 15, give the tunnel only one number: `add(red)`. Press Run.'],
      edit: ['add(red, blue)', 'add(red)'], want: 'arg_count',
      after: ['The first line of a function is a promise: what goes in and what comes out. C++ checks it for you.']
    },
    fix: {
      task: ['`twice` should give back 12, but it forgets to bring the answer.'],
      code: c`#include <iostream>
using namespace std;

int twice(int n)
{
    int answer = n * 2;
}

int main()
{
    cout << twice(6) << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int twice(int n)
{
    int answer = n * 2;
    return answer;
}

int main()
{
    cout << twice(6) << endl;
    return 0;
}`,
      err: 'no_return', out: '12\n',
      hints: [['The answer is ready on line 6. What happens to it next?'], ['A tunnel gives its answer with `return`.']]
    },
    make: {
      task: ['Write a function `biggest` that gets two whole numbers and returns the bigger one.'],
      code: c`#include <iostream>
using namespace std;

int biggest(int a, int b)
{

}

int main()
{
    int x = 0;
    int y = 0;

    cin >> x >> y;
    cout << biggest(x, y) << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int biggest(int a, int b)
{
    if (a > b) {
        return a;
    }
    return b;
}

int main()
{
    int x = 0;
    int y = 0;

    cin >> x >> y;
    cout << biggest(x, y) << endl;
    return 0;
}`,
      tests: [{ in: '3 9\n', out: '9\n' }, { in: '8 2\n', out: '8\n' }, { in: '-5 -7\n', out: '-5\n' }],
      hints: [['Ask: is `a` bigger than `b`?'], ['`return a;` leaves the tunnel at once, so no `else` is needed.']]
    },
    real: ['If a function is written below `main`, C++ needs its first line above, ending with `;`. This is called a **prototype**.']
  }],
  quiz: [
    { q: ['A function starts with `void f(int n)`. What does it get when you write `f(x)`?'], opts: [[['A copy of the value in `x`'], ['Yes, a copy.'], 1], [['The den `x` itself'], ['That happens only with `int &n` or with a pointer. See room 7.']], [['The name `x`'], ['The tunnel uses its own names.']]] },
    { q: ['What does `void` in front of a function name mean?'], opts: [[['It brings nothing back'], ['Right.'], 1], [['It is empty'], ['It can do plenty of work, it just returns no value.']], [['It never runs'], ['It runs whenever you call it.']]] },
    { q: ['What does this print?'], code: c`#include <iostream>
using namespace std;

int next(int n)
{
    return n + 1;
}

int main()
{
    cout << next(next(3)) << endl;
    return 0;
}`, opts: [['5', ['Right: the inner call gives 4, the outer one gives 5.'], 1], ['4', ['There are two calls.']], ['33', ['Numbers are added here, not written twice.']]] }
  ]
});

/* ---------------------------------------------------------------- 6 */
ROOMS.push({
  id: 6, name: ['The Long Row'], topic: ['Arrays and strings'],
  lessons: [{
    id: '6.1', t: ['Dens side by side'],
    say: ['Five dens in a row, one name for all of them. We count doors from zero!'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int nuts[4] = {5, 2, 8, 1};
    int total = 0;

    nuts[1] = 3;
    for (int i = 0; i < 4; i++) {
        total = total + nuts[i];
    }
    cout << "first " << nuts[0] << ", total " << total << endl;
    return 0;
}`,
      notes: {
        6: ['Four `int` dens side by side. Together they are called an **array**.'],
        7: ['An empty basket for the total.'],
        9: ['`nuts[1]` is the second door, because the first is `nuts[0]`.'],
        10: ['`i` is 0, 1, 2, 3. Those are exactly our four doors.'],
        11: ['Look behind door number `i` and add it.'],
        13: ['Done!']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int a[3] = {10, 20, 30};

    a[2] = a[0] + a[1];
    cout << a[2] << endl;
    return 0;
}`,
      opts: [
        ['30', ['Yes, 10 + 20. The old 30 was replaced by a new 30!'], 1],
        ['20', ['`a[2]` is the third den. Counting starts at zero.']],
        ['50', ['That would be `a[1] + a[2]`.']]
      ]
    },
    brk: {
      task: ['On line 10, change `i < 4` to `i <= 4`. Press Run and see what is behind a door that doesn\'t exist.'],
      edit: ['i < 4', 'i <= 4'], want: 'index_range',
      after: ['I stopped you here. A real C++ program often doesn\'t! It may print nonsense, crash, or look fine today and break tomorrow.']
    },
    fix: {
      task: ['We want the last nut pile, 9.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int piles[3] = {4, 6, 9};
    int last = 3;

    cout << piles[last] << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int piles[3] = {4, 6, 9};
    int last = 2;

    cout << piles[last] << endl;
    return 0;
}`,
      err: 'index_range', out: '9\n',
      hints: [['Say the door numbers aloud, starting from zero.'], ['Three dens are 0, 1 and 2.']]
    },
    make: {
      task: ['Read 5 numbers into an array and print the biggest one.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int n[5] = {0};

    for (int i = 0; i < 5; i++) {
        cin >> n[i];
    }

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int n[5] = {0};

    for (int i = 0; i < 5; i++) {
        cin >> n[i];
    }

    int best = n[0];
    for (int i = 1; i < 5; i++) {
        if (n[i] > best) {
            best = n[i];
        }
    }
    cout << best << endl;
    return 0;
}`,
      tests: [{ in: '3 8 1 9 4\n', out: '9\n' }, { in: '-5 -2 -9 -4 -7\n', out: '-2\n' }],
      hints: [['Start with `int best = n[0];`. Starting from 0 would fail when all numbers are negative.'], ['Walk along the row. When you find a bigger one, put it in `best`.']]
    },
    real: ['C++ doesn\'t remember how long an array is when you hand it to a function. That is why people send the length along with it.']
  }, {
    id: '6.2', t: ['Words are rows too'],
    say: ['A word is a row of letter dens. At the end sits a tiny guard: `\\0`.'],
    see: {
      code: c`#include <iostream>
#include <cstring>
using namespace std;

int main()
{
    char pet[] = "fox";

    cout << pet << " has " << strlen(pet) << " letters" << endl;
    pet[0] = 'b';
    cout << pet << endl;
    return 0;
}`,
      notes: {
        2: ['More tools: `cstring` helps with words.'],
        7: ['Three letters but four dens! The last one holds `\\0`, which means "the word ends here".'],
        9: ['`cout` prints letters until it meets `\\0`. `strlen` counts them, without the guard.'],
        10: ['Change just one den.'],
        11: ['The fox is in a box now!']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    char word[] = "sunny";

    word[3] = '\0';
    cout << word << endl;
    return 0;
}`,
      opts: [
        ['sun', ['Yes! `cout` stops at the first guard it meets.'], 1],
        ['sunny', ['The letters after it are still there, but `cout` never gets that far.']],
        ['sun0y', ['`\\0` is not the digit 0. It is the invisible end mark.']]
      ]
    },
    brk: {
      task: ['On line 10, change `\'b\'` to `"b"` with double quotes. Press Run.'],
      edit: ["'b'", '"b"'], want: 'type',
      after: ['`\'b\'` is one letter. `"b"` is a whole word with its own guard. They are different things in C++.']
    },
    fix: {
      task: ['We want to check if the password is `moon`, but it always says no.'],
      code: c`#include <iostream>
#include <cstring>
using namespace std;

int main()
{
    char word[] = "moon";

    if (strcmp(word, "moon")) {
        cout << "yes" << endl;
    } else {
        cout << "no" << endl;
    }
    return 0;
}`,
      sol: c`#include <iostream>
#include <cstring>
using namespace std;

int main()
{
    char word[] = "moon";

    if (strcmp(word, "moon") == 0) {
        cout << "yes" << endl;
    } else {
        cout << "no" << endl;
    }
    return 0;
}`,
      out: 'yes\n',
      hints: [['`strcmp` answers "how different are they?"'], ['No difference is 0. And 0 means "no" to `if`.']]
    },
    make: {
      task: ['Secret code! Read a word in small letters and move every letter one step ahead: `fox` becomes `gpy`. (No `z` this time.)'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    char word[20] = "";

    cin >> word;

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    char word[20] = "";

    cin >> word;
    for (int i = 0; word[i] != '\0'; i++) {
        word[i] = word[i] + 1;
    }
    cout << word << endl;
    return 0;
}`,
      tests: [{ in: 'fox\n', out: 'gpy\n' }, { in: 'hello\n', out: 'ifmmp\n' }],
      hints: [['Walk along the word until you meet `\'\\0\'`.'], ['Letters are numbers inside, so `word[i] + 1` is the next letter.']]
    },
    real: ['Letters such as é and ñ usually take two bytes each, so `strlen` counts them twice. That is why the code here sticks to plain English letters.']
  }],
  quiz: [
    { q: ['What is the last door number of `int a[10]`?'], opts: [['9', ['Yes, from 0 to 9.'], 1], ['10', ['There are ten doors, but we start at 0.']], ['11', ['Too far!']]] },
    { q: ['How many dens does `"cat"` need?'], opts: [['4', ['Yes, three letters and `\\0`.'], 1], ['3', ['Don\'t forget the guard at the end.']], ['5', ['One too many.']]] },
    { q: ['Tap the line that goes too far.'], code: c`#include <iostream>
using namespace std;

int main()
{
    int a[3] = {1, 2, 3};
    a[0] = 7;
    a[3] = 9;
    cout << a[1] << endl;
    return 0;
}`, line: 8, reply: ['`a[3]` would be a fourth door. This array has only 0, 1 and 2.'] }
  ]
});

/* ---------------------------------------------------------------- 7 */
ROOMS.push({
  id: 7, name: ['The Note Room'], topic: ['Pointers'],
  lessons: [{
    id: '7.1', t: ['The note'],
    say: ['I left my food in a den. I won\'t carry the food to you. I\'ll give you a note with the den number on it!'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int food = 5;
    int *note = &food;

    cout << "food is " << food << endl;
    *note = 8;
    cout << "food is now " << food << endl;
    return 0;
}`,
      notes: {
        6: ['A normal den. Look at the number on its door.'],
        7: ['`&food` means "the address of food". `int *note` is a den that holds such an address. This is a **pointer**. See the arrow?'],
        9: ['Food is still 5.'],
        10: ['`*note` means "go to the den on the note". So 8 goes into `food`, and nobody said its name!'],
        11: ['It really changed.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int a = 1;
    int b = 2;
    int *p = &a;

    p = &b;
    *p = 7;
    cout << a << " " << b << endl;
    return 0;
}`,
      opts: [
        ['1 7', ['Yes! `p = &b` rewrites the note. `*p = 7` goes to the new den.'], 1],
        ['7 2', ['That was the first note. Line 10 wrote a new address on it.']],
        ['7 7', ['A note leads to one den at a time.']]
      ]
    },
    brk: {
      task: ['On line 7, delete the `&`. Press Run. What is on the note now?'],
      edit: ['&food', 'food'], want: 'type',
      after: ['Without `&` you tried to write "5" on the note. But 5 is food, not an address.']
    },
    fix: {
      task: ['We want to give 10 to `coins` through the note, but the star is missing.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int coins = 0;
    int *p = &coins;

    p = 10;
    cout << coins << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int coins = 0;
    int *p = &coins;

    *p = 10;
    cout << coins << endl;
    return 0;
}`,
      err: 'type', out: '10\n',
      hints: [['Line 9 writes on the note itself. Do we want that?'], ['Say "go there" with a star.']]
    },
    make: {
      task: ['Make a pointer to `score` and use it to add 5. Don\'t change `score` by its name.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int score = 20;

    cout << score << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int score = 20;
    int *p = &score;

    *p = *p + 5;
    cout << score << endl;
    return 0;
}`,
      tests: [{ in: '', out: '25\n' }], must: ['&score', '*'],
      hints: [['First write the note: `int *p = &score;`'], ['`*p = *p + 5;` reads the den, adds 5 and writes it back.']]
    },
    real: ['The star has two jobs. In `int *note` it is part of the type. In `*note = 8` it means "go there". Same sign, two meanings. If that felt confusing, you were right to feel it.']
  }, {
    id: '7.2', t: ['A note to nowhere'],
    say: ['Some notes say "nowhere". That is fine, if you look before you run.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int treat = 3;
    int *note = NULL;

    if (note == NULL) {
        cout << "Nowhere to go." << endl;
    }
    note = &treat;
    if (note != NULL) {
        cout << "Found " << *note << "!" << endl;
    }
    return 0;
}`,
      notes: {
        6: ['A treat, waiting in its den.'],
        7: ['`NULL` means "this note leads nowhere".'],
        9: ['Look at the note first.'],
        10: ['Good thing we checked!'],
        12: ['Now a real address is written on it.'],
        13: ['Check again. This time it leads somewhere.'],
        14: ['Safe to go.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int a = 4;
    int *p = &a;
    int *q = p;

    p = NULL;
    cout << *q << endl;
    return 0;
}`,
      opts: [
        ['4', ['Yes! `q` has its own copy of the address. Only `p` was wiped.'], 1],
        [['An error'], ['Following `p` would be an error. But we follow `q`.']],
        ['0', ['Clearing a note doesn\'t empty the den.']]
      ]
    },
    brk: {
      task: ['On line 10, print `*note` without checking: change the line to `cout << *note << endl;`. Press Run.'],
      edit: ['cout << "Nowhere to go." << endl;', 'cout << *note << endl;'], want: 'null_deref',
      after: ['This is one of the most famous crashes in C++. You met it safely, here with me.']
    },
    fix: {
      task: ['The note was never written on. Point it to `star` before using it.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int star = 9;
    int *p;

    cout << *p << endl;
    cout << star << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int star = 9;
    int *p = &star;

    cout << *p << endl;
    cout << star << endl;
    return 0;
}`,
      err: 'uninit', out: '9\n9\n',
      hints: [['An empty note is not the same as `NULL`. It holds old rubbish.'], ['How do you write the address of `star`?']]
    },
    make: {
      task: ['Write `show`: if the pointer is `NULL`, print `nothing`. If not, print the number it leads to.'],
      code: c`#include <iostream>
using namespace std;

void show(int *p)
{

}

int main()
{
    int n = 6;

    show(&n);
    show(NULL);
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

void show(int *p)
{
    if (p == NULL) {
        cout << "nothing" << endl;
    } else {
        cout << *p << endl;
    }
}

int main()
{
    int n = 6;

    show(&n);
    show(NULL);
    return 0;
}`,
      tests: [{ in: '', out: '6\nnothing\n' }],
      hints: [['Check first, follow second.'], ['`if (p == NULL) { ... } else { ... }`', '`if (p == NULL) { ... } else { ... }`']]
    },
    real: ['On a real computer, following `NULL` is undefined behaviour. Most of the time the program is stopped with a message such as "Segmentation fault".']
  }, {
    id: '7.3', t: ['Swap two dens'],
    say: ['Remember `grow` in room 5? It changed only a copy. Now we send notes into the tunnel!'],
    see: {
      code: c`#include <iostream>
using namespace std;

void trade(int *a, int *b)
{
    int keep = *a;
    *a = *b;
    *b = keep;
}

int main()
{
    int left = 3;
    int right = 9;

    trade(&left, &right);
    cout << "left " << left << ", right " << right << endl;
    return 0;
}`,
      notes: {
        4: ['This tunnel asks for two notes, not two numbers.'],
        6: ['Go to the first den and keep a copy of what is there.'],
        7: ['Bring the second value into the first den.'],
        8: ['Put the kept value into the second den. Swapped!'],
        13: ['Two dens in `main`.'],
        14: ['The second one holds 9.'],
        16: ['Send the addresses with `&`. Watch the arrows go up into `main`.'],
        17: ['The real dens changed.']
      }
    },
    guess: {
      q: ['Somebody forgot `keep`. What will this print?'],
      code: c`#include <iostream>
using namespace std;

void trade(int *a, int *b)
{
    *a = *b;
    *b = *a;
}

int main()
{
    int x = 1;
    int y = 2;

    trade(&x, &y);
    cout << x << " " << y << endl;
    return 0;
}`,
      opts: [
        ['2 2', ['Yes! After the first line the 1 is gone for good.'], 1],
        ['2 1', ['To save the 1 you need a third den.']],
        ['1 2', ['The notes lead to the real `x` and `y`, so something does change.']]
      ]
    },
    brk: {
      task: ['On line 16, call it without the `&` signs: `trade(left, right)`. Press Run.'],
      edit: ['trade(&left, &right)', 'trade(left, right)'], want: 'type',
      after: ['The tunnel wanted notes and got plain numbers. C++ noticed it before anything could go wrong.']
    },
    fix: {
      task: ['`birthday` should make the fox one year older. It prints 4, but should print 5.'],
      code: c`#include <iostream>
using namespace std;

void birthday(int age)
{
    age = age + 1;
}

int main()
{
    int fox = 4;

    birthday(fox);
    cout << fox << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

void birthday(int *age)
{
    *age = *age + 1;
}

int main()
{
    int fox = 4;

    birthday(&fox);
    cout << fox << endl;
    return 0;
}`,
      out: '5\n',
      hints: [['The tunnel gets a copy. Send a note instead.'], ['Three places change: `int *age`, `*age = *age + 1` and `birthday(&fox)`.']]
    },
    make: {
      task: ['Write `split`: it gets a number of minutes and two notes. Put the hours in one den and the minutes in the other.'],
      code: c`#include <iostream>
using namespace std;

void split(int total, int *hours, int *minutes)
{

}

int main()
{
    int t = 0;
    int h = 0;
    int m = 0;

    cin >> t;
    split(t, &h, &m);
    cout << h << " h " << m << " min" << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

void split(int total, int *hours, int *minutes)
{
    *hours = total / 60;
    *minutes = total % 60;
}

int main()
{
    int t = 0;
    int h = 0;
    int m = 0;

    cin >> t;
    split(t, &h, &m);
    cout << h << " h " << m << " min" << endl;
    return 0;
}`,
      tests: [{ in: '125\n', out: '2 h 5 min\n' }, { in: '45\n', out: '0 h 45 min\n' }],
      hints: [['A function can return only one value, but it can fill many dens.'], ['`*hours = total / 60;` and the same idea for the minutes.']]
    },
    real: ['C++ has a shorter way too. With `void trade(int &a, int &b)` the tunnel gets the real dens under new names, and you simply call `trade(left, right)`. This is called a **reference**.']
  }, {
    id: '7.4', t: ['Walking along the row'],
    say: ['A note can walk! Add one, and it moves to the next den in the row.'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int row[3] = {4, 7, 2};
    int *p = row;

    cout << *p << " ";
    p = p + 1;
    cout << *p << " ";
    cout << *(row + 2) << endl;
    return 0;
}`,
      notes: {
        6: ['Three dens. Look at the door numbers: they go up by 4.'],
        7: ['The name of an array gives the address of its first den. No `&` needed.'],
        9: ['The note leads to 4.'],
        10: ['One step for `p` is one whole `int`, so the address grows by 4.'],
        11: ['Now it leads to 7.'],
        12: ['`*(row + 2)` is the very same thing as `row[2]`.']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    char word[] = "tiger";
    char *p = word;

    p = p + 2;
    cout << p << endl;
    return 0;
}`,
      opts: [
        ['ger', ['Yes! `cout` starts at the note and goes on to the guard. A nice Mongolian surprise.'], 1],
        ['g', ['`cout` keeps going until `\\0`. For one letter you would write `*p`.']],
        ['tiger', ['The note moved two dens ahead.']]
      ]
    },
    brk: {
      task: ['On line 10, take 5 steps: `p = p + 5;`. Press Run.'],
      edit: ['p = p + 1;', 'p = p + 5;'], want: 'out_of_bounds',
      after: ['The note walked out of the row. In real C++, even making a note that far away is not allowed.']
    },
    fix: {
      task: ['It should add up the whole row (13), but the note never moves.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int row[3] = {4, 7, 2};
    int *p = row;
    int sum = 0;

    for (int i = 0; i < 3; i++) {
        sum = sum + *p;
    }
    cout << sum << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int row[3] = {4, 7, 2};
    int *p = row;
    int sum = 0;

    for (int i = 0; i < 3; i++) {
        sum = sum + *p;
        p = p + 1;
    }
    cout << sum << endl;
    return 0;
}`,
      out: '13\n',
      hints: [['Step through it and watch the arrow.'], ['After reading, move the note one den ahead.']]
    },
    make: {
      task: ['Write `count`: it gets a word and returns how many letters `a` are in it.'],
      code: c`#include <iostream>
using namespace std;

int count(const char *p)
{
    int n = 0;

    return n;
}

int main()
{
    char word[30] = "";

    cin >> word;
    cout << count(word) << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int count(const char *p)
{
    int n = 0;

    while (*p != '\0') {
        if (*p == 'a') {
            n = n + 1;
        }
        p = p + 1;
    }
    return n;
}

int main()
{
    char word[30] = "";

    cin >> word;
    cout << count(word) << endl;
    return 0;
}`,
      tests: [{ in: 'banana\n', out: '3\n' }, { in: 'fox\n', out: '0\n' }],
      hints: [['Walk while `*p` is not the guard `\'\\0\'`.'], ['Two things on each lap: check the letter, then `p = p + 1;`.']]
    },
    real: ['An array is not a pointer. It is the row of dens itself. Its name just turns into the first address in most places.']
  }],
  quiz: [
    { q: ['What does `&x` give you?'], opts: [[['The address of `x`'], ['Yes. And look at my tail: `&`!'], 1], [['The value of `x`'], ['That is just `x`.']], [['A copy of `x`'], ['No copy is made. You get the door number.']]] },
    { q: ['`p` holds the address of `x`. How do you put 3 into `x`?'], opts: [['`*p = 3;`', ['Right, go there and write.'], 1], ['`p = 3;`', ['That writes on the note itself.']], ['`&p = 3;`', ['You can\'t change where a den is.']]] },
    { q: ['Follow the note. What does this print?'], code: c`#include <iostream>
using namespace std;

int main()
{
    int a = 2;
    int b = 5;
    int *p = &a;

    b = *p;
    a = 9;
    cout << b << " " << *p << endl;
    return 0;
}`, opts: [['2 9', ['Yes! `b` copied the 2 early. `*p` looks again and sees 9.'], 1], ['9 9', ['`b` got its value before `a` changed.']], ['2 2', ['`*p` always looks at what is in the den right now.']]] },
    { q: ['When should you check for `NULL`?'], opts: [[['Before you follow the note'], ['Always look before you run.'], 1], [['After you follow it'], ['Too late, the program may have stopped already.']], [['Never'], ['Then one day a note will surprise you.']]] }
  ]
});

/* ---------------------------------------------------------------- 8 */
ROOMS.push({
  id: 8, name: ['The Family Den'], topic: ['Structures'],
  lessons: [{
    id: '8.1', t: ['Things that belong together'],
    say: ['My name, my age and my tail belong together. So they share one family den!'],
    see: {
      code: c`#include <iostream>
using namespace std;

struct fox {
    char name[8];
    int age;
    double tail;
};

int main()
{
    fox amper = {"Amper", 4, 39.5};
    fox *p = &amper;

    amper.age = amper.age + 1;
    p->tail = 40.5;
    cout << amper.name << ", " << amper.age << ", " << amper.tail << " cm" << endl;
    return 0;
}`,
      notes: {
        4: ['A drawing of the family den. No den is made yet.'],
        12: ['Now a real one, with a name, an age and a tail inside.'],
        13: ['A note that leads to the whole family den.'],
        15: ['A dot opens one room: `amper.age`.'],
        16: ['From a note we use an arrow: `p->tail`. It means `(*p).tail`.'],
        17: ['Happy birthday to me!']
      }
    },
    guess: {
      q: ['What will this print?'],
      code: c`#include <iostream>
using namespace std;

struct den {
    int foxes;
    int beds;
};

int main()
{
    den a = {2, 3};
    den b = a;

    b.foxes = 6;
    cout << a.foxes << " " << b.beds << endl;
    return 0;
}`,
      opts: [
        ['2 3', ['Yes! `=` copies the whole family den, and then they live apart.'], 1],
        ['6 3', ['`b` is a copy. Changing it leaves `a` alone.']],
        ['2 0', ['Every room is copied, beds too.']]
      ]
    },
    brk: {
      task: ['On line 16, use a dot: `p.tail`. Press Run.'],
      edit: ['p->tail', 'p.tail'], want: 'use_arrow',
      after: ['Den: dot. Note: arrow. After a few days your fingers will know.']
    },
    fix: {
      task: ['Something small is missing after the drawing of the den.'],
      code: c`#include <iostream>
using namespace std;

struct berry {
    int size;
    char colour;
}

int main()
{
    berry b = {3, 'r'};

    cout << b.size << " " << b.colour << endl;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

struct berry {
    int size;
    char colour;
};

int main()
{
    berry b = {3, 'r'};

    cout << b.size << " " << b.colour << endl;
    return 0;
}`,
      err: 'two_types', out: '3 r\n',
      hints: [['Compare line 7 with the lesson.'], ['A `struct` drawing ends with `};`.']]
    },
    make: {
      task: ['Make a `struct point` with `int x` and `int y`. Read two numbers into one point and print them as `(3, 4)`.'],
      code: c`#include <iostream>
using namespace std;

int main()
{

    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

struct point {
    int x;
    int y;
};

int main()
{
    point p = {0, 0};

    cin >> p.x >> p.y;
    cout << "(" << p.x << ", " << p.y << ")" << endl;
    return 0;
}`,
      tests: [{ in: '3 4\n', out: '(3, 4)\n' }, { in: '-1 20\n', out: '(-1, 20)\n' }], must: ['struct point'],
      hints: [['Write the `struct` above `main`, and end it with `};`.'], ['`cin >> p.x >> p.y;` fills both rooms.']]
    },
    real: ['C++ may leave small gaps between the rooms, so that each value starts at a comfortable address. This is called **padding**. A `struct` can be bigger than its parts added together.']
  }],
  quiz: [
    { q: ['`f` is a `fox`. How do you reach its `age`?'], opts: [['`f.age`', ['Yes, a dot.'], 1], ['`f->age`', ['The arrow is for pointers.']], ['`age.f`', ['The family comes first, then the room.']]] },
    { q: ['`p->age` is short for what?'], opts: [['`(*p).age`', ['Right: go there, then open the room.'], 1], ['`*p.age`', ['Without brackets the dot happens first.']], ['`&p.age`', ['That asks for an address.']]] },
    { q: ['What do you need after the closing `}` of a `struct`?'], opts: [['`;`', ['Yes, always.'], 1], [['Nothing'], ['That is for functions.']], ['`,`', ['Commas go between values.']]] }
  ]
});

/* ---------------------------------------------------------------- 9 */
ROOMS.push({
  id: 9, name: ['The Digging Room'], topic: ['Borrowing memory'],
  lessons: [{
    id: '9.1', t: ['Dig, use, give back'],
    say: ['Sometimes I don\'t know how many dens I need until the guests arrive. So I dig new ones, and I give them back after!'],
    see: {
      code: c`#include <iostream>
using namespace std;

int main()
{
    int guests = 3;
    int *beds = new int[guests];

    for (int i = 0; i < guests; i++) {
        beds[i] = (i + 1) * 10;
    }
    cout << "last bed: " << beds[guests - 1] << endl;
    delete[] beds;
    beds = NULL;
    return 0;
}`,
      notes: {
        6: ['Three guests today. Tomorrow it could be thirty.'],
        7: ['`new` digs new dens far away and gives you a note to them. We ask for 3 `int`s in a row.'],
        9: ['The new dens work just like an array.'],
        10: ['New dens hold rubbish at first, so fill each one before you read it.'],
        12: ['Read the last one.'],
        13: ['Give the dens back. The note still has the old number on it, so be careful!'],
        14: ['Wipe the note clean. Now nobody follows it by mistake.']
      }
    },
    guess: {
      q: ['When this program ends, how many bytes were never given back?'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    char *a = new char[10];
    char *b = new char[5];

    delete[] a;
    a = b;
    cout << "done" << endl;
    return 0;
}`,
      opts: [
        [['5 bytes'], ['Yes. Nobody used `delete[]` on the second row. That is a **memory leak**.'], 1],
        [['0 bytes'], ['The first row was given back, but look for the second one.']],
        [['15 bytes'], ['The first 10 were given back.']]
      ]
    },
    brk: {
      task: ['Move into a den you already gave back: change line 14 to `beds[0] = 5;`. Press Run.'],
      edit: ['beds = NULL;', 'beds[0] = 5;'], want: 'use_after_free',
      after: ['Someone else may live there now! Real C++ often doesn\'t tell you, so set the note to `NULL` after `delete[]`.']
    },
    fix: {
      task: ['This program gives the same den back twice. Once is enough.'],
      code: c`#include <iostream>
using namespace std;

int main()
{
    int *p = new int;
    *p = 12;
    delete p;
    cout << *p << endl;
    delete p;
    return 0;
}`,
      sol: c`#include <iostream>
using namespace std;

int main()
{
    int *p = new int;
    *p = 12;
    cout << *p << endl;
    delete p;
    return 0;
}`,
      err: 'use_after_free', out: '12\n', noLeak: true,
      hints: [['Read, then give back. Which `delete` comes too early?'], ['Take out line 8.']]
    },
    make: {
      task: ['Read how many numbers will come, dig exactly that many dens, read the numbers and print them backwards with a space after each. Give the dens back.'],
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
    int *a = new int[n];
    for (int i = 0; i < n; i++) {
        cin >> a[i];
    }
    for (int i = n - 1; i >= 0; i--) {
        cout << a[i] << " ";
    }
    cout << endl;
    delete[] a;
    return 0;
}`,
      tests: [{ in: '3\n1 2 3\n', out: '3 2 1 \n' }, { in: '5\n9 8 7 6 5\n', out: '5 6 7 8 9 \n' }], must: ['new', 'delete'], noLeak: true,
      hints: [['Dig with `int *a = new int[n];`.'], ['Going back: `for (int i = n - 1; i >= 0; i--)`. At the end, `delete[] a;`.']]
    },
    real: ['They come in pairs: `new int` goes with `delete`, and `new int[5]` goes with `delete[]`. Mixing them up is a real bug, even when nothing seems wrong. In C and in older code you will see `malloc` and `free` for the same job.']
  }],
  quiz: [
    { q: ['What does `new int[5]` give you?'], opts: [[['The address of five new dens in a row'], ['Yes, so you keep it in a pointer.'], 1], [['The number 5'], ['The 5 only says how many dens you want.']], [['Five dens with zeros in them'], ['New dens hold rubbish until you fill them.']]] },
    { q: ['How many times do you `delete` each `new`?'], opts: [[['Exactly once'], ['Yes!'], 1], [['Never'], ['Then the memory leaks.']], [['Twice, to be safe'], ['The second one is a serious bug.']]] },
    { q: ['Tap the line that uses a den already given back.'], code: c`#include <iostream>
using namespace std;

int main()
{
    int *p = new int;
    *p = 3;
    delete p;
    cout << *p << endl;
    return 0;
}`, line: 9, reply: ['`delete` came on line 8, so line 9 must not follow `p` any more.'] }
  ]
});

/* ---------------------------------------------------------------- 10 */
ROOMS.push({
  id: 10, name: ['The Way Out'], topic: ['Files, and your own computer'],
  lessons: [{
    id: '10.1', t: ['Write it down'],
    say: ['When a program ends, all dens are emptied. A file remembers for you!'],
    see: {
      code: c`#include <iostream>
#include <fstream>
using namespace std;

int main()
{
    char line[40];
    ofstream out("diary.txt");

    if (!out) {
        return 1;
    }
    out << "Day " << 1 << ": snow!" << endl;
    out.close();

    ifstream in("diary.txt");
    if (!in) {
        return 1;
    }
    in.getline(line, 40);
    cout << line << endl;
    in.close();
    return 0;
}`,
      notes: {
        2: ['The toolbox for files is called `fstream`.'],
        7: ['Room for one line of text.'],
        8: ['`ofstream` opens a file for writing. The o means "out". An old file with this name is emptied!'],
        10: ['Opening can fail. `!out` asks "did it go wrong?"'],
        13: ['The same arrows as `cout`, but the words go into the file.'],
        14: ['Close it, so everything is really saved.'],
        16: ['`ifstream` opens it again for reading. The i means "in".'],
        17: ['Check again. Always.'],
        20: ['Read one whole line, and never more than fits into 40 dens.'],
        21: ['The diary remembered!'],
        22: ['Close the door behind you.']
      }
    },
    guess: {
      q: ['The same file is opened twice for writing. What will this print?'],
      code: c`#include <iostream>
#include <fstream>
using namespace std;

int main()
{
    char line[20];
    ofstream first("a.txt");
    first << "one" << endl;
    first.close();

    ofstream second("a.txt");
    second << "two" << endl;
    second.close();

    ifstream in("a.txt");
    while (in.getline(line, 20)) {
        cout << line << endl;
    }
    in.close();
    return 0;
}`,
      opts: [
        ['two', ['Yes, `ofstream` starts from an empty page. To add at the end, write `ofstream f("a.txt", ios::app);`.'], 1],
        ['one two', ['That would need `ios::app` the second time.']],
        ['one', ['Opening it again wiped the first page.']]
      ]
    },
    brk: {
      task: ['Delete all of line 2, `#include <fstream>`. Press Run.'],
      edit: ['#include <fstream>\n', ''], want: 'no_include',
      after: ['Files have their own toolbox. If C++ doesn\'t know a word you spelled right, look at your `#include` lines first.']
    },
    fix: {
      task: ['It should save `milk` and print it, but the file is opened the wrong way.'],
      code: c`#include <iostream>
#include <fstream>
using namespace std;

int main()
{
    char item[20];
    ifstream shop("list.txt");
    shop << "milk" << endl;
    shop.close();

    ifstream in("list.txt");
    in >> item;
    cout << item << endl;
    in.close();
    return 0;
}`,
      sol: c`#include <iostream>
#include <fstream>
using namespace std;

int main()
{
    char item[20];
    ofstream shop("list.txt");
    shop << "milk" << endl;
    shop.close();

    ifstream in("list.txt");
    in >> item;
    cout << item << endl;
    in.close();
    return 0;
}`,
      err: 'arrows', out: 'milk\n',
      hints: [['Line 9 writes into the file. Was it opened for writing?'], ['i is for in, o is for out.']]
    },
    make: {
      task: ['Write the numbers 1 to 5 into `n.txt`, one per line. Then open it for reading and print every line.'],
      code: c`#include <iostream>
#include <fstream>
using namespace std;

int main()
{
    char line[20];

    return 0;
}`,
      sol: c`#include <iostream>
#include <fstream>
using namespace std;

int main()
{
    char line[20];
    ofstream out("n.txt");

    for (int i = 1; i <= 5; i++) {
        out << i << endl;
    }
    out.close();

    ifstream in("n.txt");
    while (in.getline(line, 20)) {
        cout << line << endl;
    }
    in.close();
    return 0;
}`,
      tests: [{ in: '', out: '1\n2\n3\n4\n5\n' }], must: ['ofstream', 'ifstream'],
      hints: [['A `for` loop with `out << i << endl;` inside writes all five.'], ['`while (in.getline(line, 20))` reads until the end.']]
    },
    real: ['Here the files live only inside this page, and they vanish when the program ends. On your computer they stay in the folder.']
  }, {
    id: '10.2', guide: true, t: ['C++ on your own computer'],
    say: ['You know the whole hill now. Time to go outside!'],
    steps: [
      { t: ['Get a compiler'], b: ['A compiler turns your file into a program. If your class already uses a program for writing C++, use that one and skip this step.\n\n**Windows:** install MSYS2 from msys2.org, open "MSYS2 UCRT64" and type `pacman -S mingw-w64-ucrt-x86_64-gcc`.\n\n**Mac:** open Terminal and type `xcode-select --install`.\n\n**Linux (Ubuntu):** type `sudo apt install g++`.'] },
      { t: ['Save your program'], b: ['Write your code in a plain text editor and save it as `hello.cpp`. The ending `.cpp` matters.'] },
      { t: ['Compile it'], b: ['In the terminal, go to your folder and type:\n\n`g++ -std=c++17 -Wall -Wextra hello.cpp -o hello`\n\n`-Wall -Wextra` turns on the warnings. Keep them on, they are your friends.'] },
      { t: ['Run it'], b: ['Type `./hello` and press Enter. That\'s your own program, on your own computer!'] },
      { t: ['Keep going'], b: ['Make something small that you want to use: a to-do list, a quiz for a friend, a birthday counter. Save it in a file so it remembers.'] }
    ]
  }],
  quiz: [
    { q: ['What does `ofstream f("a.txt");` do to a file that already exists?'], opts: [[['Empties it'], ['Yes, be careful with it.'], 1], [['Adds at the end'], ['That needs `ios::app`.']], [['Reads it'], ['That is `ifstream`.']]] },
    { q: ['Why do we turn on `-Wall -Wextra`?'], opts: [[['To see warnings about risky code'], ['Right!'], 1], [['To make it faster'], ['That is what `-O2` is for.']], [['To hide errors'], ['Just the opposite.']]] },
    { q: ['What do you do when you finish with a file?'], opts: [['`f.close();`', ['Yes, so everything is really saved.'], 1], ['`delete f;`', ['`delete` is only for dens from `new`.']], ['`f = NULL;`', ['A file isn\'t a note, so C++ won\'t accept this.']]] }
  ]
});
})();
