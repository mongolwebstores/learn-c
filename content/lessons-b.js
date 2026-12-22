/* Rooms 5 to 10. Every text is [English, Mongolian]. */
(function () {
'use strict';
const c = String.raw, ROOMS = window.ROOMS;

/* ---------------------------------------------------------------- 5 */
ROOMS.push({
  id: 5, name: ['Side Tunnels', ''], topic: ['Functions', ''],
  lessons: [{
    id: '5.1', t: ['Down and back again', ''],
    say: ['A function is a side tunnel. I go in with copies, do one job, and come back with an answer.', ''],
    see: {
      code: c`#include <stdio.h>

int add(int a, int b)
{
    int sum = a + b;
    return sum;
}

int main(void)
{
    int red = 4;
    int blue = 5;

    int all = add(red, blue);
    printf("%d berries\n", all);
    return 0;
}`,
      notes: {
        3: ['A tunnel called `add`. It needs two whole numbers and brings one back.', ''],
        5: ['We are inside `add` now. `a` and `b` are new dens with copies in them.', ''],
        6: ['Carry the answer back up. The dens of `add` disappear.', ''],
        11: ['`main` still comes first, even if it is written lower down.', ''],
        12: ['Two dens in `main`, ready to go.', ''],
        14: ['Go into the tunnel with copies of 4 and 5. Watch a new room open.', ''],
        15: ['The answer is in `all`.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

void grow(int size)
{
    size = size + 10;
}

int main(void)
{
    int fox = 5;

    grow(fox);
    printf("%d\n", fox);
    return 0;
}`,
      opts: [
        ['5', ['Yes! `grow` changed its own copy. The den in `main` never felt it.', ''], 1],
        ['15', ['Almost everyone picks this. But the tunnel only gets a copy. In room 7 I\'ll show you how to change the real one!', '']],
        ['10', ['Nothing here is ever exactly 10 on its own.', '']]
      ]
    },
    brk: {
      task: ['On line 14, give the tunnel only one number: `add(red)`. Press Run.', ''],
      edit: ['add(red, blue)', 'add(red)'], want: 'arg_count',
      after: ['The first line of a function is a promise: what goes in and what comes out. C checks it for you.', '']
    },
    fix: {
      task: ['`twice` should give back 12, but it forgets to bring the answer.', ''],
      code: c`#include <stdio.h>

int twice(int n)
{
    int answer = n * 2;
}

int main(void)
{
    printf("%d\n", twice(6));
    return 0;
}`,
      sol: c`#include <stdio.h>

int twice(int n)
{
    int answer = n * 2;
    return answer;
}

int main(void)
{
    printf("%d\n", twice(6));
    return 0;
}`,
      err: 'no_return', out: '12\n',
      hints: [['The answer is ready on line 5. What happens to it next?', ''], ['A tunnel gives its answer with `return`.', '']]
    },
    make: {
      task: ['Write a function `biggest` that gets two whole numbers and returns the bigger one.', ''],
      code: c`#include <stdio.h>

int biggest(int a, int b)
{

}

int main(void)
{
    int x = 0;
    int y = 0;

    if (scanf("%d %d", &x, &y) == 2) {
        printf("%d\n", biggest(x, y));
    }
    return 0;
}`,
      sol: c`#include <stdio.h>

int biggest(int a, int b)
{
    if (a > b) {
        return a;
    }
    return b;
}

int main(void)
{
    int x = 0;
    int y = 0;

    if (scanf("%d %d", &x, &y) == 2) {
        printf("%d\n", biggest(x, y));
    }
    return 0;
}`,
      tests: [{ in: '3 9\n', out: '9\n' }, { in: '8 2\n', out: '8\n' }, { in: '-5 -7\n', out: '-5\n' }],
      hints: [['Ask: is `a` bigger than `b`?', ''], ['`return a;` leaves the tunnel at once, so no `else` is needed.', '']]
    },
    real: ['If a function is written below `main`, C needs its first line above, ending with `;`. This is called a **prototype**.', '']
  }],
  quiz: [
    { q: ['What does a function get when you write `f(x)`?', ''], opts: [[['A copy of the value in `x`', ''], ['Yes, a copy.', ''], 1], [['The den `x` itself', ''], ['That needs a pointer. See room 7.', '']], [['The name `x`', ''], ['The tunnel uses its own names.', '']]] },
    { q: ['What does `void` in front of a function name mean?', ''], opts: [[['It brings nothing back', ''], ['Right.', ''], 1], [['It is empty', ''], ['It can do plenty of work, it just returns no value.', '']], [['It never runs', ''], ['It runs whenever you call it.', '']]] },
    { q: ['What does this print?', ''], code: c`#include <stdio.h>

int next(int n)
{
    return n + 1;
}

int main(void)
{
    printf("%d\n", next(next(3)));
    return 0;
}`, opts: [['5', ['Right: the inner call gives 4, the outer one gives 5.', ''], 1], ['4', ['There are two calls.', '']], ['33', ['Numbers are added here, not written twice.', '']]] }
  ]
});

/* ---------------------------------------------------------------- 6 */
ROOMS.push({
  id: 6, name: ['The Long Row', ''], topic: ['Arrays and strings', ''],
  lessons: [{
    id: '6.1', t: ['Dens side by side', ''],
    say: ['Five dens in a row, one name for all of them. We count doors from zero!', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int nuts[4] = {5, 2, 8, 1};
    int total = 0;

    nuts[1] = 3;
    for (int i = 0; i < 4; i++) {
        total = total + nuts[i];
    }
    printf("first %d, total %d\n", nuts[0], total);
    return 0;
}`,
      notes: {
        5: ['Four `int` dens side by side. Together they are called an **array**.', ''],
        6: ['An empty basket for the total.', ''],
        8: ['`nuts[1]` is the second door, because the first is `nuts[0]`.', ''],
        9: ['`i` is 0, 1, 2, 3. Those are exactly our four doors.', ''],
        10: ['Look behind door number `i` and add it.', ''],
        12: ['Done!', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int a[3] = {10, 20, 30};

    a[2] = a[0] + a[1];
    printf("%d\n", a[2]);
    return 0;
}`,
      opts: [
        ['30', ['Yes, 10 + 20. The old 30 was replaced by a new 30!', ''], 1],
        ['20', ['`a[2]` is the third den. Counting starts at zero.', '']],
        ['50', ['That would be `a[1] + a[2]`.', '']]
      ]
    },
    brk: {
      task: ['On line 9, change `i < 4` to `i <= 4`. Press Run and see what is behind a door that doesn\'t exist.', ''],
      edit: ['i < 4', 'i <= 4'], want: 'index_range',
      after: ['I stopped you here. A real C program often doesn\'t! It may print nonsense, crash, or look fine today and break tomorrow.', '']
    },
    fix: {
      task: ['We want the last nut pile, 9.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int piles[3] = {4, 6, 9};
    int last = 3;

    printf("%d\n", piles[last]);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int piles[3] = {4, 6, 9};
    int last = 2;

    printf("%d\n", piles[last]);
    return 0;
}`,
      err: 'index_range', out: '9\n',
      hints: [['Say the door numbers aloud, starting from zero.', ''], ['Three dens are 0, 1 and 2.', '']]
    },
    make: {
      task: ['Read 5 numbers into an array and print the biggest one.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int n[5] = {0};

    for (int i = 0; i < 5; i++) {
        if (scanf("%d", &n[i]) != 1) {
            return 0;
        }
    }

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int n[5] = {0};

    for (int i = 0; i < 5; i++) {
        if (scanf("%d", &n[i]) != 1) {
            return 0;
        }
    }

    int best = n[0];
    for (int i = 1; i < 5; i++) {
        if (n[i] > best) {
            best = n[i];
        }
    }
    printf("%d\n", best);
    return 0;
}`,
      tests: [{ in: '3 8 1 9 4\n', out: '9\n' }, { in: '-5 -2 -9 -4 -7\n', out: '-2\n' }],
      hints: [['Start with `int best = n[0];`. Starting from 0 would fail when all numbers are negative.', ''], ['Walk along the row. When you find a bigger one, put it in `best`.', '']]
    },
    real: ['C doesn\'t remember how long an array is when you hand it to a function. That is why people send the length along with it.', '']
  }, {
    id: '6.2', t: ['Words are rows too', ''],
    say: ['A word is a row of letter dens. At the end sits a tiny guard: `\\0`.', ''],
    see: {
      code: c`#include <stdio.h>
#include <string.h>

int main(void)
{
    char pet[] = "fox";

    printf("%s has %zu letters\n", pet, strlen(pet));
    pet[0] = 'b';
    printf("%s\n", pet);
    return 0;
}`,
      notes: {
        2: ['More tools: `string.h` helps with words.', ''],
        6: ['Three letters but four dens! The last one holds `\\0`, which means "the word ends here".', ''],
        8: ['`%s` prints letters until it meets `\\0`. `strlen` counts them, without the guard.', ''],
        9: ['Change just one den.', ''],
        10: ['The fox is in a box now!', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    char word[] = "sunny";

    word[3] = '\0';
    printf("%s\n", word);
    return 0;
}`,
      opts: [
        ['sun', ['Yes! `%s` stops at the first guard it meets.', ''], 1],
        ['sunny', ['The letters after it are still there, but `%s` never gets that far.', '']],
        ['sun0y', ['`\\0` is not the digit 0. It is the invisible end mark.', '']]
      ]
    },
    brk: {
      task: ['On line 9, change `\'b\'` to `"b"` with double quotes. Press Run.', ''],
      edit: ["'b'", '"b"'], want: 'type',
      after: ['`\'b\'` is one letter. `"b"` is a whole word with its own guard. They are different things in C.', '']
    },
    fix: {
      task: ['We want to check if the password is `moon`, but it always says no.', ''],
      code: c`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[] = "moon";

    if (strcmp(word, "moon")) {
        printf("yes\n");
    } else {
        printf("no\n");
    }
    return 0;
}`,
      sol: c`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[] = "moon";

    if (strcmp(word, "moon") == 0) {
        printf("yes\n");
    } else {
        printf("no\n");
    }
    return 0;
}`,
      out: 'yes\n',
      hints: [['`strcmp` answers "how different are they?"', ''], ['No difference is 0. And 0 means "no" to `if`.', '']]
    },
    make: {
      task: ['Secret code! Read a word in small letters and move every letter one step ahead: `fox` becomes `gpy`. (No `z` this time.)', ''],
      code: c`#include <stdio.h>

int main(void)
{
    char word[20] = "";

    if (scanf("%19s", word) != 1) {
        return 0;
    }

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    char word[20] = "";

    if (scanf("%19s", word) != 1) {
        return 0;
    }
    for (int i = 0; word[i] != '\0'; i++) {
        word[i] = word[i] + 1;
    }
    printf("%s\n", word);
    return 0;
}`,
      tests: [{ in: 'fox\n', out: 'gpy\n' }, { in: 'hello\n', out: 'ifmmp\n' }],
      hints: [['Walk along the word until you meet `\'\\0\'`.', ''], ['Letters are numbers inside, so `word[i] + 1` is the next letter.', '']]
    },
    real: ['Letters such as é and ñ usually take two bytes each, so `strlen` counts them twice. That is why the code here sticks to plain English letters.', '']
  }],
  quiz: [
    { q: ['What is the last door number of `int a[10]`?', ''], opts: [['9', ['Yes, from 0 to 9.', ''], 1], ['10', ['There are ten doors, but we start at 0.', '']], ['11', ['Too far!', '']]] },
    { q: ['How many dens does `"cat"` need?', ''], opts: [['4', ['Yes, three letters and `\\0`.', ''], 1], ['3', ['Don\'t forget the guard at the end.', '']], ['5', ['One too many.', '']]] },
    { q: ['Tap the line that goes too far.', ''], code: c`#include <stdio.h>

int main(void)
{
    int a[3] = {1, 2, 3};
    a[0] = 7;
    a[3] = 9;
    printf("%d\n", a[1]);
    return 0;
}`, line: 7, reply: ['`a[3]` would be a fourth door. This array has only 0, 1 and 2.', ''] }
  ]
});

/* ---------------------------------------------------------------- 7 */
ROOMS.push({
  id: 7, name: ['The Note Room', ''], topic: ['Pointers', ''],
  lessons: [{
    id: '7.1', t: ['The note', ''],
    say: ['I left my food in a den. I won\'t carry the food to you. I\'ll give you a note with the den number on it!', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int food = 5;
    int *note = &food;

    printf("food is %d\n", food);
    *note = 8;
    printf("food is now %d\n", food);
    return 0;
}`,
      notes: {
        5: ['A normal den. Look at the number on its door.', ''],
        6: ['`&food` means "the address of food". `int *note` is a den that holds such an address. This is a **pointer**. See the arrow?', ''],
        8: ['Food is still 5.', ''],
        9: ['`*note` means "go to the den on the note". So 8 goes into `food`, and nobody said its name!', ''],
        10: ['It really changed.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int a = 1;
    int b = 2;
    int *p = &a;

    p = &b;
    *p = 7;
    printf("%d %d\n", a, b);
    return 0;
}`,
      opts: [
        ['1 7', ['Yes! `p = &b` rewrites the note. `*p = 7` goes to the new den.', ''], 1],
        ['7 2', ['That was the first note. Line 9 wrote a new address on it.', '']],
        ['7 7', ['A note leads to one den at a time.', '']]
      ]
    },
    brk: {
      task: ['On line 6, delete the `&`. Press Run. What is on the note now?', ''],
      edit: ['&food', 'food'], want: 'type',
      after: ['Without `&` you tried to write "5" on the note. But 5 is food, not an address.', '']
    },
    fix: {
      task: ['We want to give 10 to `coins` through the note, but the star is missing.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int coins = 0;
    int *p = &coins;

    p = 10;
    printf("%d\n", coins);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int coins = 0;
    int *p = &coins;

    *p = 10;
    printf("%d\n", coins);
    return 0;
}`,
      err: 'type', out: '10\n',
      hints: [['Line 8 writes on the note itself. Do we want that?', ''], ['Say "go there" with a star.', '']]
    },
    make: {
      task: ['Make a pointer to `score` and use it to add 5. Don\'t change `score` by its name.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int score = 20;

    printf("%d\n", score);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int score = 20;
    int *p = &score;

    *p = *p + 5;
    printf("%d\n", score);
    return 0;
}`,
      tests: [{ in: '', out: '25\n' }], must: ['&score', '*'],
      hints: [['First write the note: `int *p = &score;`', ''], ['`*p = *p + 5;` reads the den, adds 5 and writes it back.', '']]
    },
    real: ['The star has two jobs. In `int *note` it is part of the type. In `*note = 8` it means "go there". Same sign, two meanings. If that felt confusing, you were right to feel it.', '']
  }, {
    id: '7.2', t: ['A note to nowhere', ''],
    say: ['Some notes say "nowhere". That is fine, if you look before you run.', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int treat = 3;
    int *note = NULL;

    if (note == NULL) {
        printf("Nowhere to go.\n");
    }
    note = &treat;
    if (note != NULL) {
        printf("Found %d!\n", *note);
    }
    return 0;
}`,
      notes: {
        5: ['A treat, waiting in its den.', ''],
        6: ['`NULL` means "this note leads nowhere".', ''],
        8: ['Look at the note first.', ''],
        9: ['Good thing we checked!', ''],
        11: ['Now a real address is written on it.', ''],
        12: ['Check again. This time it leads somewhere.', ''],
        13: ['Safe to go.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int a = 4;
    int *p = &a;
    int *q = p;

    p = NULL;
    printf("%d\n", *q);
    return 0;
}`,
      opts: [
        ['4', ['Yes! `q` has its own copy of the address. Only `p` was wiped.', ''], 1],
        [['An error', ''], ['Following `p` would be an error. But we follow `q`.', '']],
        ['0', ['Clearing a note doesn\'t empty the den.', '']]
      ]
    },
    brk: {
      task: ['On line 9, print `*note` without checking: change the line to `printf("%d\\n", *note);`. Press Run.', ''],
      edit: ['printf("Nowhere to go.\\n");', 'printf("%d\\n", *note);'], want: 'null_deref',
      after: ['This is one of the most famous crashes in C. You met it safely, here with me.', '']
    },
    fix: {
      task: ['The note was never written on. Point it to `star` before using it.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int star = 9;
    int *p;

    printf("%d\n", *p);
    printf("%d\n", star);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int star = 9;
    int *p = &star;

    printf("%d\n", *p);
    printf("%d\n", star);
    return 0;
}`,
      err: 'uninit', out: '9\n9\n',
      hints: [['An empty note is not the same as `NULL`. It holds old rubbish.', ''], ['How do you write the address of `star`?', '']]
    },
    make: {
      task: ['Write `show`: if the pointer is `NULL`, print `nothing`. If not, print the number it leads to.', ''],
      code: c`#include <stdio.h>

void show(int *p)
{

}

int main(void)
{
    int n = 6;

    show(&n);
    show(NULL);
    return 0;
}`,
      sol: c`#include <stdio.h>

void show(int *p)
{
    if (p == NULL) {
        printf("nothing\n");
    } else {
        printf("%d\n", *p);
    }
}

int main(void)
{
    int n = 6;

    show(&n);
    show(NULL);
    return 0;
}`,
      tests: [{ in: '', out: '6\nnothing\n' }],
      hints: [['Check first, follow second.', ''], ['`if (p == NULL) { ... } else { ... }`', '`if (p == NULL) { ... } else { ... }`']]
    },
    real: ['On a real computer, following `NULL` is undefined behaviour. Most of the time the program is stopped with a message such as "Segmentation fault".', '']
  }, {
    id: '7.3', t: ['Swap two dens', ''],
    say: ['Remember `grow` in room 5? It changed only a copy. Now we send notes into the tunnel!', ''],
    see: {
      code: c`#include <stdio.h>

void swap(int *a, int *b)
{
    int keep = *a;
    *a = *b;
    *b = keep;
}

int main(void)
{
    int left = 3;
    int right = 9;

    swap(&left, &right);
    printf("left %d, right %d\n", left, right);
    return 0;
}`,
      notes: {
        3: ['This tunnel asks for two notes, not two numbers.', ''],
        5: ['Go to the first den and keep a copy of what is there.', ''],
        6: ['Bring the second value into the first den.', ''],
        7: ['Put the kept value into the second den. Swapped!', ''],
        12: ['Two dens in `main`.', ''],
        13: ['The second one holds 9.', ''],
        15: ['Send the addresses with `&`. Watch the arrows go up into `main`.', ''],
        16: ['The real dens changed.', '']
      }
    },
    guess: {
      q: ['Somebody forgot `keep`. What will this print?', ''],
      code: c`#include <stdio.h>

void swap(int *a, int *b)
{
    *a = *b;
    *b = *a;
}

int main(void)
{
    int x = 1;
    int y = 2;

    swap(&x, &y);
    printf("%d %d\n", x, y);
    return 0;
}`,
      opts: [
        ['2 2', ['Yes! After the first line the 1 is gone for good.', ''], 1],
        ['2 1', ['To save the 1 you need a third den.', '']],
        ['1 2', ['The notes lead to the real `x` and `y`, so something does change.', '']]
      ]
    },
    brk: {
      task: ['On line 15, call it without the `&` signs: `swap(left, right)`. Press Run.', ''],
      edit: ['swap(&left, &right)', 'swap(left, right)'], want: 'type',
      after: ['The tunnel wanted notes and got numbers. Now you know why `scanf` needs `&` too!', '']
    },
    fix: {
      task: ['`birthday` should make the fox one year older. It prints 4, but should print 5.', ''],
      code: c`#include <stdio.h>

void birthday(int age)
{
    age = age + 1;
}

int main(void)
{
    int fox = 4;

    birthday(fox);
    printf("%d\n", fox);
    return 0;
}`,
      sol: c`#include <stdio.h>

void birthday(int *age)
{
    *age = *age + 1;
}

int main(void)
{
    int fox = 4;

    birthday(&fox);
    printf("%d\n", fox);
    return 0;
}`,
      out: '5\n',
      hints: [['The tunnel gets a copy. Send a note instead.', ''], ['Three places change: `int *age`, `*age = *age + 1` and `birthday(&fox)`.', '']]
    },
    make: {
      task: ['Write `split`: it gets a number of minutes and two notes. Put the hours in one den and the minutes in the other.', ''],
      code: c`#include <stdio.h>

void split(int total, int *hours, int *minutes)
{

}

int main(void)
{
    int t = 0;
    int h = 0;
    int m = 0;

    if (scanf("%d", &t) == 1) {
        split(t, &h, &m);
        printf("%d:%02d\n", h, m);
    }
    return 0;
}`,
      sol: c`#include <stdio.h>

void split(int total, int *hours, int *minutes)
{
    *hours = total / 60;
    *minutes = total % 60;
}

int main(void)
{
    int t = 0;
    int h = 0;
    int m = 0;

    if (scanf("%d", &t) == 1) {
        split(t, &h, &m);
        printf("%d:%02d\n", h, m);
    }
    return 0;
}`,
      tests: [{ in: '125\n', out: '2:05\n' }, { in: '45\n', out: '0:45\n' }],
      hints: [['A function can return only one value, but it can fill many dens.', ''], ['`*hours = total / 60;` and the same idea for the minutes.', '']]
    },
    real: ['The address itself is still copied into the function. C always copies. But a copy of an address leads to the same den.', '']
  }, {
    id: '7.4', t: ['Walking along the row', ''],
    say: ['A note can walk! Add one, and it moves to the next den in the row.', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    int row[3] = {4, 7, 2};
    int *p = row;

    printf("%d ", *p);
    p = p + 1;
    printf("%d ", *p);
    printf("%d\n", *(row + 2));
    return 0;
}`,
      notes: {
        5: ['Three dens. Look at the door numbers: they go up by 4.', ''],
        6: ['The name of an array gives the address of its first den. No `&` needed.', ''],
        8: ['The note leads to 4.', ''],
        9: ['One step for `p` is one whole `int`, so the address grows by 4.', ''],
        10: ['Now it leads to 7.', ''],
        11: ['`*(row + 2)` is the very same thing as `row[2]`.', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    char word[] = "tiger";
    char *p = word;

    p = p + 2;
    printf("%s\n", p);
    return 0;
}`,
      opts: [
        ['ger', ['Yes! `%s` starts at the note and goes on to the guard. A nice Mongolian surprise.', ''], 1],
        ['g', ['`%s` keeps going until `\\0`. For one letter you would use `%c`.', '']],
        ['tiger', ['The note moved two dens ahead.', '']]
      ]
    },
    brk: {
      task: ['On line 9, take 5 steps: `p = p + 5;`. Press Run.', ''],
      edit: ['p = p + 1;', 'p = p + 5;'], want: 'out_of_bounds',
      after: ['The note walked out of the row. In real C, even making a note that far away is not allowed.', '']
    },
    fix: {
      task: ['It should add up the whole row (13), but the note never moves.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    int row[3] = {4, 7, 2};
    int *p = row;
    int sum = 0;

    for (int i = 0; i < 3; i++) {
        sum = sum + *p;
    }
    printf("%d\n", sum);
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    int row[3] = {4, 7, 2};
    int *p = row;
    int sum = 0;

    for (int i = 0; i < 3; i++) {
        sum = sum + *p;
        p = p + 1;
    }
    printf("%d\n", sum);
    return 0;
}`,
      out: '13\n',
      hints: [['Step through it and watch the arrow.', ''], ['After reading, move the note one den ahead.', '']]
    },
    make: {
      task: ['Write `count`: it gets a word and returns how many letters `a` are in it.', ''],
      code: c`#include <stdio.h>

int count(const char *p)
{
    int n = 0;

    return n;
}

int main(void)
{
    char word[30] = "";

    if (scanf("%29s", word) == 1) {
        printf("%d\n", count(word));
    }
    return 0;
}`,
      sol: c`#include <stdio.h>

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

int main(void)
{
    char word[30] = "";

    if (scanf("%29s", word) == 1) {
        printf("%d\n", count(word));
    }
    return 0;
}`,
      tests: [{ in: 'banana\n', out: '3\n' }, { in: 'fox\n', out: '0\n' }],
      hints: [['Walk while `*p` is not the guard `\'\\0\'`.', ''], ['Two things on each lap: check the letter, then `p = p + 1;`.', '']]
    },
    real: ['An array is not a pointer. It is the row of dens itself. Its name just turns into the first address in most places.', '']
  }],
  quiz: [
    { q: ['What does `&x` give you?', ''], opts: [[['The address of `x`', ''], ['Yes. And look at my tail: `&`!', ''], 1], [['The value of `x`', ''], ['That is just `x`.', '']], [['A copy of `x`', ''], ['No copy is made. You get the door number.', '']]] },
    { q: ['`p` holds the address of `x`. How do you put 3 into `x`?', ''], opts: [['`*p = 3;`', ['Right, go there and write.', ''], 1], ['`p = 3;`', ['That writes on the note itself.', '']], ['`&p = 3;`', ['You can\'t change where a den is.', '']]] },
    { q: ['Follow the note. What does this print?', ''], code: c`#include <stdio.h>

int main(void)
{
    int a = 2;
    int b = 5;
    int *p = &a;

    b = *p;
    a = 9;
    printf("%d %d\n", b, *p);
    return 0;
}`, opts: [['2 9', ['Yes! `b` copied the 2 early. `*p` looks again and sees 9.', ''], 1], ['9 9', ['`b` got its value before `a` changed.', '']], ['2 2', ['`*p` always looks at what is in the den right now.', '']]] },
    { q: ['When should you check for `NULL`?', ''], opts: [[['Before you follow the note', ''], ['Always look before you run.', ''], 1], [['After you follow it', ''], ['Too late, the program may have stopped already.', '']], [['Never', ''], ['Then one day a note will surprise you.', '']]] }
  ]
});

/* ---------------------------------------------------------------- 8 */
ROOMS.push({
  id: 8, name: ['The Family Den', ''], topic: ['Structures', ''],
  lessons: [{
    id: '8.1', t: ['Things that belong together', ''],
    say: ['My name, my age and my tail belong together. So they share one family den!', ''],
    see: {
      code: c`#include <stdio.h>

struct fox {
    char name[8];
    int age;
    double tail;
};

int main(void)
{
    struct fox amper = {"Amper", 4, 39.5};
    struct fox *p = &amper;

    amper.age = amper.age + 1;
    p->tail = 40.0;
    printf("%s, %d, %.1f cm\n", amper.name, amper.age, amper.tail);
    return 0;
}`,
      notes: {
        3: ['A drawing of the family den. No den is made yet.', ''],
        11: ['Now a real one, with a name, an age and a tail inside.', ''],
        12: ['A note that leads to the whole family den.', ''],
        14: ['A dot opens one room: `amper.age`.', ''],
        15: ['From a note we use an arrow: `p->tail`. It means `(*p).tail`.', ''],
        16: ['Happy birthday to me!', '']
      }
    },
    guess: {
      q: ['What will this print?', ''],
      code: c`#include <stdio.h>

struct den {
    int foxes;
    int beds;
};

int main(void)
{
    struct den a = {2, 3};
    struct den b = a;

    b.foxes = 6;
    printf("%d %d\n", a.foxes, b.beds);
    return 0;
}`,
      opts: [
        ['2 3', ['Yes! `=` copies the whole family den, and then they live apart.', ''], 1],
        ['6 3', ['`b` is a copy. Changing it leaves `a` alone.', '']],
        ['2 0', ['Every room is copied, beds too.', '']]
      ]
    },
    brk: {
      task: ['On line 15, use a dot: `p.tail`. Press Run.', ''],
      edit: ['p->tail', 'p.tail'], want: 'use_arrow',
      after: ['Den: dot. Note: arrow. After a few days your fingers will know.', '']
    },
    fix: {
      task: ['Something small is missing after the drawing of the den.', ''],
      code: c`#include <stdio.h>

struct berry {
    int size;
    char colour;
}

int main(void)
{
    struct berry b = {3, 'r'};

    printf("%d %c\n", b.size, b.colour);
    return 0;
}`,
      sol: c`#include <stdio.h>

struct berry {
    int size;
    char colour;
};

int main(void)
{
    struct berry b = {3, 'r'};

    printf("%d %c\n", b.size, b.colour);
    return 0;
}`,
      err: 'two_types', out: '3 r\n',
      hints: [['Compare line 6 with the lesson.', ''], ['A `struct` drawing ends with `};`.', '']]
    },
    make: {
      task: ['Make a `struct point` with `int x` and `int y`. Read two numbers into one point and print them as `(3, 4)`.', ''],
      code: c`#include <stdio.h>

int main(void)
{

    return 0;
}`,
      sol: c`#include <stdio.h>

struct point {
    int x;
    int y;
};

int main(void)
{
    struct point p = {0, 0};

    if (scanf("%d %d", &p.x, &p.y) == 2) {
        printf("(%d, %d)\n", p.x, p.y);
    }
    return 0;
}`,
      tests: [{ in: '3 4\n', out: '(3, 4)\n' }, { in: '-1 20\n', out: '(-1, 20)\n' }], must: ['struct point'],
      hints: [['Write the `struct` above `main`, and end it with `};`.', ''], ['`scanf("%d %d", &p.x, &p.y)` fills both rooms.', '']]
    },
    real: ['C may leave small gaps between the rooms, so that each value starts at a comfortable address. This is called **padding**. A `struct` can be bigger than its parts added together.', '']
  }],
  quiz: [
    { q: ['`f` is a `struct fox`. How do you reach its `age`?', ''], opts: [['`f.age`', ['Yes, a dot.', ''], 1], ['`f->age`', ['The arrow is for pointers.', '']], ['`age.f`', ['The family comes first, then the room.', '']]] },
    { q: ['`p->age` is short for what?', ''], opts: [['`(*p).age`', ['Right: go there, then open the room.', ''], 1], ['`*p.age`', ['Without brackets the dot happens first.', '']], ['`&p.age`', ['That asks for an address.', '']]] },
    { q: ['What do you need after the closing `}` of a `struct`?', ''], opts: [['`;`', ['Yes, always.', ''], 1], [['Nothing', ''], ['That is for functions.', '']], ['`,`', ['Commas go between values.', '']]] }
  ]
});

/* ---------------------------------------------------------------- 9 */
ROOMS.push({
  id: 9, name: ['The Digging Room', ''], topic: ['Borrowing memory', ''],
  lessons: [{
    id: '9.1', t: ['Dig, use, give back', ''],
    say: ['Sometimes I don\'t know how many dens I need until the guests arrive. So I dig new ones, and I give them back after!', ''],
    see: {
      code: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int guests = 3;
    int *beds = malloc(guests * sizeof(int));

    if (beds == NULL) {
        return 1;
    }
    for (int i = 0; i < guests; i++) {
        beds[i] = (i + 1) * 10;
    }
    printf("last bed: %d\n", beds[guests - 1]);
    free(beds);
    beds = NULL;
    return 0;
}`,
      notes: {
        6: ['Three guests today. Tomorrow it could be thirty.', ''],
        7: ['`malloc` digs new dens far away and gives you a note to them. We ask for room for 3 `int`s.', ''],
        9: ['Digging can fail. Then the note says `NULL`, so we always look.', ''],
        12: ['The new dens work just like an array.', ''],
        13: ['New dens hold rubbish at first, so fill each one before you read it.', ''],
        15: ['Read the last one.', ''],
        16: ['Give the dens back. The note still has the old number on it, so be careful!', ''],
        17: ['Wipe the note clean. Now nobody follows it by mistake.', '']
      }
    },
    guess: {
      q: ['When this program ends, how many bytes were never given back?', ''],
      code: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    char *a = malloc(10);
    char *b = malloc(5);

    if (a == NULL || b == NULL) {
        return 1;
    }
    free(a);
    a = b;
    printf("done\n");
    return 0;
}`,
      opts: [
        [['5 bytes', ''], ['Yes. Nobody called `free` for the second one. That is a **memory leak**.', ''], 1],
        [['0 bytes', ''], ['`a` was given back, but look for `free(b)`.', '']],
        [['15 bytes', ''], ['The first 10 were given back.', '']]
      ]
    },
    brk: {
      task: ['Move into a den you already gave back: change line 17 to `beds[0] = 5;`. Press Run.', ''],
      edit: ['beds = NULL;', 'beds[0] = 5;'], want: 'use_after_free',
      after: ['Someone else may live there now! Real C often doesn\'t tell you, so set the note to `NULL` after `free`.', '']
    },
    fix: {
      task: ['This program gives the same dens back twice. Once is enough.', ''],
      code: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int *p = malloc(sizeof(int));

    if (p == NULL) {
        return 1;
    }
    *p = 12;
    free(p);
    printf("%d\n", *p);
    free(p);
    return 0;
}`,
      sol: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int *p = malloc(sizeof(int));

    if (p == NULL) {
        return 1;
    }
    *p = 12;
    printf("%d\n", *p);
    free(p);
    return 0;
}`,
      err: 'use_after_free', out: '12\n', noLeak: true,
      hints: [['Read, then give back. Which `free` comes too early?', ''], ['Delete line 12.', '']]
    },
    make: {
      task: ['Read how many numbers will come, dig exactly that many dens, read the numbers and print them backwards with a space after each. Give the dens back.', ''],
      code: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) != 1 || n < 1) {
        return 0;
    }

    return 0;
}`,
      sol: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int n = 0;

    if (scanf("%d", &n) != 1 || n < 1) {
        return 0;
    }
    int *a = malloc(n * sizeof(int));
    if (a == NULL) {
        return 1;
    }
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &a[i]) != 1) {
            free(a);
            return 0;
        }
    }
    for (int i = n - 1; i >= 0; i--) {
        printf("%d ", a[i]);
    }
    printf("\n");
    free(a);
    return 0;
}`,
      tests: [{ in: '3\n1 2 3\n', out: '3 2 1 \n' }, { in: '5\n9 8 7 6 5\n', out: '5 6 7 8 9 \n' }], must: ['malloc', 'free'], noLeak: true,
      hints: [['`int *a = malloc(n * sizeof(int));` and then check for `NULL`.', ''], ['Going back: `for (int i = n - 1; i >= 0; i--)`.', '']]
    },
    real: ['`malloc` counts bytes, not things. That is why we multiply by `sizeof(int)`. If the row must grow later, `realloc` moves it to a bigger place.', '']
  }],
  quiz: [
    { q: ['What does `malloc` give you?', ''], opts: [[['The address of new memory, or `NULL`', ''], ['Yes, so always check.', ''], 1], [['A number of bytes', ''], ['That is what you give to `malloc`.', '']], [['Memory filled with zeros', ''], ['That is `calloc`. New dens from `malloc` hold rubbish.', '']]] },
    { q: ['How many times do you `free` each `malloc`?', ''], opts: [[['Exactly once', ''], ['Yes!', ''], 1], [['Never', ''], ['Then the memory leaks.', '']], [['Twice, to be safe', ''], ['The second one is a serious bug.', '']]] },
    { q: ['Tap the line that uses dens already given back.', ''], code: c`#include <stdio.h>
#include <stdlib.h>

int main(void)
{
    int *p = malloc(sizeof(int));
    if (p == NULL) return 1;
    *p = 3;
    free(p);
    printf("%d\n", *p);
    return 0;
}`, line: 10, reply: ['`free` came on line 9, so line 10 must not follow `p` any more.', ''] }
  ]
});

