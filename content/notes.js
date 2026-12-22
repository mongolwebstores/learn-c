/* Fox Notes: tips, stories and challenges. [English, Mongolian] */
(function () {
'use strict';
const c = String.raw;
window.NOTES = [
  { id: 'first-error', kind: 'tip', room: 0, t: ['Read the first error first', ''],
    body: [
      ['One missing `;` can give you five error messages. That looks scary, but it isn\'t five problems.', ''],
      ['The compiler got confused at the first one, and everything after it is an echo. Fix the first error, compile again, and watch the others disappear.', ''],
      ['**Try this:** the line number is a hint, not a promise. If the line looks fine, look at the end of the line above it.', '']
    ] },
  { id: 'off-by-one', kind: 'tip', room: 4, t: ['Why your loop runs one time too many', ''],
    body: [
      ['Say the first lap and the last lap aloud. Only those two. If both are right, the ones in the middle are right too.', ''],
      ['For a row of 5 dens the usual shape is `i = 0; i < 5`. It starts at the first door and stops right before the door that doesn\'t exist.', ''],
      ['If you see `<=` next to the length of an array, stop and check.', '']
    ],
    code: c`#include <stdio.h>

int main(void)
{
    for (int i = 0; i < 5; i++) {
        printf("door %d\n", i);
    }
    return 0;
}` },
  { id: 'one-or-two', kind: 'tip', room: 3, t: ['One `=` or two?', ''],
    body: [
      ['Read `=` as "gets" and `==` as "is equal to". Then `if (a = 5)` sounds wrong straight away: "if a gets 5".', ''],
      ['On your own computer, compile with `-Wall`. It warns you about this one every time.', '']
    ] },
  { id: 'zero-guard', kind: 'story', room: 6, t: ['The guard at the end of every word', ''],
    body: [
      ['When I print a word, nobody tells me how long it is. I get only the address of the first letter. So how do I know where to stop?', ''],
      ['There is a small guard, `\\0`, sitting in the last den. I walk from door to door, saying each letter, until I meet the guard. Then I stop.', ''],
      ['If somebody forgets the guard, I walk on into dens that belong to someone else. That is why a row for `"fox"` needs four dens and not three.', '']
    ],
    code: c`#include <stdio.h>

int main(void)
{
    char word[] = "fox";

    for (int i = 0; i < 4; i++) {
        printf("den %d holds %d\n", i, word[i]);
    }
    return 0;
}` },
  { id: 'ask-for-help', kind: 'story', room: 0, t: ['How to ask for help and get an answer', ''],
    body: [
      ['Asking is a skill, just like coding. "It doesn\'t work" is hard to answer. These four things make it easy:', ''],
      ['**1.** What did you want to happen? **2.** What happened? **3.** The exact error message, copied. **4.** The smallest piece of code that still shows the problem.', ''],
      ['Here is a secret: while you make the code small, you will often find the answer yourself. And if you don\'t, people are happy to help someone who asks like that.', '']
    ] },
  { id: 'cub-hearts', kind: 'challenge', size: 'cub', room: 4, t: ['A garland of hearts', ''],
    body: [['Read a number and print that many hearts `<3`, each followed by a space. Then go to a new line. For 3, print `<3 <3 <3 `.', '']],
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
    for (int i = 0; i < n; i++) {
        printf("<3 ");
    }
    printf("\n");
    return 0;
}`, in: '3\n', out: '<3 <3 <3 \n', tests: [{ in: '3\n', out: '<3 <3 <3 \n' }, { in: '1\n', out: '<3 \n' }] },
  { id: 'fox-stairs', kind: 'challenge', size: 'fox', room: 4, t: ['Star stairs', ''],
    body: [['Read a number and build stairs from stars. For 3, print one star, then two, then three, each on its own line. You will need a loop inside a loop.', '']],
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
    for (int row = 1; row <= n; row++) {
        for (int i = 0; i < row; i++) {
            printf("*");
        }
        printf("\n");
    }
    return 0;
}`, in: '3\n', out: '*\n**\n***\n', tests: [{ in: '3\n', out: '*\n**\n***\n' }, { in: '5\n', out: '*\n**\n***\n****\n*****\n' }] },
  { id: 'old-fox-mirror', kind: 'challenge', size: 'old', room: 7, t: ['The mirror word', ''],
    body: [['Read a word and turn it around **in its own dens**, using two pointers that walk towards each other. `stressed` becomes `desserts`!', '']],
    code: c`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[30] = "";

    if (scanf("%29s", word) != 1) {
        return 0;
    }

    printf("%s\n", word);
    return 0;
}`,
    sol: c`#include <stdio.h>
#include <string.h>

int main(void)
{
    char word[30] = "";

    if (scanf("%29s", word) != 1) {
        return 0;
    }

    char *a = word;
    char *b = word + strlen(word) - 1;
    while (a < b) {
        char keep = *a;
        *a = *b;
        *b = keep;
        a = a + 1;
        b = b - 1;
    }
    printf("%s\n", word);
    return 0;
}`, in: 'stressed\n', out: 'desserts\n', tests: [{ in: 'stressed\n', out: 'desserts\n' }, { in: 'fox\n', out: 'xof\n' }] }
];

window.SAMPLES = [
  { id: 'cpp', cpp: true, t: ['C++', 'C++'], code: c`#include <iostream>
using namespace std;

int main()
{
    int digits = 0;
    int n = 2027;

    while (n > 0) {
        n = n / 10;
        digits++;
    }
    cout << "Digits: " << digits << endl;
    return 0;
}` },
  { id: 'hello', t: ['Hello', ''], code: c`#include <stdio.h>

int main(void)
{
    printf("Hello from the hill!\n");
    return 0;
}` },
  { id: 'guess', t: ['Guess my number', ''], in: '5\n9\n7\n', code: c`#include <stdio.h>

int main(void)
{
    int secret = 7;
    int guess = 0;

    while (guess != secret) {
        printf("Your guess (1-10): ");
        if (scanf("%d", &guess) != 1) {
            return 0;
        }
        if (guess < secret) {
            printf("Bigger!\n");
        } else if (guess > secret) {
            printf("Smaller!\n");
        }
    }
    printf("You found it!\n");
    return 0;
}` },
  { id: 'swap', t: ['Swap with notes', ''], code: c`#include <stdio.h>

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
}` },
  { id: 'chain', t: ['A chain of dens', ''], code: c`#include <stdio.h>
#include <stdlib.h>

struct den {
    int berries;
    struct den *next;
};

int main(void)
{
    struct den *first = NULL;

    for (int i = 1; i <= 3; i++) {
        struct den *d = malloc(sizeof(struct den));
        if (d == NULL) {
            return 1;
        }
        d->berries = i * 5;
        d->next = first;
        first = d;
    }

    while (first != NULL) {
        struct den *old = first;
        printf("%d berries\n", old->berries);
        first = first->next;
        free(old);
    }
    return 0;
}` },
  { id: 'recursion', t: ['Tunnels inside tunnels', ''], code: c`#include <stdio.h>

int down(int depth)
{
    if (depth == 0) {
        return 1;
    }
    return depth * down(depth - 1);
}

int main(void)
{
    printf("%d\n", down(4));
    return 0;
}` }
];

window.GLOSS = [
  { t: ['address', ''], d: ['The number on a den\'s door. You get it with `&`.', ''] },
  { t: ['array', ''], d: ['A row of dens of the same type, with one name.', ''] },
  { t: ['byte', ''], d: ['One den. The smallest piece of memory with its own address.', ''] },
  { t: ['compiler', ''], d: ['The program that turns your C file into something the computer can run.', ''] },
  { t: ['function', ''], d: ['A side tunnel that does one job and may bring back an answer.', ''] },
  { t: ['loop', ''], d: ['A round path: the same lines run again while the answer is "yes".', ''] },
  { t: ['memory', ''], d: ['The hill itself: a long line of numbered dens.', ''] },
  { t: ['memory leak', ''], d: ['Borrowed dens that nobody gives back.', ''] },
  { t: ['pointer', ''], d: ['A note with an address on it.', ''] },
  { t: ['string', ''], d: ['A row of letters that ends with `\\0`.', ''] },
  { t: ['struct', ''], d: ['A family den: values that belong together.', ''] },
  { t: ['type', ''], d: ['The size and shape of what fits in a den.', ''] },
  { t: ['undefined behaviour', ''], d: ['Something C makes no promise about. It may look fine and still be wrong.', ''] },
  { t: ['variable', ''], d: ['A den with a name on the door.', ''] }
];
window.WEARS = [
  { id: 'flower', need: 1, t: ['Flower', ''] }, { id: 'bow', need: 2, t: ['Bow', ''] }, { id: 'glasses', need: 4, t: ['Glasses', ''] },
  { id: 'scarf', need: 6, t: ['Scarf', ''] }, { id: 'clip', need: 8, t: ['Star clip', ''] }, { id: 'crown', need: 11, t: ['Crown', ''] }
];
})();