/* ---------------------------------------------------------------- 10 */
ROOMS.push({
  id: 10, name: ['The Way Out', ''], topic: ['Files, and your own computer', ''],
  lessons: [{
    id: '10.1', t: ['Write it down', ''],
    say: ['When a program ends, all dens are emptied. A file remembers for you!', ''],
    see: {
      code: c`#include <stdio.h>

int main(void)
{
    char line[40];
    FILE *f = fopen("diary.txt", "w");

    if (f == NULL) {
        return 1;
    }
    fprintf(f, "Day %d: snow!\n", 1);
    fclose(f);

    f = fopen("diary.txt", "r");
    if (f == NULL) {
        return 1;
    }
    if (fgets(line, sizeof line, f) != NULL) {
        printf("%s", line);
    }
    fclose(f);
    return 0;
}`,
      notes: {
        5: ['Room for one line of text.', ''],
        6: ['`fopen` opens a file. `"w"` means write: an old file with this name is emptied!', ''],
        8: ['Opening can fail, so we look at the note.', ''],
        11: ['`fprintf` is `printf` into a file.', ''],
        12: ['Close it, or some words may never be saved.', ''],
        14: ['Open it again, now with `"r"` for reading.', ''],
        15: ['Check again. Always.', ''],
        18: ['`fgets` reads one line, and never more than fits.', ''],
        19: ['The diary remembered!', ''],
        21: ['Close the door behind you.', '']
      }
    },
    guess: {
      q: ['The same file is opened twice with `"w"`. What will it hold at the end?', ''],
      code: c`#include <stdio.h>

int main(void)
{
    char line[20] = "";
    FILE *f = fopen("a.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "one\n");
    fclose(f);

    f = fopen("a.txt", "w");
    if (f == NULL) return 1;
    fprintf(f, "two\n");
    fclose(f);

    f = fopen("a.txt", "r");
    if (f == NULL) return 1;
    while (fgets(line, sizeof line, f) != NULL) {
        printf("%s", line);
    }
    fclose(f);
    return 0;
}`,
      opts: [
        ['two', ['Yes, `"w"` starts from an empty page. To add at the end, use `"a"`.', ''], 1],
        ['one two', ['That would need `"a"` the second time.', '']],
        ['one', ['The second `"w"` wiped the first page.', '']]
      ]
    },
    brk: {
      task: ['On line 14, open a file that doesn\'t exist: `"dairy.txt"`. Delete the check on lines 15 to 17 too. Press Run.', ''],
      edit: ['f = fopen("diary.txt", "r");\n    if (f == NULL) {\n        return 1;\n    }', 'f = fopen("dairy.txt", "r");'], want: 'null_deref',
      after: ['One swapped letter, and there was no file. The check you deleted would have saved you.', '']
    },
    fix: {
      task: ['It should print `milk`, but the file is opened the wrong way.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    char item[20] = "";
    FILE *f = fopen("list.txt", "r");

    if (f == NULL) {
        printf("no list\n");
        return 1;
    }
    fprintf(f, "milk\n");
    fclose(f);

    f = fopen("list.txt", "r");
    if (f != NULL && fgets(item, sizeof item, f) != NULL) {
        printf("%s", item);
        fclose(f);
    }
    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    char item[20] = "";
    FILE *f = fopen("list.txt", "w");

    if (f == NULL) {
        printf("no list\n");
        return 1;
    }
    fprintf(f, "milk\n");
    fclose(f);

    f = fopen("list.txt", "r");
    if (f != NULL && fgets(item, sizeof item, f) != NULL) {
        printf("%s", item);
        fclose(f);
    }
    return 0;
}`,
      out: 'milk\n',
      hints: [['The list doesn\'t exist yet. Someone has to write it first.', ''], ['Which letter means write?', '']]
    },
    make: {
      task: ['Write the numbers 1 to 5 into `n.txt`, one per line. Then open it for reading and print every line.', ''],
      code: c`#include <stdio.h>

int main(void)
{
    char line[20];

    return 0;
}`,
      sol: c`#include <stdio.h>

int main(void)
{
    char line[20];
    FILE *f = fopen("n.txt", "w");

    if (f == NULL) {
        return 1;
    }
    for (int i = 1; i <= 5; i++) {
        fprintf(f, "%d\n", i);
    }
    fclose(f);

    f = fopen("n.txt", "r");
    if (f == NULL) {
        return 1;
    }
    while (fgets(line, sizeof line, f) != NULL) {
        printf("%s", line);
    }
    fclose(f);
    return 0;
}`,
      tests: [{ in: '', out: '1\n2\n3\n4\n5\n' }], must: ['fopen', 'fprintf', 'fgets'],
      hints: [['A `for` loop with `fprintf` inside writes all five.', ''], ['`while (fgets(line, sizeof line, f) != NULL)` reads until the end.', '']]
    },
    real: ['Here the files live only inside this page, and they vanish when the program ends. On your computer they stay in the folder.', '']
  }, {
    id: '10.2', guide: true, t: ['C on your own computer', ''],
    say: ['You know the whole hill now. Time to go outside!', ''],
    steps: [
      { t: ['Get a compiler', ''], b: ['A compiler turns your file into a program. Ask an adult or a teacher to help if the computer isn\'t yours.\n\n**Windows:** install MSYS2 from msys2.org, open "MSYS2 UCRT64" and type `pacman -S mingw-w64-ucrt-x86_64-gcc`.\n\n**Mac:** open Terminal and type `xcode-select --install`.\n\n**Linux (Ubuntu):** type `sudo apt install gcc`.', ''] },
      { t: ['Save your program', ''], b: ['Write your code in a plain text editor and save it as `hello.c`. The ending `.c` matters.', ''] },
      { t: ['Compile it', ''], b: ['In the terminal, go to your folder and type:\n\n`gcc -std=c17 -Wall -Wextra hello.c -o hello`\n\n`-Wall -Wextra` turns on the warnings. Keep them on, they are your friends.', ''] },
      { t: ['Run it', ''], b: ['Type `./hello` and press Enter. That\'s your own program, on your own computer!', ''] },
      { t: ['Keep going', ''], b: ['Make something small that you want to use: a to-do list, a quiz for a friend, a birthday counter. Save it in a file so it remembers.', ''] }
    ]
  }],
  quiz: [
    { q: ['What does `"w"` do to a file that already exists?', ''], opts: [[['Empties it', ''], ['Yes, be careful with it.', ''], 1], [['Adds at the end', ''], ['That is `"a"`.', '']], [['Reads it', ''], ['That is `"r"`.', '']]] },
    { q: ['Why do we turn on `-Wall -Wextra`?', ''], opts: [[['To see warnings about risky code', ''], ['Right!', ''], 1], [['To make it faster', ''], ['That is what `-O2` is for.', '']], [['To hide errors', ''], ['Just the opposite.', '']]] },
    { q: ['What do you do when you finish with a file?', ''], opts: [['`fclose(f);`', ['Yes, so everything is really saved.', ''], 1], ['`free(f);`', ['`free` is only for dens from `malloc`.', '']], ['`f = NULL;`', ['That forgets the file without closing it.', '']]] }
  ]
});
})();
